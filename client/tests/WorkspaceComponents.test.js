import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, jest, test } from '@jest/globals';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { NoteCard } from '../src/components/NoteCard';
import { ProtectedRoute } from '../src/components/ProtectedRoute';
import { StatsCard } from '../src/components/StatsCard';
import { WorkspaceLayout } from '../src/components/WorkspaceLayout';
import { AuthContext } from '../src/context/AuthContextValue';
import { NotesContext } from '../src/context/NotesContextValue';

const note = {
  id: 'note-1',
  title: 'Meeting notes',
  content: '<p>Discussed the launch plan.</p>',
  category: 'Work',
  isFavorite: true,
  isDeleted: false,
  updatedAt: '2026-12-10T12:00:00.000Z',
  deletedAt: null,
};

describe('NoteCard', () => {
  test('renders note preview and active-note actions in grid view', () => {
    const onOpen = jest.fn();
    const onToggleFavorite = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <NoteCard
        note={note}
        viewMode="grid"
        onOpen={onOpen}
        onToggleFavorite={onToggleFavorite}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Meeting notes')).toBeInTheDocument();
    expect(screen.getByText('Discussed the launch plan.')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Meeting notes Discussed the launch plan/ })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Remove from favorites' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit Meeting notes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Meeting notes' }));

    expect(onOpen).toHaveBeenCalledWith(note.id);
    expect(onToggleFavorite).toHaveBeenCalledWith(note.id);
    expect(onEdit).toHaveBeenCalledWith(note.id);
    expect(onDelete).toHaveBeenCalledWith(note.id);
  });

  test('renders list view and shows empty-content fallback', () => {
    render(
      <NoteCard
        note={{ ...note, content: '', isFavorite: false }}
        viewMode="list"
        onOpen={() => {}}
      />
    );

    expect(screen.getByText('No content yet.')).toBeInTheDocument();
    expect(screen.getByText(/Updated/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to favorites' }))
      .toBeInTheDocument();
  });

  test('supports restore and permanent delete in grid trash view', () => {
    const onOpen = jest.fn();
    const onRestore = jest.fn();
    const onPermanentDelete = jest.fn();

    render(
      <NoteCard
        note={{ ...note, isDeleted: true, deletedAt: '2026-12-11T12:00:00.000Z' }}
        viewMode="grid"
        isTrash
        onOpen={onOpen}
        onRestore={onRestore}
        onPermanentDelete={onPermanentDelete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Restore Meeting notes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Meeting notes permanently' }));

    expect(onOpen).not.toHaveBeenCalled();
    expect(onRestore).toHaveBeenCalledWith(note.id);
    expect(onPermanentDelete).toHaveBeenCalledWith(note.id);
  });

  test('renders list trash labels and disables opening deleted notes', () => {
    const onOpen = jest.fn();
    const onRestore = jest.fn();
    const onPermanentDelete = jest.fn();

    render(
      <NoteCard
        note={{ ...note, isDeleted: true, deletedAt: '2026-12-11T12:00:00.000Z' }}
        viewMode="list"
        isTrash
        onOpen={onOpen}
        onRestore={onRestore}
        onPermanentDelete={onPermanentDelete}
      />
    );

    expect(screen.getByText(/Deleted/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Forever' }));

    expect(onOpen).not.toHaveBeenCalled();
    expect(onRestore).toHaveBeenCalledWith(note.id);
    expect(onPermanentDelete).toHaveBeenCalledWith(note.id);
  });
});

describe('ProtectedRoute', () => {
  function renderRoute({ isAuthenticated, isLoading }) {
    return render(
      <MemoryRouter initialEntries={['/notes']}>
        <AuthContext.Provider value={{ isAuthenticated, isLoading }}>
          <Routes>
            <Route path="/login" element={<p>Login screen</p>} />
            <Route
              path="/notes"
              element={
                <ProtectedRoute>
                  <p>Private notes</p>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  }

  test('shows a loading state while authentication is unresolved', () => {
    renderRoute({ isAuthenticated: false, isLoading: true });

    expect(screen.getByText('Loading workspace...')).toBeInTheDocument();
  });

  test('redirects unauthenticated users to login', () => {
    renderRoute({ isAuthenticated: false, isLoading: false });

    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  test('renders children for authenticated users', () => {
    renderRoute({ isAuthenticated: true, isLoading: false });

    expect(screen.getByText('Private notes')).toBeInTheDocument();
  });
});

describe('StatsCard', () => {
  test.each([
    ['primary', 'bg-indigo-50'],
    ['amber', 'bg-amber-50'],
    ['slate', 'bg-slate-100'],
  ])('renders the %s accent', (accent, expectedClass) => {
    const { container } = render(
      <StatsCard
        label="Total Notes"
        value={12}
        helperText="Active notes"
        icon={<span>Icon</span>}
        accent={accent}
      />
    );

    expect(screen.getByText('Total Notes')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(container.querySelector(`.${expectedClass}`)).toBeInTheDocument();
  });
});

describe('WorkspaceLayout', () => {
  test('renders the page title, children, navigation, and user profile', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: { fullName: 'Qurban Ali' },
            logout: jest.fn().mockResolvedValue(),
          }}
        >
          <NotesContext.Provider
            value={{ stats: { total: 4, favorites: 2, deleted: 1 } }}
          >
            <WorkspaceLayout title="Notes Overview">
              <p>Page content</p>
            </WorkspaceLayout>
          </NotesContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Notes Overview' }))
      .toBeInTheDocument();
    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to user profile' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New Note' })).toBeInTheDocument();
  });
});