
import express from 'express';
import {
  getProfile,
  loginUser,
  registerUser,
  updateProfile,
} from './auth.controller.js';
import { authenticateToken } from './auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);

export default router;
