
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
});

describe('Login Form Validation', () => {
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
});
