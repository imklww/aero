package com.example.aero.auth

import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

/**
 * Coordinates access-token refresh across every authenticated Android client.
 * Refresh tokens rotate, so independent repositories must not refresh the same
 * rejected token concurrently.
 */
class AuthenticatedTokenStore(session: AuthenticatedSession) {
    private val refreshMutex = Mutex()
    private val valueLock = Any()

    private var accessToken = session.accessToken
    private var refreshToken = session.refreshToken

    fun currentAccessToken(): String = synchronized(valueLock) { accessToken }

    suspend fun refreshAfterUnauthorized(
        authApi: AuthApi,
        rejectedAccessToken: String
    ): RefreshResult = refreshMutex.withLock {
        val current = synchronized(valueLock) {
            Pair(accessToken, refreshToken)
        }
        if (current.first != rejectedAccessToken) {
            return@withLock RefreshResult.Success(
                accessToken = current.first,
                refreshToken = current.second
            )
        }

        val result = authApi.refresh(current.second)
        if (result is RefreshResult.Success) {
            synchronized(valueLock) {
                accessToken = result.accessToken
                refreshToken = result.refreshToken
            }
        }
        result
    }
}
