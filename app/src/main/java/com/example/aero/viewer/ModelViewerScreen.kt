package com.example.aero.viewer

import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.ApplicationInfo
import android.util.Log
import android.view.InputDevice
import android.view.MotionEvent
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedSession
import com.example.aero.auth.AuthenticatedTokenStore
import org.json.JSONObject
import java.io.ByteArrayInputStream

private const val LOCAL_WEB_ORIGIN = "https://aero.local"
private const val LOCAL_WEB_ENTRY = "$LOCAL_WEB_ORIGIN/index.html"
private const val PROTECTED_ASSET_PREFIX = "/protected-assets/"
private const val TAG = "TiangongWebView"

@Composable
fun ModelViewerScreen(
    session: AuthenticatedSession,
    authApi: AuthApi,
    apiBaseUrl: String
) {
    val context = LocalContext.current
    val tokenStore = remember(session.account.id, session.accessToken) {
        AuthenticatedTokenStore(session)
    }
    val protectedAssets = remember(session.account.id, tokenStore, apiBaseUrl) {
        ProtectedAssetRepository(
            context = context,
            apiBaseUrl = apiBaseUrl,
            authApi = authApi,
            accountId = session.account.id,
            tokenStore = tokenStore
        )
    }
    val webView = remember(protectedAssets) {
        createTiangongWebView(
            context = context,
            protectedAssets = protectedAssets,
            authApi = authApi,
            tokenStore = tokenStore,
            isAdministrator = session.account.roles.any {
                it.equals("admin", ignoreCase = true)
            }
        )
    }

    DisposableEffect(webView) {
        onDispose {
            webView.learningProgressBridge?.close()
            webView.stopLoading()
            webView.destroy()
        }
    }

    AndroidView(
        factory = { webView },
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0B1020))
    )
}

/**
 * v0.8: Android delivers emulator trackpad and mouse-wheel input as
 * ACTION_SCROLL generic motion, which is not consistently exposed as a DOM
 * wheel event by WebView. Forward it to the web viewer's shared zoom function.
 */
private class AeroWebView(context: Context) : WebView(context) {
    var learningProgressBridge: LearningProgressBridge? = null

    override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
        super.onSizeChanged(width, height, oldWidth, oldHeight)
        if (width <= 0 || height <= 0) return

        post {
            val density = resources.displayMetrics.density
            evaluateJavascript(
                "if(window.aeroHandleNativeViewportResize){" +
                    "window.aeroHandleNativeViewportResize($width,$height,$density);}",
                null
            )
        }
    }

    override fun onGenericMotionEvent(event: MotionEvent): Boolean {
        val isPointerScroll = event.actionMasked == MotionEvent.ACTION_SCROLL &&
            (event.isFromSource(InputDevice.SOURCE_CLASS_POINTER) ||
                event.isFromSource(InputDevice.SOURCE_MOUSE_RELATIVE))

        if (isPointerScroll) {
            val verticalScroll = event.getAxisValue(MotionEvent.AXIS_VSCROLL)

            if (verticalScroll != 0f) {
                // Android VSCROLL is positive for wheel-up; DOM deltaY uses the reverse.
                val deltaY = -verticalScroll * 60f
                evaluateJavascript(
                    "if(window.aeroHandleNativeWheel){" +
                        "window.aeroHandleNativeWheel($deltaY,${event.x},${event.y});}",
                    null
                )
            }
        }

        // Preserve normal WebView behavior, including scrolling inside the info panel.
        return super.onGenericMotionEvent(event)
    }
}

@SuppressLint("SetJavaScriptEnabled")
private fun createTiangongWebView(
    context: Context,
    protectedAssets: ProtectedAssetRepository,
    authApi: AuthApi,
    tokenStore: AuthenticatedTokenStore,
    isAdministrator: Boolean
): AeroWebView {
    // v0.11: Make debug APKs inspectable on boards whose older WebView does not
    // automatically enable chrome://inspect for debuggable applications.
    if (context.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) {
        WebView.setWebContentsDebuggingEnabled(true)
    }

    return AeroWebView(context).apply {
        learningProgressBridge = LearningProgressBridge(
            context = context,
            authApi = authApi,
            tokenStore = tokenStore,
            isAdministrator = isAdministrator
        ) { payload ->
            post {
                evaluateJavascript(
                    "window.aeroReceiveLearningSummary?.(${JSONObject.quote(payload)});",
                    null
                )
            }
        }
        addJavascriptInterface(learningProgressBridge!!, "AeroLearning")
        setBackgroundColor(android.graphics.Color.rgb(11, 16, 32))

        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.loadWithOverviewMode = false
        settings.mediaPlaybackRequiresUserGesture = false
        // Let the viewport meta tag define one stable CSS coordinate system.
        // Forcing a 100% native scale with a narrow viewport can leave WebGL's
        // drawing buffer and model-viewer's DOM hotspots at different ratios.
        settings.useWideViewPort = true
        settings.textZoom = 100
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.loadsImagesAutomatically = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

        isHorizontalScrollBarEnabled = false
        isVerticalScrollBarEnabled = false
        setLayerType(WebView.LAYER_TYPE_HARDWARE, null)
        overScrollMode = View.OVER_SCROLL_NEVER

        setOnTouchListener { view, _ ->
            view.parent?.requestDisallowInterceptTouchEvent(true)
            false
        }

        isFocusable = true
        isFocusableInTouchMode = true
        requestFocus()

        webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage): Boolean {
                Log.d(
                    TAG,
                    "${consoleMessage.messageLevel()}: ${consoleMessage.message()} " +
                        "(${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})"
                )
                return true
            }
        }
        webViewClient = LocalAssetWebViewClient(context, protectedAssets)
        loadUrl(LOCAL_WEB_ENTRY)
    }
}

