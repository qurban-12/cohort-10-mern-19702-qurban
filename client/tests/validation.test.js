
import { describe, it, expect } from '@jest/globals';

import {
  isValidEmail,
  getPasswordRequirements,
  isStrongPassword,
  validateSignupForm,
  validateLoginForm,
  validateProfileForm,
  stripHtml,
  formatDate,
  formatDateTime,
  getInitials,
} from '../src/utils/validation.js';

describe('Email Validation', () => {
  it('accepts a valid email', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('rejects an invalid email', () => {
    expect(isValidEmail('invalid-email')).toBe(false);
  });

  it('rejects empty email', () => {
    expect(isValidEmail('')).toBe(false);
  });

  it('rejects email with multiple @ symbols', () => {
    expect(isValidEmail('user@@example.com')).toBe(false);
  });

  it('rejects email with invalid domain labels', () => {
    expect(isValidEmail('user@-example.com')).toBe(false);
  });

  it('accepts email with surrounding spaces', () => {
    expect(isValidEmail(' user@example.com ')).toBe(true);
  });

  it('rejects an email longer than 254 characters', () => {
    const email = `${'a'.repeat(245)}@example.com`;
    expect(isValidEmail(email)).toBe(false);
  });

  it('rejects an email with a local part longer than 64 characters', () => {
    const email = `${'a'.repeat(65)}@example.com`;
    expect(isValidEmail(email)).toBe(false);
  });

  it('rejects an email with consecutive dots', () => {
    expect(isValidEmail('user..name@example.com')).toBe(false);
  });

  it('rejects an email starting with a dot', () => {
    expect(isValidEmail('.user@example.com')).toBe(false);
  });

  it('rejects an email ending its local part with a dot', () => {
    expect(isValidEmail('user.@example.com')).toBe(false);
  });

  it('rejects an email without a domain extension', () => {
    expect(isValidEmail('user@example')).toBe(false);
  });

  it('rejects an email with an empty domain label', () => {
    expect(isValidEmail('user@example..com')).toBe(false);
  });

  it('rejects a domain label longer than 63 characters', () => {
    const email = `user@${'a'.repeat(64)}.com`;
    expect(isValidEmail(email)).toBe(false);
  });

  it('rejects a domain label ending with a hyphen', () => {
    expect(isValidEmail('user@example-.com')).toBe(false);
  });

  it('rejects an email with invalid domain characters', () => {
    expect(isValidEmail('user@exam_ple.com')).toBe(false);
  });

  it('rejects null email', () => {
    expect(isValidEmail(null)).toBe(false);
  });
});

describe('Password Validation', () => {
  it('accepts a strong password', () => {
    expect(isStrongPassword('Password123')).toBe(true);
  });

  it('rejects a weak password', () => {
    expect(isStrongPassword('password')).toBe(false);
  });

  it('returns all password requirements', () => {
    const requirements = getPasswordRequirements('Password123');

    expect(requirements).toHaveLength(4);
    expect(requirements.every((item) => item.met)).toBe(true);
  });

  it('rejects password without a number', () => {
    expect(isStrongPassword('Password')).toBe(false);
  });

  it('rejects password without uppercase letters', () => {
    expect(isStrongPassword('password123')).toBe(false);
  });

  it('rejects password shorter than 8 characters', () => {
    expect(isStrongPassword('Pass123')).toBe(false);
  });

  it('returns all requirements as unmet for an empty password', () => {
    const requirements = getPasswordRequirements('');

    expect(requirements.every((item) => item.met)).toBe(false);
  });

  it('returns unmet lowercase requirement when missing', () => {
    const requirements = getPasswordRequirements('PASSWORD123');

    expect(requirements.find((item) => item.id === 'lowercase').met).toBe(false);
  });

  it('returns unmet number requirement when missing', () => {
    const requirements = getPasswordRequirements('PasswordABC');

    expect(requirements.find((item) => item.id === 'number').met).toBe(false);
  });

  it('rejects password without lowercase letters', () => {
    expect(isStrongPassword('PASSWORD123')).toBe(false);
  });

  it('rejects password without any uppercase letters', () => {
    expect(isStrongPassword('password123')).toBe(false);
  });
});

describe('Signup Form Validation', () => {
  it('accepts valid signup data', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('rejects missing full name', () => {
    const result = validateSignupForm({
      fullName: '',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.errors.fullName).toBe('Full name is required.');
  });

  it('rejects short full name', () => {
    const result = validateSignupForm({
      fullName: 'Q',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.errors.fullName).toBe(
      'Full name must be at least 2 characters.'
    );
  });

  it('rejects mismatched passwords', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: 'Password456',
    });

    expect(result.errors.confirmPassword).toBe('Passwords do not match.');
  });

  it('rejects missing confirmation password', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: '',
    });

    expect(result.errors.confirmPassword).toBe(
      'Please confirm your password.'
    );
  });

  it('rejects missing email', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: '',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.errors.email).toBe('Email address is required.');
  });

  it('rejects invalid email', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'invalid-email',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.errors.email).toBe('Please enter a valid email address.');
  });

  it('rejects missing password', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: '',
      confirmPassword: 'Password123',
    });

    expect(result.errors.password).toBe('Password is required.');
  });

  it('rejects weak password', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: 'weak',
      confirmPassword: 'weak',
    });

    expect(result.errors.password).toContain(
      'Password must be at least 8 characters'
    );
  });
});

