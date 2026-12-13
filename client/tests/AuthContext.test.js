import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { AuthProvider } from '../src/context/AuthContext';
import { useAuth } from '../src/context/useAuth';
import { authService } from '../src/services/authService';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthContext', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('starts unauthenticated when no session exists', async () => {
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(null);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  test('restores an existing session', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(user);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual(user);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test('stores the API user after login', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(null);
    const login = jest.spyOn(authService, 'login').mockResolvedValue(user);
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.login({ email: 'qurban@example.com', password: 'Password123' });
    });

    expect(login).toHaveBeenCalledWith({ email: 'qurban@example.com', password: 'Password123' });
    expect(result.current.user).toEqual(user);
  });

  test('stores the API user after signup', async () => {
    const user = { id: 'user-2', fullName: 'New User' };
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(null);
    const signup = jest.spyOn(authService, 'signup').mockResolvedValue(user);
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signup({ fullName: 'New User' });
    });

    expect(signup).toHaveBeenCalledWith({ fullName: 'New User' });
    expect(result.current.user).toEqual(user);
  });

  test('clears user after logout', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(user);
    const logout = jest.spyOn(authService, 'logout').mockResolvedValue();
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.logout();
    });

    expect(logout).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
  });

  test('updates profile through the API', async () => {
    const user = { id: 'user-1', fullName: 'Qurban Ali' };
    const updated = { ...user, fullName: 'Qurban Updated' };
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(user);
    const updateProfile = jest.spyOn(authService, 'updateProfile').mockResolvedValue(updated);
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateProfile({ fullName: 'Qurban Updated' });
    });

    expect(updateProfile).toHaveBeenCalledWith({ fullName: 'Qurban Updated' });
    expect(result.current.user).toEqual(updated);
  });

  test('rejects profile updates when unauthenticated', async () => {
    jest.spyOn(authService, 'getCurrentSession').mockResolvedValue(null);
    const updateProfile = jest.spyOn(authService, 'updateProfile');
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await expect(result.current.updateProfile({ fullName: 'Qurban Ali' }))
      .rejects.toThrow('You must be signed in to update your profile.');
    expect(updateProfile).not.toHaveBeenCalled();
  });
});