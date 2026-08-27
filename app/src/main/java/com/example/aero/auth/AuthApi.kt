package com.example.aero.auth

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private const val AUTH_CONNECT_TIMEOUT_MS = 15_000
private const val LOGIN_READ_TIMEOUT_MS = 75_000

data class AuthenticatedAccount(
    val id: String,
    val username: String,
    val email: String,
    val displayName: String?,
    val roles: List<String>
)

data class AuthenticatedSession(
    val accessToken: String,
    val refreshToken: String,
    val account: AuthenticatedAccount
)

sealed interface LoginResult {
    data class Success(val session: AuthenticatedSession) : LoginResult
    data class Failure(val message: String) : LoginResult
}

sealed interface RefreshResult {
    data class Success(
        val accessToken: String,
        val refreshToken: String
    ) : RefreshResult

    data class Failure(val message: String) : RefreshResult
}

sealed interface LearningWriteResult {
    data object Success : LearningWriteResult
    data object Unauthorized : LearningWriteResult
    data class Failure(val message: String) : LearningWriteResult
}

sealed interface LearningReadResult {
    data class Success(val payload: String) : LearningReadResult
    data object Unauthorized : LearningReadResult
    data class Failure(val message: String) : LearningReadResult
}

class AuthApi(baseUrl: String) {
    private val baseUrl = baseUrl.trimEnd('/')

    suspend fun login(username: String, password: String): LoginResult =
        withContext(Dispatchers.IO) {
            val connection = try {
                (URL("$baseUrl/v1/auth/login").openConnection() as HttpURLConnection)
                    .apply {
                        requestMethod = "POST"
                        connectTimeout = AUTH_CONNECT_TIMEOUT_MS
                        readTimeout = LOGIN_READ_TIMEOUT_MS
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json")
                        setRequestProperty("Accept", "application/json")
                        useCaches = false
                    }
            } catch (_: Exception) {
                return@withContext LoginResult.Failure(
                    "The authentication service address is invalid."
                )
            }

            try {
                val request = JSONObject()
                    .put("username", username)
                    .put("password", password)
                    .toString()
                    .toByteArray(Charsets.UTF_8)

                connection.setFixedLengthStreamingMode(request.size)
                connection.outputStream.use { it.write(request) }

                val status = connection.responseCode
                val responseText = (
                    if (status in 200..299) connection.inputStream
                    else connection.errorStream
                    )?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
                    .orEmpty()
                val response = runCatching { JSONObject(responseText) }.getOrNull()

                if (status !in 200..299 || response == null) {
                    return@withContext LoginResult.Failure(
                        response?.optString("error")
                            ?.takeIf { it.isNotBlank() }
                            ?: "Sign-in failed. Check the username and try again."
                    )
                }

                val accountJson = response.getJSONObject("account")
                val rolesJson = accountJson.getJSONArray("roles")
                val roles = buildList {
                    for (index in 0 until rolesJson.length()) {
                        add(rolesJson.getString(index))
                    }
                }

                LoginResult.Success(
                    AuthenticatedSession(
                        accessToken = response.getString("accessToken"),
                        refreshToken = response.getString("refreshToken"),
                        account = AuthenticatedAccount(
                            id = accountJson.getString("id"),
                            username = accountJson.getString("username"),
                            email = accountJson.getString("email"),
                            displayName = accountJson
                                .takeUnless { it.isNull("displayName") }
                                ?.optString("displayName"),
                            roles = roles
                        )
                    )
                )
            } catch (_: java.net.SocketTimeoutException) {
                LoginResult.Failure(
                    "The authentication service timed out. Try again."
                )
            } catch (_: Exception) {
                LoginResult.Failure(
                    "Cannot reach the authentication service. Check the connection."
                )
            } finally {
                connection.disconnect()
            }
        }

