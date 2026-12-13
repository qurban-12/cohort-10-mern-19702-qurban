import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { NoteEditor } from '../src/components/NoteEditor';
import { AllNotes } from '../src/pages/AllNotes';
import { Dashboard } from '../src/pages/Dashboard';
import { Favorites } from '../src/pages/Favorites';
import { Login } from '../src/pages/Login';
import { NoteEditorPage } from '../src/pages/NoteEditorPage';
import { Profile } from '../src/pages/Profile';
import { RecentlyDeleted } from '../src/pages/RecentlyDeleted';
import { Signup } from '../src/pages/Signup';
import { AuthContext } from '../src/context/AuthContextValue';
import { NotesContext } from '../src/context/NotesContextValue';

const activeNote = {
  id: 'note-active',
  title: 'Meeting notes',
  content: '<p>Launch plan and deep work</p>',
  category: 'Work',
  isFavorite: true,
  isDeleted: false,
  createdAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-12T10:00:00.000Z',
  deletedAt: null,
};

const deletedNote = {
  ...activeNote,
  id: 'note-deleted',
  title: 'Archived note',
  isFavorite: false,
  isDeleted: true,
  deletedAt: '2026-12-12T11:00:00.000Z',
};

function makeAuth(overrides = {}) {
  const user = overrides.user === undefined
    ? {
        id: 'user-1',
        fullName: 'Qurban Ali',
        email: 'qurban@example.com',
        role: 'Engineer',
        bio: 'Notes for work and learning.',
        avatar: '',
        createdAt: '2026-01-01T10:00:00.000Z',
      }
    : overrides.user;

  return {
    user,
    isAuthenticated: overrides.isAuthenticated ?? Boolean(user),
    isLoading: false,
    login: jest.fn().mockResolvedValue(user),
    signup: jest.fn().mockResolvedValue(user),
    logout: jest.fn().mockResolvedValue(),
    updateProfile: jest.fn().mockResolvedValue(user),
    ...overrides,
  };
}

function filterAndSortNotes(notes, options) {
  const query = (options.searchQuery || '').trim().toLowerCase();
  const filtered = notes.filter((note) => {
    if (options.category !== 'All' && note.category !== options.category) return false;
    if (!query) return true;
    return `${note.title} ${note.content} ${note.category}`.toLowerCase().includes(query);
  });

  return filtered.sort((left, right) => {
    if (options.sortField === 'title') {
      const direction = left.title.localeCompare(right.title);
      return options.sortDirection === 'asc' ? direction : -direction;
    }
    const direction = new Date(left[options.sortField]) - new Date(right[options.sortField]);
    return options.sortDirection === 'asc' ? direction : -direction;
  });
}

function makeNotes(overrides = {}) {
  const allNotes = overrides.notes ?? [activeNote, deletedNote];
  return {
    notes: allNotes,
    activeNotes: allNotes.filter((note) => !note.isDeleted),
    favoriteNotes: allNotes.filter((note) => !note.isDeleted && note.isFavorite),
    deletedNotes: allNotes.filter((note) => note.isDeleted),
    stats: { total: 1, favorites: 1, recentlyUpdated: 1, deleted: 1 },
    isLoading: false,
    viewMode: 'grid',
    setViewMode: jest.fn(),
    refreshNotes: jest.fn().mockResolvedValue(),
    getNoteById: (id) => allNotes.find((note) => note.id === id),
    createNote: jest.fn().mockResolvedValue({ ...activeNote, id: 'note-new' }),
    updateNote: jest.fn().mockResolvedValue(activeNote),
    toggleFavorite: jest.fn().mockResolvedValue(activeNote),
    softDeleteNote: jest.fn().mockResolvedValue(deletedNote),
    restoreNote: jest.fn().mockResolvedValue(activeNote),
    permanentlyDeleteNote: jest.fn().mockResolvedValue(),
    emptyTrash: jest.fn().mockResolvedValue(),
    filterAndSortNotes,
    ...overrides,
  };
}

function CurrentPath() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}

