const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');

// Barebones controller for Habits and logging completions

// @desc    Create a new habit
// @route   POST /api/habits
// @access  Private
exports.createHabit = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Basic validation
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const habitId = await Habit.create(req.userId, title, description || null);

    res.status(201).json({
      message: 'Habit created successfully',
      habitId,
    });
  } catch (error) {
    console.error('Create Habit Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all habits for a user
// @route   GET /api/habits
// @access  Private
exports.getAllHabits = async (req, res) => {
  try {
    const habits = await Habit.findAllByUserId(req.userId);
    res.json(habits);
  } catch (error) {
    console.error('Get All Habits Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a habit
// @route   PUT /api/habits/:id
// @access  Private
exports.updateHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const habit = await Habit.findById(id);

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    if (habit.user_id !== req.userId) {
      return res.status(403).json({ message: 'User not authorized to update this habit' });
    }

    await Habit.update(id, title, description || null);

    res.json({ message: 'Habit updated successfully' });
  } catch (error) {
    console.error('Update Habit Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a habit
// @route   DELETE /api/habits/:id
// @access  Private
exports.deleteHabit = async (req, res) => {
  try {
    const { id } = req.params;

    const habit = await Habit.findById(id);

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    if (habit.user_id !== req.userId) {
      return res.status(403).json({ message: 'User not authorized to delete this habit' });
    }

    await Habit.delete(id);

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    console.error('Delete Habit Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all habit logs for the logged-in user
// @route   GET /api/habits/logs
// @access  Private
exports.getAllHabitLogs = async (req, res) => {
  try {
    const logs = await HabitLog.findAllByUserId(req.userId);
    res.json(logs);
  } catch (error) {
    console.error('Get All Habit Logs Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Log a habit completion for a specific date
// @route   POST /api/habits/:id/log
// @access  Private
exports.logHabitCompletion = async (req, res) => {
  try {
    const { id } = req.params;
    const { completionDate } = req.body; // Expecting YYYY-MM-DD

    if (!completionDate) {
      return res.status(400).json({ message: 'Completion date is required' });
    }

    const habit = await Habit.findById(id);

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    if (habit.user_id !== req.userId) {
      return res.status(403).json({ message: 'User not authorized to log this habit' });
    }

    // TODO (Weeks 7-8): Add validation to prevent logging future dates

    // Check if already logged for that day to prevent duplicates
    const existingLog = await HabitLog.findByHabitAndDate(id, completionDate);
    if (existingLog) {
      return res.status(409).json({ message: 'Habit already logged for this date' });
    }

    const logId = await HabitLog.create(id, completionDate);

    res.status(201).json({ message: 'Habit completion logged successfully', logId });

  } catch (error) {
    console.error('Log Habit Completion Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// TODO (Weeks 7-8): Add controller for getting habit logs and calculating streaks