    suspend fun refresh(refreshToken: String): RefreshResult =
        withContext(Dispatchers.IO) {
            val connection = try {
                (URL("$baseUrl/v1/auth/refresh").openConnection() as HttpURLConnection)
                    .apply {
                        requestMethod = "POST"
                        connectTimeout = 10_000
                        readTimeout = 15_000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json")
                        setRequestProperty("Accept", "application/json")
                        useCaches = false
                    }
            } catch (_: Exception) {
                return@withContext RefreshResult.Failure(
                    "The authentication service address is invalid."
                )
            }

            try {
                val request = JSONObject()
                    .put("refreshToken", refreshToken)
                    .toString()
                    .toByteArray(Charsets.UTF_8)

                connection.setFixedLengthStreamingMode(request.size)
                connection.outputStream.use { it.write(request) }

                val status = connection.responseCode
                val responseText = (
                    if (status in 200..299) connection.inputStream
                    else connection.errorStream
                    )?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
                    .orEmpty()
                val response = runCatching { JSONObject(responseText) }.getOrNull()

                if (status !in 200..299 || response == null) {
                    return@withContext RefreshResult.Failure(
                        response?.optString("error")
                            ?.takeIf { it.isNotBlank() }
                            ?: "The session expired. Sign in again."
                    )
                }

                RefreshResult.Success(
                    accessToken = response.getString("accessToken"),
                    refreshToken = response.getString("refreshToken")
                )
            } catch (_: Exception) {
                RefreshResult.Failure(
                    "Cannot refresh the session. Check the connection."
                )
            } finally {
                connection.disconnect()
            }
        }

    suspend fun writeLearningEvent(
        accessToken: String,
        eventType: String,
        payload: JSONObject
    ): LearningWriteResult = withContext(Dispatchers.IO) {
        if (eventType !in setOf("activity", "revision")) {
            return@withContext LearningWriteResult.Failure(
                "Unsupported learning event type."
            )
        }

        val connection = try {
            (
                URL("$baseUrl/v1/learning/$eventType")
                    .openConnection() as HttpURLConnection
                ).apply {
                requestMethod = "POST"
                connectTimeout = 10_000
                readTimeout = 15_000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Accept", "application/json")
                setRequestProperty("Authorization", "Bearer $accessToken")
                useCaches = false
            }
        } catch (_: Exception) {
            return@withContext LearningWriteResult.Failure(
                "The learning service address is invalid."
            )
        }

        try {
            val request = payload.toString().toByteArray(Charsets.UTF_8)
            connection.setFixedLengthStreamingMode(request.size)
            connection.outputStream.use { it.write(request) }

            val status = connection.responseCode
            if (status == HttpURLConnection.HTTP_UNAUTHORIZED) {
                return@withContext LearningWriteResult.Unauthorized
            }
            if (status !in 200..299) {
                val responseText = connection.errorStream
                    ?.bufferedReader(Charsets.UTF_8)
                    ?.use { it.readText() }
                    .orEmpty()
                val response = runCatching { JSONObject(responseText) }.getOrNull()
                return@withContext LearningWriteResult.Failure(
                    response?.optString("error")
                        ?.takeIf { it.isNotBlank() }
                        ?: "The learning event could not be saved."
                )
            }
            LearningWriteResult.Success
        } catch (_: Exception) {
            LearningWriteResult.Failure(
                "Cannot save learning progress. Check the connection."
            )
        } finally {
            connection.disconnect()
        }
    }

    suspend fun readLearningSummary(accessToken: String): LearningReadResult =
        withContext(Dispatchers.IO) {
            val connection = try {
                (
                    URL("$baseUrl/v1/learning")
                        .openConnection() as HttpURLConnection
                    ).apply {
                        requestMethod = "GET"
                        connectTimeout = 10_000
                        readTimeout = 15_000
                        setRequestProperty("Accept", "application/json")
                        setRequestProperty("Authorization", "Bearer $accessToken")
                        useCaches = false
                    }
            } catch (_: Exception) {
                return@withContext LearningReadResult.Failure(
                    "The learning service address is invalid."
                )
            }

            try {
                val status = connection.responseCode
                if (status == HttpURLConnection.HTTP_UNAUTHORIZED) {
                    return@withContext LearningReadResult.Unauthorized
                }
                val responseText = (
                    if (status in 200..299) connection.inputStream
                    else connection.errorStream
                    )?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
                    .orEmpty()
                if (status !in 200..299 || runCatching {
                        JSONObject(responseText)
                    }.isFailure
                ) {
                    val response = runCatching { JSONObject(responseText) }.getOrNull()
                    return@withContext LearningReadResult.Failure(
                        response?.optString("error")
                            ?.takeIf { it.isNotBlank() }
                            ?: "Learning progress could not be loaded."
                    )
                }
                LearningReadResult.Success(responseText)
            } catch (_: Exception) {
                LearningReadResult.Failure(
                    "Cannot load learning progress. Check the connection."
                )
            } finally {
                connection.disconnect()
            }
        }
}
