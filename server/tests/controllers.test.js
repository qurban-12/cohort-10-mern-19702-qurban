import { afterEach, beforeEach, describe, it } from 'mocha';
import { expect } from 'chai';
import bcrypt from 'bcryptjs';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import db from '../src/config/db.js';
import errorHandler from '../src/middleware/error.middleware.js';

const originalJwtSecret = process.env.JWT_SECRET;

describe('Authentication API', () => {
  let originalExecute;
  let originalConsoleError;

  beforeEach(() => {
    originalExecute = db.execute;
    originalConsoleError = console.error;
    process.env.JWT_SECRET = 'coverage-test-secret';
    console.error = () => {};
  });

  afterEach(() => {
    db.execute = originalExecute;
    console.error = originalConsoleError;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  it('rejects registration when required fields are missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('All fields are required');
  });

  it('rejects a password below the minimum length', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'Pass1' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Password must be at least 8 characters.');
  });

  it('rejects a password without an uppercase letter', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'password123' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Password must include at least one uppercase letter.');
  });

  it('rejects a password without a lowercase letter', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'PASSWORD123' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Password must include at least one lowercase letter.');
  });

  it('rejects a password without a number', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'Password' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Password must include at least one number.');
  });

  it('rejects registration when the email already exists', async () => {
    db.execute = async () => [[{ id: 1 }], []];

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'Password123' });

    expect(response.status).to.equal(409);
    expect(response.body.message).to.equal('Email already registered');
  });

  it('registers a user with a hashed password', async () => {
    const calls = [];
    db.execute = async (sql, values) => {
      calls.push({ sql, values });
      return calls.length === 1 ? [[], []] : [{ insertId: 7 }, []];
    };

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'Password123' });

    expect(response.status).to.equal(201);
    expect(calls).to.have.length(2);
    expect(calls[1].values[2]).not.to.equal('Password123');
    expect(await bcrypt.compare('Password123', calls[1].values[2])).to.equal(true);
  });

  it('returns an internal error when registration storage fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Qurban', email: 'qurban@example.com', password: 'Password123' });

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });

  it('rejects login when email or password is missing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'qurban@example.com' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Email and password are required');
  });

  it('rejects login when the account does not exist', async () => {
    db.execute = async () => [[], []];

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'Password123' });

    expect(response.status).to.equal(401);
    expect(response.body.message).to.equal('Invalid email or password');
  });

  it('rejects login when the password does not match', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword123', 4);
    db.execute = async () => [[{
      id: 7,
      name: 'Qurban',
      email: 'qurban@example.com',
      password: passwordHash,
    }], []];

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'qurban@example.com', password: 'WrongPassword123' });

    expect(response.status).to.equal(401);
    expect(response.body.message).to.equal('Invalid email or password');
  });

  it('returns a signed token and safe user details after login', async () => {
    const passwordHash = await bcrypt.hash('Password123', 4);
    db.execute = async () => [[{
      id: 7,
      name: 'Qurban',
      email: 'qurban@example.com',
      password: passwordHash,
    }], []];

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'qurban@example.com', password: 'Password123' });

    expect(response.status).to.equal(200);
    expect(response.body.user).to.include({
      id: 7,
      name: 'Qurban',
      email: 'qurban@example.com',
    });
    expect(response.body.user).to.include.keys('role', 'bio', 'avatar');
    expect(response.body.user).not.to.have.property('password');
    expect(jwt.verify(response.body.token, process.env.JWT_SECRET).id).to.equal(7);
  });

  it('returns an internal error when login storage fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'qurban@example.com', password: 'Password123' });

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });

  it('allows an authenticated user to access their profile', async () => {
    const token = jwt.sign(
      { id: 7, email: 'qurban@example.com' },
      process.env.JWT_SECRET
    );
    db.execute = async () => [[{
      id: 7,
      name: 'Qurban',
      email: 'qurban@example.com',
      role: 'Engineer',
      bio: 'Learning and notes',
      avatar: '',
      created_at: '2026-12-13T10:00:00.000Z',
    }], []];

    const response = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(200);
    expect(response.body.user).to.include({
      id: 7,
      email: 'qurban@example.com',
      role: 'Engineer',
      bio: 'Learning and notes',
    });
  });

  it('updates an authenticated user profile', async () => {
    const token = jwt.sign(
      { id: 7, email: 'qurban@example.com' },
      process.env.JWT_SECRET
    );
    let callCount = 0;
    db.execute = async () => {
      callCount += 1;
      if (callCount === 1) return [[], []];
      if (callCount === 2) return [{ affectedRows: 1 }, []];
      return [[{
        id: 7,
        name: 'Qurban Updated',
        email: 'qurban@example.com',
        role: 'Engineer',
        bio: 'Updated bio',
        avatar: '',
        created_at: '2026-12-13T10:00:00.000Z',
      }], []];
    };

    const response = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Qurban Updated',
        email: 'qurban@example.com',
        role: 'Engineer',
        bio: 'Updated bio',
        avatar: '',
      });

    expect(response.status).to.equal(200);
    expect(response.body.user).to.include({
      id: 7,
      name: 'Qurban Updated',
      email: 'qurban@example.com',
      role: 'Engineer',
      bio: 'Updated bio',
    });
  });

  it('rejects profile updates with an email used by another user', async () => {
    const token = jwt.sign(
      { id: 7, email: 'qurban@example.com' },
      process.env.JWT_SECRET
    );
    db.execute = async () => [[{ id: 8 }], []];

    const response = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Qurban', email: 'other@example.com' });

    expect(response.status).to.equal(409);
    expect(response.body.message).to.equal('Email already registered');
  });
});

