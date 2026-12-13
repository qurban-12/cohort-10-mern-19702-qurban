import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { AuthProvider } from '../src/context/AuthContext';
import { useAuth } from '../src/context/useAuth';
import { authService } from '../src/services/authService';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthContext', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('starts unauthenticated when there is no saved session', () => {
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(null);

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  test('restores an existing session', () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(user);

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toEqual(user);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test('stores the returned user after login', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(null);
    const login = jest.spyOn(authService, 'login').mockResolvedValue(user);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({ email: 'qurban@example.com', password: 'secret' });
    });

    expect(login).toHaveBeenCalledWith({ email: 'qurban@example.com', password: 'secret' });
    expect(result.current.user).toEqual(user);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test('stores the returned user after signup', async () => {
    const user = { id: 'user-2', fullName: 'New User' };
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(null);
    const signup = jest.spyOn(authService, 'signup').mockResolvedValue(user);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.signup({ fullName: 'New User' });
    });

    expect(signup).toHaveBeenCalledWith({ fullName: 'New User' });
    expect(result.current.user).toEqual(user);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test('clears the current user after logout', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(user);
    const logout = jest.spyOn(authService, 'logout').mockResolvedValue();
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(logout).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  test('updates the authenticated user profile', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    const updatedUser = { ...user, fullName: 'Qurban Updated' };
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(user);
    const updateProfile = jest
      .spyOn(authService, 'updateProfile')
      .mockResolvedValue(updatedUser);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.updateProfile({ fullName: updatedUser.fullName });
    });

    expect(updateProfile).toHaveBeenCalledWith('user-1', {
      fullName: 'Qurban Updated',
    });
    expect(result.current.user).toEqual(updatedUser);
  });

  test('rejects profile updates without an authenticated user', async () => {
    jest.spyOn(authService, 'getCurrentSession').mockReturnValue(null);
    const updateProfile = jest.spyOn(authService, 'updateProfile');
    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(result.current.updateProfile({ fullName: 'Qurban Ali' }))
      .rejects.toThrow('You must be signed in to update your profile.');
    expect(updateProfile).not.toHaveBeenCalled();
  });
});