package com.example.aero.auth

object CredentialPolicy {
    const val UsernameMinLength = 6
    const val UsernameMaxLength = 64
    const val PasswordMinLength = 8
    const val PasswordMaxLength = 256

    private val UsernamePattern = Regex("^[A-Za-z0-9]+$")
    private val PasswordLetterPattern = Regex("[A-Za-z]")
    private val PasswordNumberPattern = Regex("[0-9]")
    private val PasswordSymbolPattern = Regex("[^A-Za-z0-9\\s]")
    private val WhitespacePattern = Regex("\\s")

    fun normalizeUsernameInput(value: String): String =
        value
            .filter { character ->
                character in 'a'..'z' ||
                    character in 'A'..'Z' ||
                    character in '0'..'9'
            }
            .take(UsernameMaxLength)

    fun normalizePasswordInput(value: String): String =
        value.take(PasswordMaxLength)

    fun usernameError(username: String): String? = when {
        username.length < UsernameMinLength ->
            "Username must be at least $UsernameMinLength characters."
        username.length > UsernameMaxLength ->
            "Username must be at most $UsernameMaxLength characters."
        !UsernamePattern.matches(username) ->
            "Username can contain letters and numbers only."
        else -> null
    }

    fun passwordError(password: String): String? = when {
        password.length < PasswordMinLength ->
            "Password must be at least $PasswordMinLength characters."
        password.length > PasswordMaxLength ->
            "Password must be at most $PasswordMaxLength characters."
        WhitespacePattern.containsMatchIn(password) ->
            "Password cannot contain spaces."
        !PasswordLetterPattern.containsMatchIn(password) ->
            "Password must contain at least one letter."
        !PasswordNumberPattern.containsMatchIn(password) ->
            "Password must contain at least one number."
        !PasswordSymbolPattern.containsMatchIn(password) ->
            "Password must contain at least one symbol."
        else -> null
    }
}
