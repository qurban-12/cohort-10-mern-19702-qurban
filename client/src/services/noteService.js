import { apiRequest } from './apiClient';

export const NOTE_CATEGORIES = [
  'Work',
  'Learning',
  'Personal',
  'Ideas',
  'Tasks',
];

export const noteService = {
  async getNotes() {
    const response = await apiRequest('/notes');
    return response.notes || [];
  },

  async getNoteById(_userId, noteId) {
    const response = await apiRequest('/notes');
    return (response.notes || []).find((note) => String(note.id) === String(noteId)) || null;
  },

  async createNote(_userId, payload) {
    const response = await apiRequest('/notes', {
      method: 'POST',
      body: {
        title: payload.title,
        content: payload.content,
        category: payload.category,
        isFavorite: payload.isFavorite,
      },
    });
    return response.note;
  },

  async updateNote(_userId, noteId, updates) {
    const response = await apiRequest(`/notes/${noteId}`, {
      method: 'PUT',
      body: updates,
    });
    return response.note;
  },

  async toggleFavorite(_userId, noteId) {
    const response = await apiRequest(`/notes/${noteId}/favorite`, { method: 'PATCH' });
    return response.note;
  },

  async softDeleteNote(_userId, noteId) {
    const response = await apiRequest(`/notes/${noteId}/trash`, { method: 'PATCH' });
    return response.note;
  },

  async restoreNote(_userId, noteId) {
    const response = await apiRequest(`/notes/${noteId}/restore`, { method: 'PATCH' });
    return response.note;
  },

  async permanentlyDeleteNote(_userId, noteId) {
    void _userId;
    await apiRequest(`/notes/${noteId}`, { method: 'DELETE' });
  },

  async emptyTrash(_userId) {
    void _userId;
    await apiRequest('/notes/trash', { method: 'DELETE' });
  },
};
