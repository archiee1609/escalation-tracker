/**
 * Pure, side-effect-free validation helpers.
 *
 * Kept deliberately framework-agnostic (no React, no Supabase imports) so
 * they can be unit tested in isolation and reused by any future form
 * (login today; staff management / password reset in later modules).
 */

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email address for the login form.
 * Deliberately permissive on format (RFC 5322 in full is impractical to
 * replicate client-side) but strict about presence and basic shape —
 * the authoritative check happens server-side in Supabase Auth regardless.
 */
export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Enter your work email address.' };
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address, e.g. name@company.com.' };
  }
  return { valid: true, error: null };
}

/**
 * Validates a password on the LOGIN form.
 * Intentionally lightweight — we only check "not empty" here. We must not
 * reject a correct existing password because it doesn't match today's
 * complexity rules; that check belongs on password CREATION, not on login.
 */
export function validateLoginPassword(password: string): ValidationResult {
  if (password.length === 0) {
    return { valid: false, error: 'Enter your password.' };
  }
  return { valid: true, error: null };
}

export interface PasswordStrength {
  valid: boolean;
  error: string | null;
  score: 0 | 1 | 2 | 3 | 4;
}

/**
 * Validates a NEW password (used for the "set/change password" flow).
 * Enforces a minimum bar without being so strict staff resort to writing
 * passwords on sticky notes — length matters far more than symbol
 * requirements for real-world resistance to brute force.
 */
export function validateNewPassword(password: string): PasswordStrength {
  if (password.length === 0) {
    return { valid: false, error: 'Enter a password.', score: 0 };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters.', score: 1 };
  }

  let score: PasswordStrength['score'] = 1;
  if (password.length >= 12) score = 2;
  if (/[0-9]/.test(password) && /[a-zA-Z]/.test(password)) score = Math.min(4, score + 1) as PasswordStrength['score'];
  if (/[^a-zA-Z0-9]/.test(password)) score = Math.min(4, score + 1) as PasswordStrength['score'];

  return { valid: true, error: null, score };
}

/**
 * Maps a raw Supabase Auth error message to a user-friendly, action-oriented
 * message. Supabase's raw messages are accurate but not written for
 * end users, and we never want to leak whether an email exists in the
 * system (that would be an account-enumeration vulnerability).
 */
export function friendlyAuthError(rawMessage: string | undefined | null): string {
  const message = (rawMessage ?? '').toLowerCase();

  if (message.includes('invalid login credentials')) {
    return 'Incorrect email or password. Double-check both and try again.';
  }
  if (message.includes('email not confirmed')) {
    return 'This account is not yet activated. Contact your admin to confirm it.';
  }
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many attempts. Wait a minute before trying again.';
  }
  if (message.includes('network')) {
    return "Can't reach the server. Check your connection and try again.";
  }
  return "Couldn't sign you in. Try again, or contact your admin if this continues.";
}
