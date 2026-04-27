const db = require('../config/db');

// User model - basic operations for authentication
// TDO (Week 5+): Add profile update methods
// TDO (Week 7+): Add user preferences/settings

const User = {
  // Create a new user
  async create(username, email, password) {
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password]
    );
    return result.insertId;
  },

  // Find user by email
  async findByEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  },

  // Find user by ID
  async findById(id) {
    const [rows] = await db.execute(
      'SELECT id, username, email, onboarding_complete, goals, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  // Save onboarding data and mark complete
  async saveOnboarding(id, goals) {
    await db.execute(
      'UPDATE users SET goals = ?, onboarding_complete = TRUE WHERE id = ?',
      [JSON.stringify(goals), id]
    );
  }
};

module.exports = User;
