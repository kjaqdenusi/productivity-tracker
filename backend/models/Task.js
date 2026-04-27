const db = require('../config/db');

// TDO (Weeks 7-8): Add more complex queries, e.g., for filtering by status or date.

const Task = {
  // Create a new task
  async create(userId, title, description) {
    const [result] = await db.execute(
      'INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)',
      [userId, title, description]
    );
    return result.insertId;
  },

  // Find all tasks for a given user
  async findAllByUserId(userId) {
    const [rows] = await db.execute(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  // Find a single task by its ID
  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [id]);
    return rows[0];
  },

  // Update a task
  async update(id, title, description) {
    const [result] = await db.execute(
      'UPDATE tasks SET title = ?, description = ? WHERE id = ?',
      [title, description, id]
    );
    return result.affectedRows;
  },

  // Delete a task
  async delete(id) {
    const [result] = await db.execute('DELETE FROM tasks WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = Task;
