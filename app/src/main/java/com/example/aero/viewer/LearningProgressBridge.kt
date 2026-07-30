package com.example.aero.viewer

import android.util.Log
import android.webkit.JavascriptInterface
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedSession
import com.example.aero.auth.LearningWriteResult
import com.example.aero.auth.RefreshResult
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import org.json.JSONObject

class LearningProgressBridge(
    private val authApi: AuthApi,
    session: AuthenticatedSession
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val tokenLock = Any()

    @Volatile
    private var accessToken = session.accessToken

    @Volatile
    private var refreshToken = session.refreshToken

    @JavascriptInterface
    fun recordActivity(payload: String) {
        submit("activity", payload)
    }

    @JavascriptInterface
    fun recordRevision(payload: String) {
        submit("revision", payload)
    }

    private fun submit(eventType: String, payload: String) {
        if (payload.length !in 2..MAX_PAYLOAD_CHARS) {
            Log.w(TAG, "Rejected oversized or empty $eventType learning event")
            return
        }

        val event = runCatching { JSONObject(payload) }
            .getOrElse {
                Log.w(TAG, "Rejected invalid $eventType learning JSON")
                return
            }

        scope.launch {
            val initialToken = synchronized(tokenLock) { accessToken }
            when (val result = authApi.writeLearningEvent(initialToken, eventType, event)) {
                LearningWriteResult.Success -> Unit
                LearningWriteResult.Unauthorized -> retryAfterRefresh(eventType, event)
                is LearningWriteResult.Failure ->
                    Log.w(TAG, "Learning event was not saved: ${result.message}")
            }
        }
    }

    private suspend fun retryAfterRefresh(eventType: String, event: JSONObject) {
        val currentRefreshToken = synchronized(tokenLock) { refreshToken }
        when (val refreshed = authApi.refresh(currentRefreshToken)) {
            is RefreshResult.Success -> {
                synchronized(tokenLock) {
                    accessToken = refreshed.accessToken
                    refreshToken = refreshed.refreshToken
                }
                val retry = authApi.writeLearningEvent(
                    refreshed.accessToken,
                    eventType,
                    event
                )
                if (retry is LearningWriteResult.Failure) {
                    Log.w(TAG, "Learning event retry failed: ${retry.message}")
                }
            }
            is RefreshResult.Failure ->
                Log.w(TAG, "Learning event token refresh failed: ${refreshed.message}")
        }
    }

    fun close() {
        scope.cancel()
    }

    private companion object {
        const val TAG = "AeroLearning"
        const val MAX_PAYLOAD_CHARS = 12_000
    }
}
