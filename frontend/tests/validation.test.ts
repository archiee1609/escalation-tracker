import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validateLoginPassword,
  validateNewPassword,
  friendlyAuthError,
} from '@/utils/validation';

describe('validateEmail', () => {
  it('accepts a well-formed email', () => {
    expect(validateEmail('agent@lenovo-support.com')).toEqual({ valid: true, error: null });
  });

  it('trims surrounding whitespace before validating', () => {
    expect(validateEmail('  agent@lenovo-support.com  ').valid).toBe(true);
  });

  it('rejects an empty string with a specific message', () => {
    const result = validateEmail('');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/work email/i);
  });

  it('rejects a string with no @ symbol', () => {
    expect(validateEmail('not-an-email').valid).toBe(false);
  });

  it('rejects a string with no domain', () => {
    expect(validateEmail('agent@').valid).toBe(false);
  });

  it('rejects a string with spaces', () => {
    expect(validateEmail('agent name@lenovo.com').valid).toBe(false);
  });
});

describe('validateLoginPassword', () => {
  it('accepts any non-empty password (complexity is not enforced on login)', () => {
    expect(validateLoginPassword('x').valid).toBe(true);
  });

  it('rejects an empty password', () => {
    const result = validateLoginPassword('');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/enter your password/i);
  });
});

describe('validateNewPassword', () => {
  it('rejects passwords shorter than 8 characters', () => {
    const result = validateNewPassword('short1');
    expect(result.valid).toBe(false);
    expect(result.score).toBe(1);
  });

  it('accepts an 8+ character password', () => {
    expect(validateNewPassword('longenough').valid).toBe(true);
  });

  it('scores a long, mixed-character password higher than a long simple one', () => {
    const simple = validateNewPassword('aaaaaaaaaaaa');
    const mixed = validateNewPassword('Aaaa1234!xyz');
    expect(mixed.score).toBeGreaterThan(simple.score);
  });

  it('rejects an empty password', () => {
    expect(validateNewPassword('').valid).toBe(false);
  });
});

describe('friendlyAuthError', () => {
  it('maps "Invalid login credentials" to a generic, non-enumerating message', () => {
    const message = friendlyAuthError('Invalid login credentials');
    expect(message).toMatch(/incorrect email or password/i);
    // Must not reveal whether the account exists
    expect(message.toLowerCase()).not.toContain('no user found');
  });

  it('maps unconfirmed-email errors to an actionable message', () => {
    expect(friendlyAuthError('Email not confirmed')).toMatch(/not yet activated/i);
  });

  it('maps rate-limit errors to a wait-and-retry message', () => {
    expect(friendlyAuthError('Too many requests, rate limit exceeded')).toMatch(/too many attempts/i);
  });

  it('falls back to a generic message for unrecognized errors', () => {
    expect(friendlyAuthError('some unexpected internal error')).toMatch(/couldn't sign you in/i);
  });

  it('handles null/undefined input without throwing', () => {
    expect(() => friendlyAuthError(undefined)).not.toThrow();
    expect(() => friendlyAuthError(null)).not.toThrow();
  });
});