private class LocalAssetWebViewClient(
    private val context: Context,
    private val protectedAssets: ProtectedAssetRepository
) : WebViewClient() {
    override fun shouldInterceptRequest(
        view: WebView,
        request: WebResourceRequest
    ): WebResourceResponse? {
        val url = request.url ?: return null
        if (url.scheme != "https" || url.host != "aero.local") return null

        if (url.path?.startsWith(PROTECTED_ASSET_PREFIX) == true) {
            val logicalKey = url.path
                ?.removePrefix(PROTECTED_ASSET_PREFIX)
                ?.takeIf { it.isNotBlank() }
                ?: return errorResponse(400, "Invalid protected asset request.")

            return try {
                Log.d(TAG, "Serving protected asset: $logicalKey")
                val asset = protectedAssets.open(logicalKey)
                WebResourceResponse(
                    asset.mimeType,
                    null,
                    200,
                    "OK",
                    mapOf(
                        "Access-Control-Allow-Origin" to LOCAL_WEB_ORIGIN,
                        "Cache-Control" to "private, max-age=0, must-revalidate",
                        "Content-Length" to asset.byteSize.toString(),
                        "X-Asset-SHA256" to asset.sha256,
                        "X-Content-Type-Options" to "nosniff"
                    ),
                    asset.stream
                )
            } catch (error: ProtectedAssetException) {
                Log.e(
                    TAG,
                    "Protected asset request failed: $logicalKey status=${error.statusCode}"
                )
                errorResponse(error.statusCode, error.message)
            } catch (error: Exception) {
                Log.e(TAG, "Protected asset request failed: $logicalKey", error)
                errorResponse(500, "Protected asset loading failed.")
            }
        }

        val requestedAssetPath = url.path
            ?.removePrefix("/")
            ?.takeIf { it.isNotBlank() }
            ?: "index.html"
        val assetPath = if (requestedAssetPath == "favicon.ico") {
            "favicon.svg"
        } else {
            requestedAssetPath
        }

        return runCatching {
            Log.d(TAG, "Serving local asset: $assetPath")
            val inputStream = context.assets.open(assetPath)
            val mimeType = assetPath.mimeType()
            WebResourceResponse(
                mimeType,
                assetPath.encoding(),
                200,
                "OK",
                mapOf(
                    "Access-Control-Allow-Origin" to LOCAL_WEB_ORIGIN,
                    "Cache-Control" to "public, max-age=86400"
                ),
                inputStream
            ).apply {
                responseHeaders = responseHeaders + ("X-Content-Type-Options" to "nosniff")
            }
        }.onFailure { error ->
            Log.e(TAG, "Failed to serve local asset: $assetPath", error)
        }.getOrNull()
    }

    private fun errorResponse(status: Int, message: String): WebResourceResponse {
        val body = message.toByteArray(Charsets.UTF_8)
        return WebResourceResponse(
            "text/plain",
            Charsets.UTF_8.name(),
            status.coerceIn(400, 599),
            "Protected asset error",
            mapOf(
                "Access-Control-Allow-Origin" to LOCAL_WEB_ORIGIN,
                "Cache-Control" to "no-store",
                "Content-Length" to body.size.toString(),
                "X-Content-Type-Options" to "nosniff"
            ),
            ByteArrayInputStream(body)
        )
    }

    override fun onReceivedError(
        view: WebView,
        request: WebResourceRequest,
        error: WebResourceError
    ) {
        Log.e(
            TAG,
            "WebView request failed: ${request.url} code=${error.errorCode} " +
                "description=${error.description}"
        )
    }
}

private fun String.mimeType(): String {
    return when (substringAfterLast('.', missingDelimiterValue = "")) {
        "css" -> "text/css"
        "glb" -> "model/gltf-binary"
        "html" -> "text/html"
        "js" -> "text/javascript"
        "json" -> "application/json"
        "svg" -> "image/svg+xml"
        "jpg", "jpeg" -> "image/jpeg"
        "png" -> "image/png"
        "webp" -> "image/webp"
        "mp4" -> "video/mp4"
        "webm" -> "video/webm"
        else -> "application/octet-stream"
    }
}

private fun String.encoding(): String? {
    return when (substringAfterLast('.', missingDelimiterValue = "")) {
        "css", "html", "js", "json", "svg" -> Charsets.UTF_8.name()
        else -> null
    }
}
