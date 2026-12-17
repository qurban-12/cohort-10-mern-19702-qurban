import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { authService } from '../src/services/authService';

const TOKEN_KEY = 'notes_app_token_v1';
const originalFetch = globalThis.fetch;

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('authService API integration', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    globalThis.fetch = jest.fn();
  });

  afterEach(() => {
    if (originalFetch) globalThis.fetch = originalFetch;
    else delete globalThis.fetch;
  });

  test('returns null and does not request profile without a token', async () => {
    await expect(authService.getCurrentSession()).resolves.toBeNull();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  test('verifies a persistent token through the profile API', async () => {
    localStorage.setItem(TOKEN_KEY, 'persistent-token');
    globalThis.fetch.mockResolvedValue(response({
      user: { id: 8, name: 'Qurban Ali', email: 'qurban@example.com' },
    }));

    await expect(authService.getCurrentSession()).resolves.toMatchObject({
      id: 8,
      fullName: 'Qurban Ali',
      email: 'qurban@example.com',
    });
  });

  test('clears an expired token after 401 session verification', async () => {
    localStorage.setItem(TOKEN_KEY, 'expired-token');
    globalThis.fetch.mockResolvedValue(response({ message: 'Expired' }, 401));

    await expect(authService.getCurrentSession()).resolves.toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  test('logs in and stores only the JWT in local storage', async () => {
    globalThis.fetch.mockResolvedValue(response({
      token: 'jwt-token',
      user: { id: 8, name: 'Qurban Ali', email: 'qurban@example.com' },
    }));

    const user = await authService.login({
      email: 'qurban@example.com',
      password: 'Password123',
      rememberMe: true,
    });

    expect(user.fullName).toBe('Qurban Ali');
    expect(user).not.toHaveProperty('password');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-token');
  });

  test('stores login JWT in session storage when Remember Me is false', async () => {
    globalThis.fetch.mockResolvedValue(response({
      token: 'temporary-token',
      user: { id: 8, name: 'Qurban Ali', email: 'qurban@example.com' },
    }));

    await authService.login({
      email: 'qurban@example.com',
      password: 'Password123',
      rememberMe: false,
    });

    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('temporary-token');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  test('surfaces API login errors', async () => {
    globalThis.fetch.mockResolvedValue(response({ message: 'Invalid credentials' }, 401));

    await expect(authService.login({
      email: 'qurban@example.com',
      password: 'bad',
    })).rejects.toThrow('Invalid credentials');
  });

  test('registers through the API and stores the returned JWT', async () => {
    globalThis.fetch.mockResolvedValue(response({
      token: 'signup-token',
      user: { id: 9, name: 'Sam Example', email: 'sam@example.com' },
    }, 201));

    const user = await authService.signup({
      fullName: 'Sam Example',
      email: 'sam@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    expect(user.fullName).toBe('Sam Example');
    expect(user).not.toHaveProperty('password');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('signup-token');
  });

  test('updates profile through the authenticated API', async () => {
    localStorage.setItem(TOKEN_KEY, 'profile-token');
    globalThis.fetch.mockResolvedValue(response({
      user: { id: 8, name: 'Qurban Updated', email: 'qurban@example.com', role: 'Engineer', bio: 'Notes' },
    }));

    const user = await authService.updateProfile({
      fullName: 'Qurban Updated',
      email: 'qurban@example.com',
      role: 'Engineer',
      bio: 'Notes',
      avatar: '',
    });

    expect(user.fullName).toBe('Qurban Updated');
  });

  test('logout clears both token locations', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-a');
    sessionStorage.setItem(TOKEN_KEY, 'jwt-b');

    await authService.logout();

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});