describe('Notes API', () => {
  let originalExecute;
  let originalConsoleError;
  let token;

  beforeEach(() => {
    originalExecute = db.execute;
    originalConsoleError = console.error;
    process.env.JWT_SECRET = 'coverage-test-secret';
    token = jwt.sign(
      { id: 17, email: 'notes@example.com' },
      process.env.JWT_SECRET
    );
    console.error = () => {};
  });

  afterEach(() => {
    db.execute = originalExecute;
    console.error = originalConsoleError;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  it('requires a title when creating a note', async () => {
    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Note content' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Title is required');
  });

  it('creates a note for the authenticated user', async () => {
    let query;
    let values;
    db.execute = async (sql, params) => {
      if (sql.includes('INSERT INTO notes')) {
        query = sql;
        values = params;
        return [{ insertId: 31 }, []];
      }
      return [[{ id: 31, user_id: 17, title: 'Test note', content: 'Note content', category: 'Work', is_favorite: 0, is_deleted: 0 }], []];
    };

    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test note', content: 'Note content' });

    expect(response.status).to.equal(201);
    expect(response.body.noteId).to.equal(31);
    expect(query).to.include('INSERT INTO notes');
    expect(values).to.deep.equal([17, 'Test note', 'Note content', 'Work', 0]);
  });

  it('stores empty note content as null', async () => {
    let values;
    db.execute = async (sql, params) => {
      if (sql.includes('INSERT INTO notes')) {
        values = params;
        return [{ insertId: 32 }, []];
      }
      return [[{ id: 32, user_id: 17, title: 'Empty note', content: null, category: 'Work', is_favorite: 0, is_deleted: 0 }], []];
    };

    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Empty note' });

    expect(response.status).to.equal(201);
    expect(values).to.deep.equal([17, 'Empty note', null, 'Work', 0]);
  });

  it('returns an internal error when note creation fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test note' });

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });

  it('returns only the authenticated user notes', async () => {
    const userNotes = [{ id: 1, user_id: 17, title: 'Private note' }];
    let values;
    db.execute = async (sql, params) => {
      values = params;
      return [userNotes, []];
    };

    const response = await request(app)
      .get('/api/notes')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(200);
    expect(response.body.count).to.equal(1);
    expect(response.body.notes[0]).to.include({
      id: 1,
      userId: 17,
      title: 'Private note',
    });
    expect(values).to.deep.equal([17]);
  });

  it('returns an internal error when reading notes fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .get('/api/notes')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });

  it('requires a title when updating a note', async () => {
    const response = await request(app)
      .put('/api/notes/31')
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Updated content' });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal('Title is required');
  });

  it('updates a note scoped to the authenticated user', async () => {
    let values;
    db.execute = async (sql, params) => {
      if (sql.startsWith('UPDATE notes')) {
        values = params;
        return [{ affectedRows: 1 }, []];
      }
      return [[{ id: 31, user_id: 17, title: 'Updated title', content: 'Updated content', category: 'Work', is_favorite: 0, is_deleted: 0 }], []];
    };

    const response = await request(app)
      .put('/api/notes/31')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated title', content: 'Updated content' });

    expect(response.status).to.equal(200);
    expect(values).to.deep.equal(['Updated title', 'Updated content', '31', 17]);
  });

  it('returns not found when the note is not owned by the user', async () => {
    let values;
    db.execute = async (sql, params) => {
      values = params;
      return [{ affectedRows: 0 }, []];
    };

    const response = await request(app)
      .put('/api/notes/31')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated title' });

    expect(response.status).to.equal(404);
    expect(values[3]).to.equal(17);
  });

  it('returns an internal error when updating a note fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .put('/api/notes/31')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated title' });

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });

  it('toggles a note favorite for the authenticated user', async () => {
    let callCount = 0;
    db.execute = async () => {
      callCount += 1;
      if (callCount === 1) return [[{ is_favorite: 0 }], []];
      if (callCount === 2) return [{ affectedRows: 1 }, []];
      return [[{ id: 31, user_id: 17, title: 'Test', content: '', category: 'Work', is_favorite: 1, is_deleted: 0 }], []];
    };

    const response = await request(app)
      .patch('/api/notes/31/favorite')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(200);
    expect(response.body.note.isFavorite).to.equal(true);
  });

  it('moves a note to trash and restores it', async () => {
    let callCount = 0;
    db.execute = async (sql) => {
      callCount += 1;
      if (callCount === 1) return [{ affectedRows: 1 }, []];
      if (callCount === 2) return [[{ id: 31, user_id: 17, title: 'Test', content: '', category: 'Work', is_favorite: 0, is_deleted: 1, deleted_at: '2026-12-13' }], []];
      if (sql.includes('is_deleted = 0')) return [{ affectedRows: 1 }, []];
      return [[{ id: 31, user_id: 17, title: 'Test', content: '', category: 'Work', is_favorite: 0, is_deleted: 0, deleted_at: null }], []];
    };

    const trashed = await request(app)
      .patch('/api/notes/31/trash')
      .set('Authorization', `Bearer ${token}`);
    const restored = await request(app)
      .patch('/api/notes/31/restore')
      .set('Authorization', `Bearer ${token}`);

    expect(trashed.status).to.equal(200);
    expect(trashed.body.note.isDeleted).to.equal(true);
    expect(restored.status).to.equal(200);
    expect(restored.body.note.isDeleted).to.equal(false);
  });

  it('empties trash for only the authenticated user', async () => {
    let values;
    db.execute = async (sql, params) => {
      values = params;
      return [{ affectedRows: 2 }, []];
    };

    const response = await request(app)
      .delete('/api/notes/trash')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(200);
    expect(values).to.deep.equal([17]);
  });

  it('deletes a note scoped to the authenticated user', async () => {
    let values;
    db.execute = async (sql, params) => {
      values = params;
      return [{ affectedRows: 1 }, []];
    };

    const response = await request(app)
      .delete('/api/notes/31')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(200);
    expect(values).to.deep.equal(['31', 17]);
  });

  it('returns not found when deleting a note not owned by the user', async () => {
    db.execute = async () => [{ affectedRows: 0 }, []];

    const response = await request(app)
      .delete('/api/notes/31')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(404);
  });

  it('returns an internal error when deleting a note fails', async () => {
    db.execute = async () => {
      throw new Error('Database unavailable');
    };

    const response = await request(app)
      .delete('/api/notes/31')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal('Internal server error');
  });
});

describe('Error handling middleware', () => {
  it('returns a custom status and message for client errors', async () => {
    const testApp = express();
    testApp.get('/not-found', (req, res, next) => {
      const error = new Error('Record not found');
      error.statusCode = 404;
      next(error);
    });
    testApp.use(errorHandler);

    const response = await request(testApp).get('/not-found');

    expect(response.status).to.equal(404);
    expect(response.body.message).to.equal('Record not found');
  });
});