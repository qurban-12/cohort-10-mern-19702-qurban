import { beforeEach, describe, expect, test } from '@jest/globals';
import { noteService, NOTE_CATEGORIES } from '../src/services/noteService';

describe('noteService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('exports the expected note categories', () => {
    expect(NOTE_CATEGORIES).toEqual([
      'Work',
      'Learning',
      'Personal',
      'Ideas',
      'Tasks',
    ]);
  });

  test('creates starter notes for a new user', async () => {
    const notes = await noteService.getNotes('user-1');

    expect(notes).toHaveLength(6);
    expect(notes.every((note) => note.userId === 'user-1')).toBe(true);
  });

  test('returns only notes belonging to the requested user', async () => {
    await noteService.getNotes('user-1');
    await noteService.getNotes('user-2');

    const notes = await noteService.getNotes('user-1');

    expect(notes).toHaveLength(6);
    expect(notes.every((note) => note.userId === 'user-1')).toBe(true);
  });

  test('does not create starter notes when the user already has notes', async () => {
    const existingNote = {
      id: 'existing-1',
      userId: 'user-existing',
      title: 'My Existing Note',
      content: 'Existing content',
      isDeleted: false,
    };

    localStorage.setItem(
      'folionote_notes_v1',
      JSON.stringify([existingNote])
    );

    const result = await noteService.getNotes('user-existing');

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('My Existing Note');
  });

  test('does not seed notes when stored notes data is not an array', async () => {
    localStorage.setItem(
      'folionote_notes_v1',
      JSON.stringify({ invalid: true })
    );

    const result = await noteService.getNotes('user-invalid');

    expect(result).toEqual([]);
  });

  test('returns a note by its ID', async () => {
    const notes = await noteService.getNotes('user-1');

    const note = await noteService.getNoteById('user-1', notes[0].id);

    expect(note).toEqual(notes[0]);
  });

  test('returns null when a note does not exist', async () => {
    const note = await noteService.getNoteById('user-1', 'missing-id');

    expect(note).toBeNull();
  });

  test('creates a new note', async () => {
    const payload = {
      title: '  My New Note  ',
      content: '<p>Test content</p>',
      category: 'Work',
      isFavorite: true,
    };

    const note = await noteService.createNote('user-1', payload);

    expect(note.title).toBe('My New Note');
    expect(note.content).toBe(payload.content);
    expect(note.category).toBe('Work');
    expect(note.isFavorite).toBe(true);
    expect(note.isDeleted).toBe(false);
    expect(note.userId).toBe('user-1');
    expect(note.id).toBeTruthy();
  });

  test('uses Untitled Note when the title is empty', async () => {
    const note = await noteService.createNote('user-1', {
      title: '   ',
      content: 'Test',
      category: 'Personal',
      isFavorite: false,
    });

    expect(note.title).toBe('Untitled Note');
  });

  test('updates an existing note', async () => {
    const notes = await noteService.getNotes('user-1');

    const updated = await noteService.updateNote(
      'user-1',
      notes[0].id,
      {
        title: 'Updated Title',
        content: 'Updated content',
      }
    );

    expect(updated.title).toBe('Updated Title');
    expect(updated.content).toBe('Updated content');
  });

  test('uses Untitled Note when an updated title is empty', async () => {
    const notes = await noteService.getNotes('user-1');

    const updated = await noteService.updateNote(
      'user-1',
      notes[0].id,
      { title: '   ' }
    );

    expect(updated.title).toBe('Untitled Note');
  });

  test('throws an error when updating a missing note', async () => {
    await expect(
      noteService.updateNote('user-1', 'missing-id', { title: 'Test' })
    ).rejects.toThrow('Note not found.');
  });

  test('toggles a note favorite on and off', async () => {
    const notes = await noteService.getNotes('user-1');
    const note = notes[0];

    const firstUpdate = await noteService.toggleFavorite('user-1', note.id);

    expect(firstUpdate.isFavorite).toBe(!note.isFavorite);

    const secondUpdate = await noteService.toggleFavorite('user-1', note.id);

    expect(secondUpdate.isFavorite).toBe(note.isFavorite);
  });

  test('throws an error when toggling favorite for a missing note', async () => {
    await expect(
      noteService.toggleFavorite('user-1', 'missing-id')
    ).rejects.toThrow('Note not found.');
  });

  test('moves a note to trash', async () => {
    const notes = await noteService.getNotes('user-1');

    const deleted = await noteService.softDeleteNote('user-1', notes[0].id);

    expect(deleted.isDeleted).toBe(true);
    expect(deleted.deletedAt).not.toBeNull();
  });

  test('throws an error when deleting a missing note', async () => {
    await expect(
      noteService.softDeleteNote('user-1', 'missing-id')
    ).rejects.toThrow('Note not found.');
  });

  test('restores a deleted note', async () => {
    const notes = await noteService.getNotes('user-1');
    const note = notes.find((item) => item.isDeleted);

    const restored = await noteService.restoreNote('user-1', note.id);

    expect(restored.isDeleted).toBe(false);
    expect(restored.deletedAt).toBeNull();
  });

  test('throws an error when restoring a missing note', async () => {
    await expect(
      noteService.restoreNote('user-1', 'missing-id')
    ).rejects.toThrow('Note not found.');
  });

  test('permanently deletes a note', async () => {
    const notes = await noteService.getNotes('user-1');
    const noteId = notes[0].id;

    await noteService.permanentlyDeleteNote('user-1', noteId);

    const remaining = await noteService.getNotes('user-1');

    expect(remaining.some((note) => note.id === noteId)).toBe(false);
    expect(remaining).toHaveLength(5);
  });

  test('does not delete another user’s note', async () => {
    const notes = await noteService.getNotes('user-1');
    const noteId = notes[0].id;

    await noteService.permanentlyDeleteNote('user-2', noteId);

    const remaining = await noteService.getNotes('user-1');

    expect(remaining).toHaveLength(6);
    expect(remaining.some((note) => note.id === noteId)).toBe(true);
  });

  test('empties trash for the specified user only', async () => {
    await noteService.getNotes('user-1');
    await noteService.getNotes('user-2');

    await noteService.emptyTrash('user-1');

    const remainingUser1 = await noteService.getNotes('user-1');
    const remainingUser2 = await noteService.getNotes('user-2');

    expect(remainingUser1.every((note) => !note.isDeleted)).toBe(true);
    expect(remainingUser1).toHaveLength(5);
    expect(remainingUser2).toHaveLength(6);
  });

  test('returns an empty array when stored notes contain invalid JSON', async () => {
    localStorage.setItem('folionote_notes_v1', '{invalid json');

    const notes = await noteService.getNotes('user-1');

    expect(notes).toEqual([]);
  });
});