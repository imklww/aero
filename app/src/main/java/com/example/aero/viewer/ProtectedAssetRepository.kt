package com.example.aero.viewer

import android.content.Context
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedSession
import com.example.aero.auth.RefreshResult
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.DataInputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import javax.crypto.Cipher
import javax.crypto.CipherInputStream
import javax.crypto.CipherOutputStream
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

data class ProtectedAssetInput(
    val stream: InputStream,
    val mimeType: String,
    val byteSize: Long,
    val sha256: String
)

class ProtectedAssetException(
    val statusCode: Int,
    override val message: String
) : Exception(message)

/**
 * Downloads entitled assets with the current bearer token and stores only an
 * AES-GCM encrypted process-lifetime copy. The key never leaves memory.
 */
class ProtectedAssetRepository(
    context: Context,
    private val apiBaseUrl: String,
    private val authApi: AuthApi,
    session: AuthenticatedSession
) {
    private val cache = ProcessEncryptedAssetCache.get(context.applicationContext)
    private val accountId = session.account.id

    @Volatile
    private var accessToken = session.accessToken

    @Volatile
    private var refreshToken = session.refreshToken

    fun open(logicalKey: String): ProtectedAssetInput {
        require(logicalKey.matches(Regex("[a-z0-9][a-z0-9-]{0,127}"))) {
            "Invalid protected asset key"
        }

        val cached = cache.getOrDownload(accountId, logicalKey) { destination ->
            downloadWithRefresh(logicalKey, destination)
        }
        return cache.open(cached)
    }

    private fun downloadWithRefresh(
        logicalKey: String,
        destination: File
    ): DownloadedAsset {
        return try {
            download(logicalKey, destination)
        } catch (_: UnauthorizedAssetException) {
            val refreshed = runBlocking { authApi.refresh(refreshToken) }
            if (refreshed !is RefreshResult.Success) {
                throw ProtectedAssetException(401, "Session expired. Sign in again.")
            }

            accessToken = refreshed.accessToken
            refreshToken = refreshed.refreshToken
            download(logicalKey, destination)
        }
    }

    private fun download(
        logicalKey: String,
        destination: File
    ): DownloadedAsset {
        val connection = (
            URL(
                "${apiBaseUrl.trimEnd('/')}/v1/assets/$logicalKey/content"
            ).openConnection() as HttpURLConnection
            ).apply {
                requestMethod = "GET"
                connectTimeout = 15_000
                readTimeout = 120_000
                setRequestProperty("Accept", "model/gltf-binary")
                setRequestProperty("Authorization", "Bearer $accessToken")
                useCaches = false
            }

        try {
            val status = connection.responseCode
            if (status == HttpURLConnection.HTTP_UNAUTHORIZED) {
                throw UnauthorizedAssetException()
            }
            if (status !in 200..299) {
                val fallback = when (status) {
                    HttpURLConnection.HTTP_FORBIDDEN ->
                        "This account is not entitled to this asset."
                    HttpURLConnection.HTTP_NOT_FOUND ->
                        "The requested asset is unavailable."
                    else -> "The asset service returned status $status."
                }
                val message = connection.errorStream
                    ?.bufferedReader(Charsets.UTF_8)
                    ?.use { reader ->
                        runCatching {
                            JSONObject(reader.readText()).optString("error")
                        }.getOrNull()
                    }
                    ?.takeIf { it.isNotBlank() }
                    ?: fallback
                throw ProtectedAssetException(status, message)
            }

            val expectedSha = connection
                .getHeaderField("X-Asset-SHA256")
                ?.lowercase()
                ?.takeIf { it.matches(Regex("[0-9a-f]{64}")) }
                ?: throw ProtectedAssetException(
                    502,
                    "The asset response did not include a valid checksum."
                )
            val expectedSize = connection.getHeaderFieldLong("Content-Length", -1L)
            val mimeType = connection.contentType
                ?.substringBefore(';')
                ?.takeIf { it.isNotBlank() }
                ?: "model/gltf-binary"

            val digest = MessageDigest.getInstance("SHA-256")
            var actualSize = 0L
            connection.inputStream.use { source ->
                cache.encryptTo(destination) { encrypted ->
                    val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
                    while (true) {
                        val count = source.read(buffer)
                        if (count < 0) break
                        digest.update(buffer, 0, count)
                        encrypted.write(buffer, 0, count)
                        actualSize += count
                    }
                }
            }

            val actualSha = digest.digest().toHex()
            if (actualSha != expectedSha || (expectedSize >= 0L && actualSize != expectedSize)) {
                destination.delete()
                throw ProtectedAssetException(
                    502,
                    "The downloaded asset failed integrity verification."
                )
            }

            return DownloadedAsset(
                encryptedFile = destination,
                mimeType = mimeType,
                byteSize = actualSize,
                sha256 = actualSha
            )
        } catch (error: ProtectedAssetException) {
            destination.delete()
            throw error
        } catch (error: UnauthorizedAssetException) {
            destination.delete()
            throw error
        } catch (_: Exception) {
            destination.delete()
            throw ProtectedAssetException(
                503,
                "Cannot download the protected asset. Check the connection."
            )
        } finally {
            connection.disconnect()
        }
    }

    private class UnauthorizedAssetException : Exception()
}

