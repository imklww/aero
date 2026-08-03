package com.example.aero.viewer

import android.util.Log
import android.webkit.JavascriptInterface
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedTokenStore
import com.example.aero.auth.LearningReadResult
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
    private val tokenStore: AuthenticatedTokenStore,
    private val deliverSummary: (String) -> Unit
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @JavascriptInterface
    fun recordActivity(payload: String) {
        submit("activity", payload)
    }

    @JavascriptInterface
    fun recordRevision(payload: String) {
        submit("revision", payload)
    }

    @JavascriptInterface
    fun requestSummary() {
        scope.launch {
            when (val result = readSummaryWithRefresh()) {
                is LearningReadResult.Success -> deliverSummary(result.payload)
                LearningReadResult.Unauthorized ->
                    Log.w(TAG, "Learning summary request remained unauthorized")
                is LearningReadResult.Failure ->
                    Log.w(TAG, "Learning summary was not loaded: ${result.message}")
            }
        }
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
            val initialToken = tokenStore.currentAccessToken()
            when (val result = authApi.writeLearningEvent(initialToken, eventType, event)) {
                LearningWriteResult.Success -> {
                    if (eventType == "revision") deliverLatestSummary()
                }
                LearningWriteResult.Unauthorized ->
                    retryAfterRefresh(eventType, event, initialToken)
                is LearningWriteResult.Failure ->
                    Log.w(TAG, "Learning event was not saved: ${result.message}")
            }
        }
    }

    private suspend fun retryAfterRefresh(
        eventType: String,
        event: JSONObject,
        rejectedAccessToken: String
    ) {
        when (
            val refreshed = tokenStore.refreshAfterUnauthorized(
                authApi,
                rejectedAccessToken
            )
        ) {
            is RefreshResult.Success -> {
                val retry = authApi.writeLearningEvent(
                    refreshed.accessToken,
                    eventType,
                    event
                )
                if (retry is LearningWriteResult.Success && eventType == "revision") {
                    deliverLatestSummary()
                } else if (retry is LearningWriteResult.Failure) {
                    Log.w(TAG, "Learning event retry failed: ${retry.message}")
                }
            }
            is RefreshResult.Failure ->
                Log.w(TAG, "Learning event token refresh failed: ${refreshed.message}")
        }
    }

    private suspend fun readSummaryWithRefresh(): LearningReadResult {
        val initialToken = tokenStore.currentAccessToken()
        val initial = authApi.readLearningSummary(initialToken)
        if (initial !is LearningReadResult.Unauthorized) return initial

        return when (
            val refreshed = tokenStore.refreshAfterUnauthorized(authApi, initialToken)
        ) {
            is RefreshResult.Success -> {
                authApi.readLearningSummary(refreshed.accessToken)
            }
            is RefreshResult.Failure ->
                LearningReadResult.Failure(refreshed.message)
        }
    }

    private suspend fun deliverLatestSummary() {
        when (val result = readSummaryWithRefresh()) {
            is LearningReadResult.Success -> deliverSummary(result.payload)
            LearningReadResult.Unauthorized ->
                Log.w(TAG, "Learning summary refresh remained unauthorized")
            is LearningReadResult.Failure ->
                Log.w(TAG, "Learning summary refresh failed: ${result.message}")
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
