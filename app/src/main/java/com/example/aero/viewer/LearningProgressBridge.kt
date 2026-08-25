package com.example.aero.viewer

import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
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
    private val context: Context,
    private val authApi: AuthApi,
    private val tokenStore: AuthenticatedTokenStore,
    private val isAdministrator: Boolean,
    private val deliverSummary: (String) -> Unit
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    /**
     * Exposes only the server-issued administrator capability to local app
     * content. No token, username, or mutable client-side role is revealed.
     */
    @JavascriptInterface
    fun isAdministrator(): Boolean = isAdministrator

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

    @JavascriptInterface
    fun exportReport(payload: String) {
        if (!isAdministrator) {
            Log.w(TAG, "Rejected classroom report export from non-admin session")
            return
        }
        if (payload.length !in 2..MAX_EXPORT_CHARS) {
            Log.w(TAG, "Rejected oversized or empty classroom report")
            return
        }
        Handler(Looper.getMainLooper()).post {
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/csv"
                putExtra(Intent.EXTRA_SUBJECT, "space-explorer classroom report")
                putExtra(Intent.EXTRA_TEXT, payload)
            }
            val chooser = Intent.createChooser(sendIntent, "Export classroom report").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            runCatching { context.startActivity(chooser) }
                .onFailure { Log.w(TAG, "Classroom report export failed", it) }
        }
    }

    @JavascriptInterface
    fun exportBackup(payload: String) {
        if (!isAdministrator) {
            Log.w(TAG, "Rejected classroom backup export from non-admin session")
            return
        }
        if (payload.length !in 2..MAX_BACKUP_CHARS) {
            Log.w(TAG, "Rejected oversized or empty classroom backup")
            return
        }
        val validBackup = runCatching {
            val value = JSONObject(payload)
            value.optString("product") == "space-explorer" &&
                value.optInt("schemaVersion") == 1 &&
                value.has("classroom")
        }.getOrDefault(false)
        if (!validBackup) {
            Log.w(TAG, "Rejected invalid classroom backup")
            return
        }
        Handler(Looper.getMainLooper()).post {
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/json"
                putExtra(Intent.EXTRA_SUBJECT, "space-explorer local classroom backup")
                putExtra(Intent.EXTRA_TEXT, payload)
            }
            val chooser = Intent.createChooser(sendIntent, "Export local classroom backup").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            runCatching { context.startActivity(chooser) }
                .onFailure { Log.w(TAG, "Classroom backup export failed", it) }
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
        const val MAX_EXPORT_CHARS = 120_000
        const val MAX_BACKUP_CHARS = 500_000
    }
}
