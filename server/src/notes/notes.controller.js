import db from '../config/db.js';

export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const [result] = await db.execute(
      'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
      [userId, title, content || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Note created successfully',
      noteId: result.insertId
    });

  } catch (error) {
    console.error('Create note error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
export const getNotes = async (req, res) => {
  try {
    const userId = req.user.id;

    const [notes] = await db.execute(
      'SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });

  } catch (error) {
    console.error('Get notes error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
export const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const { id } = req.params;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const [result] = await db.execute(
      'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
      [title, content || null, id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Note updated successfully'
    });

  } catch (error) {
    console.error('Update note error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [result] = await db.execute(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });

  } catch (error) {
    console.error('Delete note error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};