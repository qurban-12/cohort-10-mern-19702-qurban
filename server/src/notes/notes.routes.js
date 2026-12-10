import express from 'express';

import {
  createNote,
  getNotes,
  updateNote,
  deleteNote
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

// Delete a note
router.delete('/:id', deleteNote);

export default router;