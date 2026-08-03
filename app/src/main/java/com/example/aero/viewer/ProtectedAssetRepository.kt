package com.example.aero.viewer

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Log
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedTokenStore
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
import java.security.KeyStore
import java.security.MessageDigest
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
 * Downloads entitled assets with the current bearer token and stores an
 * account-scoped AES-GCM encrypted copy. The non-exportable encryption key is
 * held by Android Keystore, so a valid cache survives normal app restarts.
 */
class ProtectedAssetRepository(
    context: Context,
    private val apiBaseUrl: String,
    private val authApi: AuthApi,
    private val accountId: String,
    private val tokenStore: AuthenticatedTokenStore
) {
    private val cache = PersistentEncryptedAssetCache.get(context.applicationContext)

    fun open(logicalKey: String): ProtectedAssetInput {
        require(logicalKey.matches(Regex("[a-z0-9][a-z0-9-]{0,127}"))) {
            "Invalid protected asset key"
        }

        val cached = cache.resolve(accountId, logicalKey) { existing ->
            val manifest = try {
                manifestWithRefresh(logicalKey)
            } catch (error: ProtectedAssetException) {
                // An already-authorized account may continue offline. A live
                // 401/403/404 is never bypassed by the cached copy.
                if (error.statusCode >= 500 && existing != null) return@resolve existing
                throw error
            }

            if (existing?.matches(manifest) == true) {
                existing
            } else {
                downloadWithRefresh(logicalKey, cache.newDownloadFile(accountId, logicalKey))
            }
        }
        return cache.open(cached)
    }

    private fun manifestWithRefresh(logicalKey: String): AssetManifest {
        val rejectedAccessToken = tokenStore.currentAccessToken()
        return try {
            fetchManifest(logicalKey, rejectedAccessToken)
        } catch (_: UnauthorizedAssetException) {
            val refreshed = refreshSession(rejectedAccessToken)
            fetchManifest(logicalKey, refreshed.accessToken)
        }
    }

    private fun downloadWithRefresh(
        logicalKey: String,
        destination: File
    ): DownloadedAsset {
        val rejectedAccessToken = tokenStore.currentAccessToken()
        return try {
            download(logicalKey, destination, rejectedAccessToken)
        } catch (_: UnauthorizedAssetException) {
            val refreshed = refreshSession(rejectedAccessToken)
            download(logicalKey, destination, refreshed.accessToken)
        }
    }

    private fun refreshSession(rejectedAccessToken: String): RefreshResult.Success {
        val refreshed = runBlocking {
            tokenStore.refreshAfterUnauthorized(authApi, rejectedAccessToken)
        }
        if (refreshed !is RefreshResult.Success) {
            throw ProtectedAssetException(401, "Session expired. Sign in again.")
        }
        return refreshed
    }

    private fun fetchManifest(
        logicalKey: String,
        accessToken: String
    ): AssetManifest {
        val connection = (
            URL("${apiBaseUrl.trimEnd('/')}/v1/assets/$logicalKey/manifest")
                .openConnection() as HttpURLConnection
            ).apply {
                requestMethod = "GET"
                connectTimeout = 15_000
                readTimeout = 30_000
                setRequestProperty("Accept", "application/json")
                setRequestProperty("Authorization", "Bearer $accessToken")
                useCaches = false
            }

        try {
            val status = connection.responseCode
            if (status == HttpURLConnection.HTTP_UNAUTHORIZED) {
                throw UnauthorizedAssetException()
            }
            if (status !in 200..299) {
                throw protectedAssetHttpError(connection, status)
            }
            val payload = connection.inputStream.bufferedReader(Charsets.UTF_8)
                .use { JSONObject(it.readText()) }
            val sha256 = payload.optString("sha256").lowercase()
            if (!sha256.matches(Regex("[0-9a-f]{64}"))) {
                throw ProtectedAssetException(502, "The asset manifest checksum is invalid.")
            }
            return AssetManifest(
                version = payload.optInt("version", -1),
                mimeType = payload.optString("mimeType", "model/gltf-binary"),
                byteSize = payload.optLong("byteSize", -1L),
                sha256 = sha256
            ).also {
                if (it.version < 1 || it.byteSize < 0L) {
                    throw ProtectedAssetException(502, "The asset manifest is incomplete.")
                }
            }
        } catch (error: ProtectedAssetException) {
            throw error
        } catch (error: UnauthorizedAssetException) {
            throw error
        } catch (error: Exception) {
            Log.e(TAG, "Manifest request failed for $logicalKey", error)
            throw ProtectedAssetException(
                503,
                "Cannot verify the protected asset. Check the connection."
            )
        } finally {
            connection.disconnect()
        }
    }

    private fun download(
        logicalKey: String,
        destination: File,
        accessToken: String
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
                throw protectedAssetHttpError(connection, status)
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
            val version = connection.getHeaderField("X-Asset-Version")
                ?.toIntOrNull()
                ?.takeIf { it > 0 }
                ?: throw ProtectedAssetException(
                    502,
                    "The asset response did not include a valid version."
                )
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
                version = version,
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
        } catch (error: Exception) {
            destination.delete()
            Log.e(TAG, "Protected asset download/cache failed for $logicalKey", error)
            throw ProtectedAssetException(
                503,
                "Cannot download the protected asset. Check the connection."
            )
        } finally {
            connection.disconnect()
        }
    }

    private class UnauthorizedAssetException : Exception()

    private fun protectedAssetHttpError(
        connection: HttpURLConnection,
        status: Int
    ): ProtectedAssetException {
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
        return ProtectedAssetException(status, message)
    }

    private companion object {
        const val TAG = "ProtectedAssets"
    }
}

