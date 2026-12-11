
import { describe, it, expect } from '@jest/globals';

import {
  isValidEmail,
  isStrongPassword,
  getInitials,
  validateSignupForm,
  validateLoginForm,
} from '../src/utils/validation.js';

describe('Validation Utility Tests', () => {

  it('should accept a valid email address', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('should reject an invalid email address', () => {
    expect(isValidEmail('invalid-email')).toBe(false);
  });

  it('should accept a strong password', () => {
    expect(isStrongPassword('Password123')).toBe(true);
  });

  it('should reject a weak password', () => {
    expect(isStrongPassword('password')).toBe(false);
  });

  it('should return correct initials for a full name', () => {
    expect(getInitials('Qurban Ali')).toBe('QA');
  });

  it('should accept valid signup form data', () => {
    const result = validateSignupForm({
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('should reject login form with invalid email', () => {
    const result = validateLoginForm({
      email: 'invalid-email',
      password: 'Password123',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBe('Please enter a valid email address.');
  });

});
