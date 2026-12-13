import { beforeEach, describe, expect, test } from '@jest/globals';
import { authService, DEMO_CREDENTIALS } from '../src/services/authService';

const USERS_STORAGE_KEY = 'folionote_users_v1';
const SESSION_STORAGE_KEY = 'folionote_session_v1';

describe('authService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test('returns null when there is no active session', () => {
    expect(authService.getCurrentSession()).toBeNull();
  });

  test('reads a persistent session before a temporary session', () => {
    const persistentUser = { id: 'persistent-user' };
    const temporaryUser = { id: 'temporary-user' };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(persistentUser));
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(temporaryUser));

    expect(authService.getCurrentSession()).toEqual(persistentUser);
  });

  test('reads a temporary session when no persistent session exists', () => {
    const user = { id: 'temporary-user' };
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));

    expect(authService.getCurrentSession()).toEqual(user);
  });

  test('returns null for malformed session JSON', () => {
    localStorage.setItem(SESSION_STORAGE_KEY, '{invalid');

    expect(authService.getCurrentSession()).toBeNull();
  });

  test('logs in the demo user without returning the password', async () => {
    const user = await authService.login({
      ...DEMO_CREDENTIALS,
      rememberMe: true,
    });

    expect(user.email).toBe(DEMO_CREDENTIALS.email);
    expect(user).not.toHaveProperty('password');
    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY))).toEqual(user);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  test('matches login emails without case sensitivity', async () => {
    const user = await authService.login({
      email: DEMO_CREDENTIALS.email.toUpperCase(),
      password: DEMO_CREDENTIALS.password,
      rememberMe: false,
    });

    expect(user.email).toBe(DEMO_CREDENTIALS.email);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  test('rejects invalid login credentials', async () => {
    await expect(
      authService.login({ email: 'unknown@example.com', password: 'bad' })
    ).rejects.toThrow('Invalid email or password.');
  });

  test('creates an account and starts a persistent session', async () => {
    const user = await authService.signup({
      fullName: '  Sam Example  ',
      email: ' SAM@EXAMPLE.COM ',
      password: 'Password123',
    });
    const storedUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY));

    expect(user.fullName).toBe('Sam Example');
    expect(user.email).toBe('sam@example.com');
    expect(user).not.toHaveProperty('password');
    expect(storedUsers.find((record) => record.id === user.id).password)
      .toBe('Password123');
    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY))).toEqual(user);
  });

  test('rejects duplicate signup emails regardless of case', async () => {
    await authService.signup({
      fullName: 'Sam Example',
      email: 'sam@example.com',
      password: 'Password123',
    });

    await expect(
      authService.signup({
        fullName: 'Another User',
        email: 'SAM@example.com',
        password: 'Password456',
      })
    ).rejects.toThrow('An account with this email address already exists.');
  });

  test('falls back to the demo account when stored users are malformed', async () => {
    localStorage.setItem(USERS_STORAGE_KEY, '{invalid');

    const user = await authService.login({
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
      rememberMe: true,
    });

    expect(user.id).toBe('user_demo_01');
  });

  test('updates profile fields and retains omitted values', async () => {
    const originalUser = await authService.login({
      ...DEMO_CREDENTIALS,
      rememberMe: true,
    });

    const updatedUser = await authService.updateProfile(originalUser.id, {
      fullName: '  Alex Updated  ',
      email: ' UPDATED@EXAMPLE.COM ',
      role: '  Engineer  ',
    });

    expect(updatedUser.fullName).toBe('Alex Updated');
    expect(updatedUser.email).toBe('updated@example.com');
    expect(updatedUser.role).toBe('Engineer');
    expect(updatedUser.bio).toBe(originalUser.bio);
    expect(updatedUser.avatar).toBe(originalUser.avatar);
    expect(updatedUser).not.toHaveProperty('password');
    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)))
      .toEqual(updatedUser);
  });

  test('keeps an updated session temporary after a non-remembered login', async () => {
    const user = await authService.login({
      ...DEMO_CREDENTIALS,
      rememberMe: false,
    });

    await authService.updateProfile(user.id, {
      fullName: user.fullName,
      email: user.email,
    });

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  test('rejects a profile email already used by another account', async () => {
    const user = await authService.signup({
      fullName: 'Sam Example',
      email: 'sam@example.com',
      password: 'Password123',
    });

    await expect(
      authService.updateProfile('user_demo_01', {
        fullName: 'Alex Morgan',
        email: user.email,
      })
    ).rejects.toThrow('Another account is already using this email address.');
  });

  test('rejects profile updates for a missing account', async () => {
    await expect(
      authService.updateProfile('missing-user', {
        fullName: 'Missing User',
        email: 'missing@example.com',
      })
    ).rejects.toThrow('User account not found.');
  });

  test('clears persistent and temporary sessions on logout', async () => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ id: 'local' }));
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ id: 'session' }));

    await authService.logout();

    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});