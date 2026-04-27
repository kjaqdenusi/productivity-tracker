const db = require('../config/db');

// TODO (Weeks 7-8): Add queries for streak analysis.

const HabitLog = {
  // Log a habit completion for a specific date
  async create(habitId, completionDate) {
    const [result] = await db.execute(
      'INSERT INTO habit_logs (habit_id, completion_date) VALUES (?, ?)',
      [habitId, completionDate]
    );
    return result.insertId;
  },

  // Get all logs for every habit belonging to a user
  async findAllByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT hl.id, hl.habit_id, hl.completion_date
       FROM habit_logs hl
       JOIN habits h ON hl.habit_id = h.id
       WHERE h.user_id = ?
       ORDER BY hl.completion_date DESC`,
      [userId]
    );
    return rows;
  },

  // Check if a log exists for a habit on a specific date
  async findByHabitAndDate(habitId, completionDate) {
    const [rows] = await db.execute(
      'SELECT * FROM habit_logs WHERE habit_id = ? AND completion_date = ?',
      [habitId, completionDate]
    );
    return rows[0];
  },
};

module.exports = HabitLog;
