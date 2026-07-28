package com.example.aero.auth

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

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

class AuthApi(baseUrl: String) {
    private val baseUrl = baseUrl.trimEnd('/')

    suspend fun login(username: String, password: String): LoginResult =
        withContext(Dispatchers.IO) {
            val connection = try {
                (URL("$baseUrl/v1/auth/login").openConnection() as HttpURLConnection)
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
}