describe('Login Form Validation', () => {
  it('rejects missing email', () => {
    const result = validateLoginForm({
      email: '',
      password: 'Password123',
    });

    expect(result.errors.email).toBe('Email address is required.');
  });

  it('rejects invalid email', () => {
    const result = validateLoginForm({
      email: 'invalid-email',
      password: 'Password123',
    });

    expect(result.errors.email).toBe('Please enter a valid email address.');
  });

  it('rejects missing password', () => {
    const result = validateLoginForm({
      email: 'qurban@example.com',
      password: '',
    });

    expect(result.errors.password).toBe('Password is required.');
  });

  it('accepts valid login data', () => {
    const result = validateLoginForm({
      email: 'qurban@example.com',
      password: 'Password123',
    });

    expect(result.isValid).toBe(true);
  });
});

describe('Profile Form Validation', () => {
  it('accepts valid profile data', () => {
    const result = validateProfileForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
    });

    expect(result.isValid).toBe(true);
  });

  it('rejects missing full name', () => {
    const result = validateProfileForm({
      fullName: '',
      email: 'qurban@example.com',
    });

    expect(result.errors.fullName).toBe('Full name is required.');
  });

  it('rejects invalid email', () => {
    const result = validateProfileForm({
      fullName: 'Qurban Ali',
      email: 'invalid-email',
    });

    expect(result.errors.email).toBe('Please enter a valid email address.');
  });

  it('rejects empty email', () => {
    const result = validateProfileForm({
      fullName: 'Qurban Ali',
      email: '',
    });

    expect(result.errors.email).toBe('Email address is required.');
  });

  it('rejects a full name containing only spaces', () => {
    const result = validateProfileForm({
      fullName: '   ',
      email: 'qurban@example.com',
    });

    expect(result.errors.fullName).toBe('Full name is required.');
  });

  it('rejects a one-character full name', () => {
    const result = validateProfileForm({
      fullName: 'Q',
      email: 'qurban@example.com',
    });

    expect(result.errors.fullName).toBe(
      'Full name must be at least 2 characters.'
    );
  });
});

describe('HTML Utility', () => {
  it('strips HTML tags', () => {
    expect(stripHtml('<p>Hello World</p>')).toBe('Hello World');
  });

  it('returns empty string for empty HTML', () => {
    expect(stripHtml('')).toBe('');
  });

  it('handles line breaks', () => {
    expect(stripHtml('Hello<br>World')).toBe('Hello World');
  });

  it('removes extra whitespace from HTML content', () => {
    expect(stripHtml('<p>Hello</p>   <p>World</p>')).toBe('Hello World');
  });

  it('handles nested HTML elements', () => {
    expect(stripHtml('<div><strong>Hello</strong> World</div>')).toBe(
      'Hello World'
    );
  });

  it('handles HTML without tags', () => {
    expect(stripHtml('Plain text content')).toBe('Plain text content');
  });

  it('handles null HTML content', () => {
    expect(stripHtml(null)).toBe('');
  });

  it('does not preserve event-handler or unsafe-link markup in card previews', () => {
    const preview = stripHtml('<img src=x onerror="alert(1)"><a href="javascript:alert(1)">Unsafe link</a>');

    expect(preview).toBe('Unsafe link');
    expect(preview).not.toContain('onerror');
    expect(preview).not.toContain('javascript:');
  });

  it('uses fallback HTML stripping when DOMParser is unavailable', () => {
    const originalDOMParser = globalThis.DOMParser;

    try {
      delete globalThis.DOMParser;

      expect(stripHtml('<p>Hello</p><div>World</div>')).toBe('Hello World');
    } finally {
      globalThis.DOMParser = originalDOMParser;
    }
  });
});

describe('Date Formatting', () => {
  it('formats a valid date', () => {
    expect(formatDate('2026-12-13T00:00:00.000Z')).toBe('Dec 13, 2026');
  });

  it('returns empty string for invalid date', () => {
    expect(formatDate('invalid-date')).toBe('');
  });

  it('formats a valid date and time', () => {
    expect(formatDateTime('2026-12-13T12:00:00.000Z')).toContain('Dec 13, 2026');
  });

  it('returns empty string for invalid date time', () => {
    expect(formatDateTime('invalid-date')).toBe('');
  });

  it('handles an empty date string', () => {
    expect(formatDate('')).toBe('');
  });

  it('handles a null date', () => {
    expect(formatDate(null)).toBe('');
  });

  it('handles an empty date-time string', () => {
    expect(formatDateTime('')).toBe('');
  });

  it('handles a null date-time value', () => {
    expect(formatDateTime(null)).toBe('');
  });
});

describe('Initials Utility', () => {
  it('returns initials for a full name', () => {
    expect(getInitials('Qurban Ali')).toBe('QA');
  });

  it('returns first two letters for a single name', () => {
    expect(getInitials('Qurban')).toBe('QU');
  });

  it('returns U for an empty name', () => {
    expect(getInitials('')).toBe('U');
  });

  it('handles a name with extra spaces', () => {
    expect(getInitials('  Qurban   Ali  ')).toBe('QA');
  });

  it('handles a single name with extra spaces', () => {
    expect(getInitials('  Qurban  ')).toBe('QU');
  });

  it('handles a null name', () => {
    expect(getInitials(null)).toBe('U');
  });

  it('handles a name with multiple words', () => {
    expect(getInitials('Muhammad Qurban Ali')).toBe('MA');
  });
});
