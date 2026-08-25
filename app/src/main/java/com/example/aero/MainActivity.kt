package com.example.aero

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.graphics.Color
import com.example.aero.auth.AeroLoginScreen
import com.example.aero.auth.AuthApi
import com.example.aero.auth.AuthenticatedSession
import com.example.aero.auth.LoginResult
import com.example.aero.viewer.ModelViewerScreen
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enterImmersiveLandscape()

        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFF5DE7FF),
                    secondary = Color(0xFF2D7BFF),
                    background = Color(0xFF050B19),
                    surface = Color(0xFF0B1930)
                )
            ) {
                AeroApp()
            }
        }
    }

    override fun onResume() {
        super.onResume()
        enterImmersiveLandscape()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enterImmersiveLandscape()
    }

    private fun enterImmersiveLandscape() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowCompat.getInsetsController(window, window.decorView).apply {
            hide(WindowInsetsCompat.Type.systemBars())
            systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }
}

@Composable
private fun AeroApp() {
    var loginMessage by rememberSaveable { mutableStateOf<String?>(null) }
    var isSigningIn by rememberSaveable { mutableStateOf(false) }
    var authenticatedSession by remember {
        mutableStateOf<AuthenticatedSession?>(null)
    }
    val context = LocalContext.current
    val authApi = remember {
        AuthApi(context.getString(R.string.auth_api_base_url))
    }
    val coroutineScope = rememberCoroutineScope()

    if (authenticatedSession != null) {
        ModelViewerScreen(
            session = checkNotNull(authenticatedSession),
            authApi = authApi,
            apiBaseUrl = context.getString(R.string.auth_api_base_url)
        )
    } else {
        AeroLoginScreen(
            message = loginMessage,
            isSigningIn = isSigningIn,
            onSignIn = { username, password ->
                if (!isSigningIn) {
                    isSigningIn = true
                    loginMessage = null
                    coroutineScope.launch {
                        when (val result = authApi.login(username, password)) {
                            is LoginResult.Success -> {
                                authenticatedSession = result.session
                            }
                            is LoginResult.Failure -> {
                                loginMessage = result.message
                            }
                        }
                        isSigningIn = false
                    }
                }
            },
            onPreviewExhibit = null
        )
    }
}