private data class DownloadedAsset(
    val encryptedFile: File,
    val mimeType: String,
    val byteSize: Long,
    val sha256: String
)

private class ProcessEncryptedAssetCache private constructor(context: Context) {
    private val root = File(context.cacheDir, "protected-glb")
    private val processDirectory: File
    private val encryptionKey: SecretKey
    private val entries = ConcurrentHashMap<String, DownloadedAsset>()
    private val keyLocks = ConcurrentHashMap<String, Any>()

    init {
        // A new process cannot decrypt an earlier process's files, so discard them.
        root.deleteRecursively()
        check(root.mkdirs() || root.isDirectory) {
            "Cannot create protected asset cache"
        }
        processDirectory = File(root, UUID.randomUUID().toString())
        check(processDirectory.mkdir()) {
            "Cannot create process asset cache"
        }
        encryptionKey = KeyGenerator.getInstance("AES").apply {
            init(256)
        }.generateKey()
    }

    fun getOrDownload(
        accountId: String,
        logicalKey: String,
        downloader: (File) -> DownloadedAsset
    ): DownloadedAsset {
        val cacheKey = "$accountId:$logicalKey"
        entries[cacheKey]?.let { return it }

        val keyLock = keyLocks.getOrPut(cacheKey) { Any() }
        return synchronized(keyLock) {
            entries[cacheKey] ?: run {
                val safeName = MessageDigest.getInstance("SHA-256")
                    .digest(cacheKey.toByteArray(Charsets.UTF_8))
                    .toHex()
                val destination = File(processDirectory, "$safeName.aerocache")
                downloader(destination).also { entries[cacheKey] = it }
            }
        }
    }

    fun encryptTo(destination: File, writer: (CipherOutputStream) -> Unit) {
        val iv = ByteArray(GCM_IV_BYTES).also { SecureRandom().nextBytes(it) }
        val cipher = Cipher.getInstance(AES_TRANSFORMATION).apply {
            init(Cipher.ENCRYPT_MODE, encryptionKey, GCMParameterSpec(GCM_TAG_BITS, iv))
        }

        FileOutputStream(destination).use { file ->
            BufferedOutputStream(file).use { buffered ->
                buffered.write(CACHE_MAGIC)
                buffered.write(iv)
                CipherOutputStream(buffered, cipher).use(writer)
            }
        }
    }

    fun open(asset: DownloadedAsset): ProtectedAssetInput {
        val fileInput = FileInputStream(asset.encryptedFile)
        try {
            val buffered = BufferedInputStream(fileInput)
            val data = DataInputStream(buffered)
            val magic = ByteArray(CACHE_MAGIC.size)
            data.readFully(magic)
            if (!magic.contentEquals(CACHE_MAGIC)) {
                throw ProtectedAssetException(500, "Protected cache metadata is invalid.")
            }
            val iv = ByteArray(GCM_IV_BYTES)
            data.readFully(iv)
            val cipher = Cipher.getInstance(AES_TRANSFORMATION).apply {
                init(
                    Cipher.DECRYPT_MODE,
                    encryptionKey,
                    GCMParameterSpec(GCM_TAG_BITS, iv)
                )
            }
            return ProtectedAssetInput(
                stream = CipherInputStream(buffered, cipher),
                mimeType = asset.mimeType,
                byteSize = asset.byteSize,
                sha256 = asset.sha256
            )
        } catch (error: Exception) {
            fileInput.close()
            if (error is ProtectedAssetException) throw error
            throw ProtectedAssetException(500, "Protected cache decryption failed.")
        }
    }

    companion object {
        private val CACHE_MAGIC = "AEROGLB1".toByteArray(Charsets.US_ASCII)
        private const val GCM_IV_BYTES = 12
        private const val GCM_TAG_BITS = 128
        private const val AES_TRANSFORMATION = "AES/GCM/NoPadding"

        @Volatile
        private var instance: ProcessEncryptedAssetCache? = null

        fun get(context: Context): ProcessEncryptedAssetCache {
            return instance ?: synchronized(this) {
                instance ?: ProcessEncryptedAssetCache(context).also { instance = it }
            }
        }
    }
}

private fun ByteArray.toHex(): String {
    val digits = "0123456789abcdef"
    return buildString(size * 2) {
        for (byte in this@toHex) {
            val value = byte.toInt() and 0xff
            append(digits[value ushr 4])
            append(digits[value and 0x0f])
        }
    }
}
