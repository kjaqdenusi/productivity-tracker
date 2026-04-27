const db = require('../config/db');

// TODO (Weeks 9-10): Add more complex queries for habit analytics.

const Habit = {
  // Create a new habit
  async create(userId, title, description) {
    const [result] = await db.execute(
      'INSERT INTO habits (user_id, title, description) VALUES (?, ?, ?)',
      [userId, title, description]
    );
    return result.insertId;
  },

  // Find all habits for a given user
  async findAllByUserId(userId) {
    const [rows] = await db.execute(
      'SELECT * FROM habits WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  // Find a single habit by its ID
  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM habits WHERE id = ?', [id]);
    return rows[0];
  },

  // Update a habit
  async update(id, title, description) {
    const [result] = await db.execute(
      'UPDATE habits SET title = ?, description = ? WHERE id = ?',
      [title, description, id]
    );
    return result.affectedRows;
  },

  // Delete a habit
  async delete(id) {
    const [result] = await db.execute('DELETE FROM habits WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = Habit;
