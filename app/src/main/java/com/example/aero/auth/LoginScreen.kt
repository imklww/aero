package com.example.aero.auth

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val AeroBackground = Color(0xFF050B19)
private val AeroPanel = Color(0xFAF8FDFF)
private val AeroInk = Color(0xFF183153)
private val AeroCyan = Color(0xFF5DE7FF)
private val AeroTeal = Color(0xFF087B87)
private val AeroBlue = Color(0xFF2388D1)
private val AeroMuted = Color(0xFF9CB1CC)
private val AeroPanelMuted = Color(0xFF536B82)
private val AeroError = Color(0xFFB8324B)

@Composable
fun AeroLoginScreen(
    message: String?,
    isSigningIn: Boolean,
    onSignIn: (username: String, password: String) -> Unit,
    onPreviewExhibit: (() -> Unit)?,
    modifier: Modifier = Modifier
) {
    var username by rememberSaveable { mutableStateOf("student01") }
    var password by rememberSaveable { mutableStateOf("") }
    var passwordVisible by rememberSaveable { mutableStateOf(false) }
    var validationMessage by rememberSaveable { mutableStateOf<String?>(null) }

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(
                        Color(0xFF173D71),
                        Color(0xFF17153D),
                        AeroBackground
                    ),
                    radius = 1300f
                )
            )
    ) {
        StarField()

        val wideLayout = maxWidth >= 760.dp
        val contentModifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 48.dp, vertical = 36.dp)

        if (wideLayout) {
            Row(
                modifier = contentModifier,
                horizontalArrangement = Arrangement.spacedBy(64.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BrandPanel(
                    modifier = Modifier
                        .weight(1.1f)
                        .fillMaxHeight()
                )
                LoginPanel(
                    username = username,
                    password = password,
                    passwordVisible = passwordVisible,
                    message = validationMessage ?: message,
                    isSigningIn = isSigningIn,
                    onUsernameChange = {
                        username = CredentialPolicy.normalizeUsernameInput(it)
                        validationMessage = null
                    },
                    onPasswordChange = {
                        password = CredentialPolicy.normalizePasswordInput(it)
                        validationMessage = null
                    },
                    onTogglePassword = { passwordVisible = !passwordVisible },
                    onSubmit = {
                        validationMessage =
                            CredentialPolicy.usernameError(username)
                                ?: CredentialPolicy.passwordError(password)
                        if (validationMessage == null) {
                            onSignIn(username.trim(), password)
                        }
                    },
                    onPreviewExhibit = onPreviewExhibit,
                    contentScrollable = true,
                    modifier = Modifier
                        .width(430.dp)
                        .fillMaxHeight()
                )
            }
        } else {
            Column(
                modifier = contentModifier.verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(24.dp)
            ) {
                BrandPanel(modifier = Modifier.fillMaxWidth())
                LoginPanel(
                    username = username,
                    password = password,
                    passwordVisible = passwordVisible,
                    message = validationMessage ?: message,
                    isSigningIn = isSigningIn,
                    onUsernameChange = {
                        username = CredentialPolicy.normalizeUsernameInput(it)
                        validationMessage = null
                    },
                    onPasswordChange = {
                        password = CredentialPolicy.normalizePasswordInput(it)
                        validationMessage = null
                    },
                    onTogglePassword = { passwordVisible = !passwordVisible },
                    onSubmit = {
                        validationMessage =
                            CredentialPolicy.usernameError(username)
                                ?: CredentialPolicy.passwordError(password)
                        if (validationMessage == null) {
                            onSignIn(username.trim(), password)
                        }
                    },
                    onPreviewExhibit = onPreviewExhibit,
                    contentScrollable = false,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun BrandPanel(modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.padding(vertical = 24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(12.dp)
                    .background(AeroCyan, CircleShape)
            )
            Spacer(Modifier.width(12.dp))
            Text(
                text = "Explorer",
                color = AeroCyan,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 5.sp
            )
        }
        Spacer(Modifier.height(28.dp))
        Text(
            text = "ENTER THE\nORBITAL MUSEUM",
            color = Color.White,
            fontSize = 42.sp,
            lineHeight = 48.sp,
            fontWeight = FontWeight.Light,
            letterSpacing = 2.sp
        )
        Spacer(Modifier.height(18.dp))
        Text(
            text = "Authorized access to interactive spacecraft, " +
                "assembly activities and aerospace history.",
            color = AeroMuted,
            fontSize = 17.sp,
            lineHeight = 26.sp,
            modifier = Modifier.fillMaxWidth(0.82f)
        )
    }
}

@Composable
private fun LoginPanel(
    username: String,
    password: String,
    passwordVisible: Boolean,
    message: String?,
    isSigningIn: Boolean,
    onUsernameChange: (String) -> Unit,
    onPasswordChange: (String) -> Unit,
    onTogglePassword: () -> Unit,
    onSubmit: () -> Unit,
    onPreviewExhibit: (() -> Unit)?,
    contentScrollable: Boolean,
    modifier: Modifier = Modifier
) {
    val panelScrollState = rememberScrollState()
    val panelContentModifier = Modifier
        .padding(horizontal = 34.dp, vertical = 24.dp)
        .let { baseModifier ->
            if (contentScrollable) {
                baseModifier.verticalScroll(panelScrollState)
            } else {
                baseModifier
            }
        }

    Box(
        modifier = modifier,
        contentAlignment = Alignment.Center
    ) {
        Surface(
            color = AeroPanel,
            shape = RoundedCornerShape(24.dp),
            shadowElevation = 24.dp,
            modifier = Modifier
                .fillMaxWidth()
                .border(
                    width = 1.dp,
                    color = AeroBlue.copy(alpha = 0.42f),
                    shape = RoundedCornerShape(24.dp)
                )
        ) {
            Column(
                modifier = panelContentModifier,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "AUTHORIZED ACCESS",
                    color = AeroTeal,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 2.sp
                )
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Sign in to Explorer",
                    color = AeroInk,
                    fontSize = 27.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    text = "Sign in with your approved username.",
                    color = AeroPanelMuted,
                    fontSize = 14.sp,
                    lineHeight = 20.sp,
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(22.dp))
                OutlinedTextField(
                    value = username,
                    onValueChange = onUsernameChange,
                    enabled = !isSigningIn,
                    label = { Text("Username") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Ascii
                    ),
                    colors = loginFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(
                    value = password,
                    onValueChange = onPasswordChange,
                    enabled = !isSigningIn,
                    label = { Text("Password") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password
                    ),
                    visualTransformation = if (passwordVisible) {
                        VisualTransformation.None
                    } else {
                        PasswordVisualTransformation()
                    },
                    trailingIcon = {
                        TextButton(onClick = onTogglePassword) {
                            Text(
                                text = if (passwordVisible) "HIDE" else "SHOW",
                                color = AeroTeal,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    },
                    colors = loginFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Username: 6+ letters or numbers. " +
                        "Password: 8+ characters with a letter, number and symbol.",
                    color = AeroPanelMuted,
                    fontSize = 12.sp,
                    lineHeight = 17.sp,
                    modifier = Modifier.fillMaxWidth()
                )
                if (message != null) {
                    Spacer(Modifier.height(14.dp))
                    Text(
                        text = message,
                        color = AeroError,
                        fontSize = 13.sp,
                        lineHeight = 18.sp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                Spacer(Modifier.height(18.dp))
                Button(
                    onClick = onSubmit,
                    enabled = !isSigningIn,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = AeroBlue,
                        contentColor = Color.White
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                ) {
                    Text(
                        text = if (isSigningIn) "SIGNING IN…" else "SIGN IN",
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.4.sp
                    )
                }
                if (onPreviewExhibit != null) {
                    Spacer(Modifier.height(8.dp))
                    TextButton(
                        onClick = onPreviewExhibit,
                        enabled = !isSigningIn,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Preview exhibit — debug build",
                            color = AeroPanelMuted
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Access is recorded for security and licence compliance.",
                    color = AeroPanelMuted.copy(alpha = 0.82f),
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}

@Composable
private fun loginFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedTextColor = AeroInk,
    unfocusedTextColor = AeroInk,
    focusedBorderColor = AeroBlue,
    unfocusedBorderColor = AeroPanelMuted.copy(alpha = 0.48f),
    focusedLabelColor = AeroTeal,
    unfocusedLabelColor = AeroPanelMuted,
    cursorColor = AeroBlue,
    focusedContainerColor = Color.White,
    unfocusedContainerColor = Color.White.copy(alpha = 0.76f)
)

@Composable
private fun StarField() {
    val stars = listOf(
        Offset(0.08f, 0.13f),
        Offset(0.16f, 0.78f),
        Offset(0.25f, 0.31f),
        Offset(0.34f, 0.67f),
        Offset(0.46f, 0.10f),
        Offset(0.54f, 0.86f),
        Offset(0.65f, 0.26f),
        Offset(0.73f, 0.72f),
        Offset(0.83f, 0.16f),
        Offset(0.91f, 0.58f),
        Offset(0.96f, 0.89f)
    )

    Canvas(modifier = Modifier.fillMaxSize()) {
        stars.forEachIndexed { index, position ->
            drawCircle(
                color = AeroCyan.copy(alpha = if (index % 3 == 0) 0.65f else 0.3f),
                radius = if (index % 4 == 0) 2.8f else 1.6f,
                center = Offset(
                    x = size.width * position.x,
                    y = size.height * position.y
                )
            )
        }
    }
}
