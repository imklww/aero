export const USERNAME_MIN_LENGTH = 6;
export const USERNAME_MAX_LENGTH = 64;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 256;

const USERNAME_PATTERN = /^[a-z0-9]+$/u;
const PASSWORD_LETTER_PATTERN = /[a-z]/iu;
const PASSWORD_NUMBER_PATTERN = /[0-9]/u;
const PASSWORD_SYMBOL_PATTERN = /[^a-z0-9\s]/iu;
const WHITESPACE_PATTERN = /\s/u;

export function normalizeUsername(username) {
  return username.trim().toLowerCase();
}

export function validUsername(username) {
  return (
    typeof username === "string" &&
    username.length >= USERNAME_MIN_LENGTH &&
    username.length <= USERNAME_MAX_LENGTH &&
    USERNAME_PATTERN.test(username)
  );
}

export function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= PASSWORD_MIN_LENGTH &&
    password.length <= PASSWORD_MAX_LENGTH &&
    !WHITESPACE_PATTERN.test(password) &&
    PASSWORD_LETTER_PATTERN.test(password) &&
    PASSWORD_NUMBER_PATTERN.test(password) &&
    PASSWORD_SYMBOL_PATTERN.test(password)
  );
}

export function usernamePolicyDescription() {
  return (
    `Username must be ${USERNAME_MIN_LENGTH}-${USERNAME_MAX_LENGTH} ` +
    "letters and numbers only."
  );
}

export function passwordPolicyDescription() {
  return (
    `Password must be ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} characters ` +
    "with at least one letter, one number, and one symbol, and no spaces."
  );
}
