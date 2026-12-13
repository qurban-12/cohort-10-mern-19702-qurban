export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_user_profile_1794750849367.jpg';

import { apiRequest, clearAccessToken, getAccessToken, storeAccessToken } from './apiClient';

function toFrontendUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    fullName: user.fullName || user.name || '',
    email: user.email,
    role: user.role || 'Workspace Member',
    bio: user.bio || '',
    avatar: user.avatar || '',
    createdAt: user.createdAt || user.created_at || '',
  };
}

export const authService = {
  async getCurrentSession() {
    if (!getAccessToken()) return null;

    try {
      const response = await apiRequest('/auth/profile');
      return toFrontendUser(response.user);
    } catch (error) {
      if (error.status === 401) clearAccessToken();
      return null;
    }
  },

  async login(payload) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: payload.email, password: payload.password },
    });

    storeAccessToken(response.token, Boolean(payload.rememberMe));
    return toFrontendUser(response.user);
  },

  async signup(payload) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: payload.fullName,
        email: payload.email,
        password: payload.password,
      },
    });

    storeAccessToken(response.token, true);
    return toFrontendUser(response.user);
  },

  async updateProfile(updates) {
    const response = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: {
        name: updates.fullName,
        email: updates.email,
        role: updates.role,
        bio: updates.bio,
        avatar: updates.avatar,
      },
    });

    return toFrontendUser(response.user);
  },

  async logout() {
    clearAccessToken();
  },
};
