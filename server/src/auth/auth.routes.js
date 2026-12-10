
import express from 'express';
import { registerUser, loginUser } from './auth.controller.js';
import { authenticateToken } from './auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected route
router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Access granted',
    user: req.user
  });
});

export default router;
