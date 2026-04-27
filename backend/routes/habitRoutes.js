const express = require('express');
const router = express.Router();
const {
  createHabit,
  getAllHabits,
  updateHabit,
  deleteHabit,
  logHabitCompletion,
  getAllHabitLogs,
} = require('../controllers/habitController');
const { verifyToken } = require('../middleware/authMiddleware');

// All routes in this file are protected
router.use(verifyToken);

// CRUD routes for habits
router.route('/')
  .post(createHabit)
  .get(getAllHabits);

// Must be defined before /:id so "logs" is not treated as an id param
router.get('/logs', getAllHabitLogs);

router.route('/:id')
  .put(updateHabit)
  .delete(deleteHabit);

// Route for logging a habit completion
router.post('/:id/log', logHabitCompletion);

// TDO (Weeks 7-8): Add routes for getting habit analytics and streaks

module.exports = router;
