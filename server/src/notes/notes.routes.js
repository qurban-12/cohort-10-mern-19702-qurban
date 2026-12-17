import express from 'express';

import {
  createNote,
  deleteNote,
  emptyTrash,
  getNotes,
  restoreNote,
  softDeleteNote,
  toggleFavorite,
  updateNote,
} from './notes.controller.js';

import { authenticateToken } from '../auth/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Create a note
router.post('/', createNote);

// Get all notes
router.get('/', getNotes);

// Update a note
router.put('/:id', updateNote);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/trash', softDeleteNote);
router.patch('/:id/restore', restoreNote);

// Delete notes
router.delete('/trash', emptyTrash);
router.delete('/:id', deleteNote);

export default router;