private data class AssetManifest(
    val version: Int,
    val mimeType: String,
    val byteSize: Long,
    val sha256: String
)

private data class DownloadedAsset(
    val encryptedFile: File,
    val version: Int,
    val mimeType: String,
    val byteSize: Long,
    val sha256: String
) {
    fun matches(manifest: AssetManifest): Boolean {
        return version == manifest.version &&
            mimeType == manifest.mimeType &&
            byteSize == manifest.byteSize &&
            sha256 == manifest.sha256 &&
            encryptedFile.isFile
    }
}

private class PersistentEncryptedAssetCache private constructor(context: Context) {
    private val root = File(context.filesDir, "protected-glb")
    private val encryptionKey: SecretKey
    private val entries = ConcurrentHashMap<String, DownloadedAsset>()
    private val keyLocks = ConcurrentHashMap<String, Any>()

    init {
        check(root.mkdirs() || root.isDirectory) {
            "Cannot create protected asset cache"
        }
        encryptionKey = loadOrCreateKey()
    }

    fun resolve(
        accountId: String,
        logicalKey: String,
        resolver: (DownloadedAsset?) -> DownloadedAsset
    ): DownloadedAsset {
        val cacheKey = "$accountId:$logicalKey"
        val keyLock = keyLocks.getOrPut(cacheKey) { Any() }
        return synchronized(keyLock) {
            val existing = entries[cacheKey] ?: readMetadata(accountId, logicalKey)
            val resolved = resolver(existing)
            if (resolved.encryptedFile == existing?.encryptedFile) {
                entries[cacheKey] = resolved
                return@synchronized resolved
            }

            val destination = encryptedFile(cacheKey)
            if (destination.exists() && !destination.delete()) {
                resolved.encryptedFile.delete()
                throw ProtectedAssetException(500, "Cannot replace the protected cache.")
            }
            if (!resolved.encryptedFile.renameTo(destination)) {
                resolved.encryptedFile.copyTo(destination, overwrite = true)
                resolved.encryptedFile.delete()
            }
            val stored = resolved.copy(encryptedFile = destination)
            writeMetadata(accountId, logicalKey, stored)
            entries[cacheKey] = stored
            stored
        }
    }

