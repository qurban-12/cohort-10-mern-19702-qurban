import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from '@jest/globals';
import App from '../src/App';

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  test('redirects unauthenticated visitors from the root to login', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Sign in to FolioNote' }))
      .toBeInTheDocument();
  });

  test('renders the protected dashboard for a saved user session', async () => {
    localStorage.setItem(
      'folionote_session_v1',
      JSON.stringify({
        id: 'user-app-test',
        fullName: 'Test User',
        email: 'test@example.com',
        role: 'Tester',
        bio: 'Testing the application route.',
        avatar: '',
      })
    );
    window.history.replaceState({}, '', '/dashboard');

    render(<App />);

    expect(await screen.findByText('Welcome back, Test')).toBeInTheDocument();
    expect(await screen.findByText('My Learning Goals')).toBeInTheDocument();
  });
});