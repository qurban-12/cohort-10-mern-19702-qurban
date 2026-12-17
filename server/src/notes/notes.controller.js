import db from '../config/db.js';
import logger from '../utils/logger.js';

function toNote(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    content: row.content || '',
    category: row.category || 'Work',
    isFavorite: Boolean(row.is_favorite),
    isDeleted: Boolean(row.is_deleted),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

export const createNote = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const content = req.body.content || null;
    const category = req.body.category || 'Work';
    const isFavorite = req.body.isFavorite ? 1 : 0;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const [result] = await db.execute(
      'INSERT INTO notes (user_id, title, content, category, is_favorite) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, content, category, isFavorite]
    );

    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [result.insertId, req.user.id]);
    logger.info({ userId: req.user.id, noteId: result.insertId }, 'Note created');

    return res.status(201).json({
      success: true,
      message: 'Note created successfully',
      note: rows[0] ? toNote(rows[0]) : null,
      noteId: result.insertId,
    });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Create note failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getNotes = async (req, res) => {
  try {
    const conditions = ['user_id = ?'];
    const values = [req.user.id];

    if (req.query.category && req.query.category !== 'All') {
      conditions.push('category = ?');
      values.push(req.query.category);
    }

    if (req.query.search) {
      conditions.push('(title LIKE ? OR content LIKE ?)');
      const search = `%${req.query.search}%`;
      values.push(search, search);
    }

    const [rows] = await db.execute(
      `SELECT * FROM notes WHERE ${conditions.join(' AND ')} ORDER BY updated_at DESC`,
      values
    );

    const notes = rows.map(toNote);
    return res.status(200).json({ success: true, count: notes.length, notes });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Get notes failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateNote = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const content = req.body.content ?? null;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const assignments = ['title = ?', 'content = ?'];
    const values = [title, content];

    if (req.body.category !== undefined) {
      assignments.push('category = ?');
      values.push(req.body.category);
    }

    if (req.body.isFavorite !== undefined) {
      assignments.push('is_favorite = ?');
      values.push(req.body.isFavorite ? 1 : 0);
    }

    values.push(req.params.id, req.user.id);

    const [result] = await db.execute(
      `UPDATE notes SET ${assignments.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    logger.info({ userId: req.user.id, noteId: req.params.id }, 'Note updated');

    return res.status(200).json({ success: true, message: 'Note updated successfully', note: rows[0] ? toNote(rows[0]) : null });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Update note failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const toggleFavorite = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT is_favorite FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Note not found' });

    const nextFavorite = rows[0].is_favorite ? 0 : 1;
    await db.execute('UPDATE notes SET is_favorite = ? WHERE id = ? AND user_id = ?', [nextFavorite, req.params.id, req.user.id]);

    const [updatedRows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return res.status(200).json({ success: true, note: toNote(updatedRows[0]) });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Toggle favorite failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const softDeleteNote = async (req, res) => {
  try {
    const [result] = await db.execute(
      'UPDATE notes SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Note not found' });

    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    logger.info({ userId: req.user.id, noteId: req.params.id }, 'Note moved to trash');
    return res.status(200).json({ success: true, note: toNote(rows[0]) });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Soft delete note failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const restoreNote = async (req, res) => {
  try {
    const [result] = await db.execute(
      'UPDATE notes SET is_deleted = 0, deleted_at = NULL WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Note not found' });

    const [rows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    logger.info({ userId: req.user.id, noteId: req.params.id }, 'Note restored');
    return res.status(200).json({ success: true, note: toNote(rows[0]) });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Restore note failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Note not found' });

    logger.info({ userId: req.user.id, noteId: req.params.id }, 'Note permanently deleted');
    return res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Delete note failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const emptyTrash = async (req, res) => {
  try {
    await db.execute('DELETE FROM notes WHERE user_id = ? AND is_deleted = 1', [req.user.id]);
    logger.info({ userId: req.user.id }, 'Trash emptied');
    return res.status(200).json({ success: true, message: 'Trash emptied' });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Empty trash failed');
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};