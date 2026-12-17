import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { toast } from 'react-toastify';
import { AuthContext } from '../src/context/AuthContextValue';
import { NotesProvider } from '../src/context/NotesContext';
import { useNotes } from '../src/context/useNotes';
import { noteService } from '../src/services/noteService';

const user = { id: 'user-1' };

function createWrapper(authenticatedUser = user) {
  return function Wrapper({ children }) {
    return (
      <AuthContext.Provider value={{ user: authenticatedUser }}>
        <NotesProvider>{children}</NotesProvider>
      </AuthContext.Provider>
    );
  };
}

function createNotes() {
  const now = Date.now();
  return [
    {
      id: 'recent-favorite',
      title: 'Recent favorite',
      content: '<p>Deep work notes</p>',
      category: 'Work',
      isFavorite: true,
      isDeleted: false,
      updatedAt: new Date(now - 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'old-note',
      title: 'Old learning note',
      content: '<p>Study plan</p>',
      category: 'Learning',
      isFavorite: false,
      isDeleted: false,
      updatedAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 11 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'deleted-note',
      title: 'Deleted idea',
      content: '<p>Archived thought</p>',
      category: 'Ideas',
      isFavorite: true,
      isDeleted: true,
      updatedAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

describe('NotesContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('loads notes and derives active, favorite, deleted, and recent stats', async () => {
    const notes = createNotes();
    const getNotes = jest.spyOn(noteService, 'getNotes').mockResolvedValue(notes);
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });

    await waitFor(() => expect(getNotes).toHaveBeenCalledWith(user.id));

    await waitFor(() => expect(result.current.notes).toEqual(notes));
    expect(result.current.activeNotes.map((note) => note.id))
      .toEqual(['recent-favorite', 'old-note']);
    expect(result.current.favoriteNotes.map((note) => note.id))
      .toEqual(['recent-favorite']);
    expect(result.current.deletedNotes.map((note) => note.id))
      .toEqual(['deleted-note']);
    expect(result.current.stats).toEqual({
      total: 2,
      favorites: 1,
      recentlyUpdated: 1,
      deleted: 1,
    });
  });

  test('does not request notes when no user is authenticated', async () => {
    const getNotes = jest.spyOn(noteService, 'getNotes');
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });

    await act(async () => {
      await result.current.refreshNotes();
    });

    expect(getNotes).not.toHaveBeenCalled();
    expect(result.current.notes).toEqual([]);
  });

  test('reports load errors and ends loading state', async () => {
    const getNotes = jest
      .spyOn(noteService, 'getNotes')
      .mockRejectedValue(new Error('Storage unavailable'));
    const toastError = jest.spyOn(toast, 'error').mockImplementation(() => {});
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });

    await waitFor(() => expect(getNotes).toHaveBeenCalledWith(user.id));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith('Unable to load notes.'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.notes).toEqual([]);
  });

  test('restores the saved view mode and persists changes', () => {
    localStorage.setItem('folionote_view_mode_v1', 'list');
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });

    expect(result.current.viewMode).toBe('list');

    act(() => result.current.setViewMode('grid'));

    expect(result.current.viewMode).toBe('grid');
    expect(localStorage.getItem('folionote_view_mode_v1')).toBe('grid');
  });

  test('defaults to grid when the saved view mode is invalid', () => {
    localStorage.setItem('folionote_view_mode_v1', 'unsupported');
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });

    expect(result.current.viewMode).toBe('grid');
  });

  test('creates a note and prepends it to the collection', async () => {
    const created = { id: 'created-note', title: 'New note', isDeleted: false };
    jest.spyOn(noteService, 'getNotes').mockResolvedValue([]);
    const createNote = jest.spyOn(noteService, 'createNote').mockResolvedValue(created);
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.notes).toEqual([]));

    await act(async () => {
      await result.current.createNote({ title: 'New note' });
    });

    expect(createNote).toHaveBeenCalledWith(user.id, { title: 'New note' });
    expect(result.current.notes[0]).toEqual(created);
  });

  test('updates only the matching note', async () => {
    const notes = createNotes();
    const updated = { ...notes[0], title: 'Updated title' };
    jest.spyOn(noteService, 'getNotes').mockResolvedValue(notes);
    const updateNote = jest.spyOn(noteService, 'updateNote').mockResolvedValue(updated);
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.notes).toEqual(notes));

    await act(async () => {
      await result.current.updateNote(notes[0].id, { title: updated.title });
    });

    expect(updateNote).toHaveBeenCalledWith(user.id, notes[0].id, {
      title: updated.title,
    });
    expect(result.current.getNoteById(notes[0].id).title).toBe('Updated title');
    expect(result.current.getNoteById(notes[1].id)).toEqual(notes[1]);
  });

  test('toggles a favorite using the returned note', async () => {
    const notes = createNotes();
    const updated = { ...notes[0], isFavorite: false };
    jest.spyOn(noteService, 'getNotes').mockResolvedValue(notes);
    const toggleFavorite = jest.spyOn(noteService, 'toggleFavorite').mockResolvedValue(updated);
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.notes).toEqual(notes));

    await act(async () => {
      await result.current.toggleFavorite(notes[0].id);
    });

    expect(toggleFavorite).toHaveBeenCalledWith(user.id, notes[0].id);
    expect(result.current.getNoteById(notes[0].id).isFavorite).toBe(false);
  });

  test('soft deletes and restores notes', async () => {
    const notes = createNotes();
    const deleted = { ...notes[0], isDeleted: true };
    const restored = { ...deleted, isDeleted: false };
    jest.spyOn(noteService, 'getNotes').mockResolvedValue(notes);
    const softDelete = jest.spyOn(noteService, 'softDeleteNote').mockResolvedValue(deleted);
    const restore = jest.spyOn(noteService, 'restoreNote').mockResolvedValue(restored);
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.notes).toEqual(notes));

    await act(async () => {
      await result.current.softDeleteNote(notes[0].id);
    });
    expect(softDelete).toHaveBeenCalledWith(user.id, notes[0].id);
    expect(result.current.deletedNotes.map((note) => note.id))
      .toContain(notes[0].id);

    await act(async () => {
      await result.current.restoreNote(notes[0].id);
    });
    expect(restore).toHaveBeenCalledWith(user.id, notes[0].id);
    expect(result.current.deletedNotes.map((note) => note.id))
      .not.toContain(notes[0].id);
  });

  test('permanently deletes a note and empties the remaining trash', async () => {
    const notes = createNotes();
    jest.spyOn(noteService, 'getNotes').mockResolvedValue(notes);
    const permanentlyDelete = jest
      .spyOn(noteService, 'permanentlyDeleteNote')
      .mockResolvedValue();
    const emptyTrash = jest.spyOn(noteService, 'emptyTrash').mockResolvedValue();
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.notes).toEqual(notes));

    await act(async () => {
      await result.current.permanentlyDeleteNote(notes[2].id);
    });
    expect(permanentlyDelete).toHaveBeenCalledWith(user.id, notes[2].id);
    expect(result.current.getNoteById(notes[2].id)).toBeUndefined();

    await act(async () => {
      await result.current.emptyTrash();
    });
    expect(emptyTrash).toHaveBeenCalledWith(user.id);
    expect(result.current.deletedNotes).toEqual([]);
  });

  test('removes a stale deleted note and refreshes after permanent-delete 404', async () => {
    const notes = createNotes();
    const numericStaleNote = { ...notes[2], id: 4 };
    const getNotes = jest.spyOn(noteService, 'getNotes')
      .mockResolvedValueOnce([numericStaleNote])
      .mockResolvedValueOnce([]);
    const error = new Error('Note not found');
    error.status = 404;
    jest.spyOn(noteService, 'permanentlyDeleteNote').mockRejectedValue(error);
    const toastInfo = jest.spyOn(toast, 'info').mockImplementation(() => {});
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.notes).toEqual([numericStaleNote]));

    await act(async () => {
      await result.current.permanentlyDeleteNote('4');
    });

    expect(getNotes).toHaveBeenCalledTimes(2);
    expect(result.current.notes).toEqual([]);
    expect(toastInfo).toHaveBeenCalledWith('That note no longer exists and was removed.');
  });

  test('rejects create and update when there is no authenticated user', async () => {
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });

    await expect(result.current.createNote({ title: 'No user' }))
      .rejects.toThrow('Authentication required.');
    await expect(result.current.updateNote('note-1', { title: 'No user' }))
      .rejects.toThrow('Authentication required.');
  });

  test('filters by category and searches titles, content, and category', () => {
    const notes = createNotes();
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });
    const options = {
      category: 'All',
      searchQuery: 'deep',
      sortField: 'updatedAt',
      sortDirection: 'desc',
    };

    expect(result.current.filterAndSortNotes(notes, options).map((note) => note.id))
      .toEqual(['recent-favorite']);
    expect(result.current.filterAndSortNotes(notes, {
      ...options,
      category: 'Learning',
      searchQuery: '',
    }).map((note) => note.id)).toEqual(['old-note']);
    expect(result.current.filterAndSortNotes(notes, {
      ...options,
      searchQuery: 'ideas',
    }).map((note) => note.id)).toEqual(['deleted-note']);
  });

  test('sorts notes by title and date in either direction', () => {
    const notes = createNotes();
    const { result } = renderHook(() => useNotes(), { wrapper: createWrapper(null) });
    const baseOptions = { category: 'All', searchQuery: '' };

    expect(result.current.filterAndSortNotes(notes, {
      ...baseOptions,
      sortField: 'title',
      sortDirection: 'asc',
    }).map((note) => note.title)).toEqual([
      'Deleted idea',
      'Old learning note',
      'Recent favorite',
    ]);
    expect(result.current.filterAndSortNotes(notes, {
      ...baseOptions,
      sortField: 'createdAt',
      sortDirection: 'asc',
    }).map((note) => note.id)).toEqual([
      'old-note',
      'deleted-note',
      'recent-favorite',
    ]);
  });
});