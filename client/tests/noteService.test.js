import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { noteService, NOTE_CATEGORIES } from '../src/services/noteService';

const originalFetch = globalThis.fetch;

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('noteService API integration', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn();
    localStorage.setItem('notes_app_token_v1', 'test-token');
  });

  afterEach(() => {
    localStorage.clear();
    if (originalFetch) globalThis.fetch = originalFetch;
    else delete globalThis.fetch;
  });

  test('exports note categories', () => {
    expect(NOTE_CATEGORIES).toEqual(['Work', 'Learning', 'Personal', 'Ideas', 'Tasks']);
  });

  test('gets authenticated user notes', async () => {
    const notes = [{ id: 1, userId: 8, title: 'My note', isDeleted: false }];
    globalThis.fetch.mockResolvedValue(jsonResponse({ success: true, notes }));

    await expect(noteService.getNotes('ignored-user-id')).resolves.toEqual(notes);
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/notes', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
    }));
  });

  test('gets a note by ID from the API list', async () => {
    const notes = [{ id: 4, title: 'Four' }];
    globalThis.fetch.mockResolvedValue(jsonResponse({ notes }));

    await expect(noteService.getNoteById('ignored', 4)).resolves.toEqual(notes[0]);
  });

  test('returns null for a missing API note', async () => {
    globalThis.fetch.mockResolvedValue(jsonResponse({ notes: [] }));

    await expect(noteService.getNoteById('ignored', 99)).resolves.toBeNull();
  });

  test('creates a note through the API', async () => {
    const created = { id: 5, title: 'API note', isDeleted: false };
    globalThis.fetch.mockResolvedValue(jsonResponse({ note: created }, 201));

    await expect(noteService.createNote('ignored', {
      title: 'API note',
      content: '<p>Content</p>',
      category: 'Work',
      isFavorite: true,
    })).resolves.toEqual(created);

    expect(globalThis.fetch).toHaveBeenCalledWith('/api/notes', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        title: 'API note',
        content: '<p>Content</p>',
        category: 'Work',
        isFavorite: true,
      }),
    }));
  });

  test('updates a note through the API', async () => {
    const updated = { id: 5, title: 'Updated', content: 'New content' };
    globalThis.fetch.mockResolvedValue(jsonResponse({ note: updated }));

    await expect(noteService.updateNote('ignored', 5, {
      title: 'Updated',
      content: 'New content',
    })).resolves.toEqual(updated);
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/notes/5', expect.objectContaining({
      method: 'PUT',
    }));
  });

  test('toggles favorite through the API', async () => {
    const updated = { id: 5, isFavorite: true };
    globalThis.fetch.mockResolvedValue(jsonResponse({ note: updated }));

    await expect(noteService.toggleFavorite('ignored', 5)).resolves.toEqual(updated);
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/notes/5/favorite', expect.objectContaining({
      method: 'PATCH',
    }));
  });

  test('soft deletes and restores notes through the API', async () => {
    globalThis.fetch
      .mockResolvedValueOnce(jsonResponse({ note: { id: 5, isDeleted: true } }))
      .mockResolvedValueOnce(jsonResponse({ note: { id: 5, isDeleted: false } }));

    await expect(noteService.softDeleteNote('ignored', 5)).resolves.toMatchObject({ isDeleted: true });
    await expect(noteService.restoreNote('ignored', 5)).resolves.toMatchObject({ isDeleted: false });
  });

  test('permanently deletes a note and empties trash through the API', async () => {
    globalThis.fetch.mockResolvedValue(jsonResponse({ success: true }));

    await noteService.permanentlyDeleteNote('ignored', 5);
    await noteService.emptyTrash('ignored');

    expect(globalThis.fetch).toHaveBeenNthCalledWith(1, '/api/notes/5', expect.objectContaining({
      method: 'DELETE',
    }));
    expect(globalThis.fetch).toHaveBeenNthCalledWith(2, '/api/notes/trash', expect.objectContaining({
      method: 'DELETE',
    }));
  });

  test('surfaces API 404 and 500 errors', async () => {
    globalThis.fetch
      .mockResolvedValueOnce(jsonResponse({ message: 'Note not found' }, 404))
      .mockResolvedValueOnce(jsonResponse({ message: 'Internal server error' }, 500));

    await expect(noteService.updateNote('ignored', 99, { title: 'Missing' }))
      .rejects.toThrow('Note not found');
    await expect(noteService.getNotes('ignored'))
      .rejects.toThrow('Internal server error');
  });
});