function renderPage(page, {
  auth = makeAuth(),
  notes = makeNotes(),
  initialPath = '/',
  routePath = '*',
} = {}) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthContext.Provider value={auth}>
        <NotesContext.Provider value={notes}>
          <CurrentPath />
          <Routes>
            <Route path={routePath} element={page} />
          </Routes>
        </NotesContext.Provider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Notes pages', () => {
  test('AllNotes displays notes and navigates to note creation', async () => {
    renderPage(<AllNotes />);

    expect(screen.getByRole('heading', { name: 'All Notes', level: 2 }))
      .toBeInTheDocument();
    expect(screen.getByText('Meeting notes')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Create New Note' }));

    await waitFor(() => expect(screen.getByTestId('current-path'))
      .toHaveTextContent('/notes/new'));
  });

  test('AllNotes search filters the rendered collection', () => {
    renderPage(<AllNotes />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search notes' }), {
      target: { value: 'no match' },
    });

    expect(screen.getByText('No notes match your filter')).toBeInTheDocument();
    expect(screen.queryByText('Meeting notes')).not.toBeInTheDocument();
  });

  test('Dashboard renders the signed-in user and note statistics', () => {
    renderPage(<Dashboard />);

    expect(screen.getByText('Welcome back, Qurban')).toBeInTheDocument();
    expect(screen.getByText('Total Notes')).toBeInTheDocument();
    expect(screen.getByText('Favorites', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('Meeting notes')).toBeInTheDocument();
  });

  test('Favorites displays the current favorites and count', () => {
    renderPage(<Favorites />);

    expect(screen.getByRole('heading', { name: 'Favorites', level: 2 }))
      .toBeInTheDocument();
    expect(screen.getByText('1 favorite')).toBeInTheDocument();
    expect(screen.getByText('Meeting notes')).toBeInTheDocument();
  });

  test('RecentlyDeleted confirms permanent note deletion', async () => {
    const notes = makeNotes({ notes: [deletedNote] });
    renderPage(<RecentlyDeleted />, { notes });

    fireEvent.click(screen.getByRole('button', { name: 'Delete Archived note permanently' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Forever' }));

    await waitFor(() => expect(notes.permanentlyDeleteNote)
      .toHaveBeenCalledWith(deletedNote.id));
  });

  test('RecentlyDeleted confirms emptying the trash', async () => {
    const notes = makeNotes({ notes: [deletedNote] });
    renderPage(<RecentlyDeleted />, { notes });

    fireEvent.click(screen.getByRole('button', { name: 'Empty Trash' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Empty Trash' })[1]);

    await waitFor(() => expect(notes.emptyTrash).toHaveBeenCalledTimes(1));
  });
});

describe('Authentication pages', () => {
  test('Login displays validation errors without calling the auth service', () => {
    const auth = makeAuth({ user: null, isAuthenticated: false });
    renderPage(<Login />, { auth, initialPath: '/login' });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  test('Login submits user-entered credentials successfully', async () => {
    const auth = makeAuth({ user: null, isAuthenticated: false });
    renderPage(<Login />, { auth, initialPath: '/login' });

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'qurban@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => expect(auth.login).toHaveBeenCalledWith({
      email: 'qurban@example.com',
      password: 'Password123',
      rememberMe: true,
    }));
    await waitFor(() => expect(screen.getByTestId('current-path'))
      .toHaveTextContent('/dashboard'));
  });

  test('Login exposes and hides the password', () => {
    renderPage(<Login />, {
      auth: makeAuth({ user: null, isAuthenticated: false }),
      initialPath: '/login',
    });
    const password = screen.getByLabelText('Password');

    expect(password).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
  });

  test('Signup validates required fields before creating an account', () => {
    const auth = makeAuth({ user: null, isAuthenticated: false });
    renderPage(<Signup />, { auth, initialPath: '/signup' });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(auth.signup).not.toHaveBeenCalled();
  });

  test('Signup submits valid data and navigates to the dashboard', async () => {
    const auth = makeAuth({ user: null, isAuthenticated: false });
    renderPage(<Signup />, { auth, initialPath: '/signup' });

    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Sam Example' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'sam@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'StrongPass123' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'StrongPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => expect(auth.signup).toHaveBeenCalledWith({
      fullName: 'Sam Example',
      email: 'sam@example.com',
      password: 'StrongPass123',
      confirmPassword: 'StrongPass123',
    }));
    await waitFor(() => expect(screen.getByTestId('current-path'))
      .toHaveTextContent('/dashboard'));
  });

  test('Profile updates user details and exits edit mode', async () => {
    const auth = makeAuth();
    renderPage(<Profile />, { auth, initialPath: '/profile' });

    expect(screen.getByRole('heading', { name: 'Qurban Ali', level: 2 }))
      .toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));
    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Qurban Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));

    await waitFor(() => expect(auth.updateProfile).toHaveBeenCalledWith({
      fullName: 'Qurban Updated',
      email: 'qurban@example.com',
      role: 'Engineer',
      bio: 'Notes for work and learning.',
      avatar: '',
    }));
    expect(screen.queryByRole('button', { name: 'Save Profile' })).not.toBeInTheDocument();
  });

  test('Profile logout navigates to login', async () => {
    const auth = makeAuth();
    renderPage(<Profile />, { auth, initialPath: '/profile' });

    fireEvent.click(screen.getAllByRole('button', { name: 'Logout' }).at(-1));

    await waitFor(() => expect(auth.logout).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('current-path'))
      .toHaveTextContent('/login'));
  });
});

describe('Note editor flows', () => {
  test('requires a title before saving', async () => {
    const onSave = jest.fn();
    render(<NoteEditor onSave={onSave} onCancel={jest.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Save Note' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a note title.');
    expect(onSave).not.toHaveBeenCalled();
  });

  test('saves note title, category, favorite state, and editor content', async () => {
    const onSave = jest.fn().mockResolvedValue();
    render(<NoteEditor onSave={onSave} onCancel={jest.fn()} />);

    fireEvent.change(screen.getByLabelText('Note title'), {
      target: { value: '  Test note  ' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Learning' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add to Favorites' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Note' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toMatchObject({
      title: 'Test note',
      category: 'Learning',
      isFavorite: true,
    });
  });

  test('cancel calls the provided callback', () => {
    const onCancel = jest.fn();
    render(<NoteEditor onSave={jest.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('NoteEditorPage reports a missing note and offers a return action', () => {
    const notes = makeNotes({ getNoteById: () => undefined });
    renderPage(<NoteEditorPage />, {
      notes,
      initialPath: '/notes/missing-note',
      routePath: '/notes/:id',
    });

    expect(screen.getByRole('heading', { name: 'Note Not Found' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back to All Notes' }));
    expect(screen.getByTestId('current-path')).toHaveTextContent('/notes');
  });
});