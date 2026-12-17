
import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';
import { getPasswordValidationError } from '../utils/password.js';

// Register a new user
function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role || 'Workspace Member',
    bio: row.bio || '',
    avatar: row.avatar || '',
    created_at: row.created_at,
  };
}

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedName = name?.trim();

    // Check required fields
    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const passwordError = getPasswordValidationError(password);
    if (passwordError) {
      return res.status(400).json({
        success: false,
        message: passwordError
      });
    }

    // Check if user already exists
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const [insertResult] = await db.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [normalizedName, normalizedEmail, hashedPassword]
    );

    const user = {
      id: insertResult.insertId,
      name: normalizedName,
      email: normalizedEmail,
      role: 'Workspace Member',
      bio: '',
      avatar: '',
    };
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    logger.info({ userId: user.id, email: user.email }, 'User registered');

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user,
    });

  } catch (error) {
    logger.error({ err: error }, 'Registration failed');

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};



// Login an existing user
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    // Check required fields
    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    logger.info({ userId: user.id, email: user.email }, 'User logged in');

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: toPublicUser(user)
    });

  } catch (error) {
    logger.error({ err: error }, 'Login failed');

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, name, email, role, bio, avatar, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      user: toPublicUser(users[0]),
    });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Get profile failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const role = req.body.role?.trim() || 'Workspace Member';
    const bio = req.body.bio?.trim() || '';
    const avatar = req.body.avatar?.trim() || '';

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, req.user.id]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    await db.execute(
      'UPDATE users SET name = ?, email = ?, role = ?, bio = ?, avatar = ? WHERE id = ?',
      [name, email, role, bio, avatar, req.user.id]
    );

    const [users] = await db.execute(
      'SELECT id, name, email, role, bio, avatar, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    logger.info({ userId: req.user.id }, 'User profile updated');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: users[0] ? toPublicUser(users[0]) : null,
    });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Update profile failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
