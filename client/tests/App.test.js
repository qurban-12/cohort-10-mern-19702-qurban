import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from '@jest/globals';
import App from '../src/App';

const originalFetch = globalThis.fetch;

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    if (originalFetch) globalThis.fetch = originalFetch;
    else delete globalThis.fetch;
  });

  test('redirects unauthenticated visitors from the root to login', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Sign in to FolioNote' }))
      .toBeInTheDocument();
  });

  test('renders the protected dashboard for a saved user session', async () => {
    localStorage.setItem('notes_app_token_v1', 'test-token');
    globalThis.fetch = async (url) => {
      if (url.endsWith('/auth/profile')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            user: {
              id: 'user-app-test',
              name: 'Test User',
              email: 'test@example.com',
              role: 'Tester',
              bio: 'Testing the application route.',
              avatar: '',
            },
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({ notes: [] }) };
    };
    window.history.replaceState({}, '', '/dashboard');

    render(<App />);

    expect(await screen.findByText('Welcome back, Test')).toBeInTheDocument();
    expect(await screen.findByText('No notes in your workspace yet')).toBeInTheDocument();
  });
});