    fun newDownloadFile(accountId: String, logicalKey: String): File {
        val safeName = safeName("$accountId:$logicalKey")
        return File(root, "$safeName.${UUID.randomUUID()}.download")
    }

    fun encryptTo(destination: File, writer: (CipherOutputStream) -> Unit) {
        val cipher = Cipher.getInstance(AES_TRANSFORMATION).apply {
            // Android Keystore requires it to generate a fresh randomized GCM
            // IV for encryption. Caller-provided IVs are rejected by design.
            init(Cipher.ENCRYPT_MODE, encryptionKey)
        }
        val iv = cipher.iv
        check(iv.size == GCM_IV_BYTES) {
            "Android Keystore returned an unexpected GCM IV length"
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

    private fun encryptedFile(cacheKey: String) = File(root, "${safeName(cacheKey)}.aerocache")

    private fun metadataFile(cacheKey: String) = File(root, "${safeName(cacheKey)}.json")

    private fun safeName(value: String): String {
        return MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(Charsets.UTF_8))
            .toHex()
    }

    private fun readMetadata(accountId: String, logicalKey: String): DownloadedAsset? {
        val cacheKey = "$accountId:$logicalKey"
        val metadata = metadataFile(cacheKey)
        val encrypted = encryptedFile(cacheKey)
        if (!metadata.isFile || !encrypted.isFile) return null

        return runCatching {
            val payload = JSONObject(metadata.readText(Charsets.UTF_8))
            if (
                payload.getString("accountId") != accountId ||
                payload.getString("logicalKey") != logicalKey
            ) {
                return@runCatching null
            }
            DownloadedAsset(
                encryptedFile = encrypted,
                version = payload.getInt("version"),
                mimeType = payload.getString("mimeType"),
                byteSize = payload.getLong("byteSize"),
                sha256 = payload.getString("sha256")
            )
        }.getOrNull()
    }

    private fun writeMetadata(
        accountId: String,
        logicalKey: String,
        asset: DownloadedAsset
    ) {
        val cacheKey = "$accountId:$logicalKey"
        val metadata = metadataFile(cacheKey)
        val temporary = File(root, "${metadata.name}.${UUID.randomUUID()}.tmp")
        val payload = JSONObject()
            .put("accountId", accountId)
            .put("logicalKey", logicalKey)
            .put("version", asset.version)
            .put("mimeType", asset.mimeType)
            .put("byteSize", asset.byteSize)
            .put("sha256", asset.sha256)
        temporary.writeText(payload.toString(), Charsets.UTF_8)
        if (metadata.exists() && !metadata.delete()) {
            temporary.delete()
            throw ProtectedAssetException(500, "Cannot update protected cache metadata.")
        }
        if (!temporary.renameTo(metadata)) {
            temporary.delete()
            throw ProtectedAssetException(500, "Cannot save protected cache metadata.")
        }
    }

    private fun loadOrCreateKey(): SecretKey {
        val keyStore = KeyStore.getInstance(ANDROID_KEY_STORE).apply { load(null) }
        (keyStore.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }

        return KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES,
            ANDROID_KEY_STORE
        ).apply {
            init(
                KeyGenParameterSpec.Builder(
                    KEY_ALIAS,
                    KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
                )
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setKeySize(256)
                    .build()
            )
        }.generateKey()
    }

    companion object {
        private val CACHE_MAGIC = "AEROGLB1".toByteArray(Charsets.US_ASCII)
        private const val GCM_IV_BYTES = 12
        private const val GCM_TAG_BITS = 128
        private const val AES_TRANSFORMATION = "AES/GCM/NoPadding"
        private const val ANDROID_KEY_STORE = "AndroidKeyStore"
        private const val KEY_ALIAS = "aero-protected-assets-v1"

        @Volatile
        private var instance: PersistentEncryptedAssetCache? = null

        fun get(context: Context): PersistentEncryptedAssetCache {
            return instance ?: synchronized(this) {
                instance ?: PersistentEncryptedAssetCache(context).also { instance = it }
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
