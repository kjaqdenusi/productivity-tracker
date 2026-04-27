const Task = require('../models/Task');

// Barebones CRUD controller for Tasks

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Basic validation
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const taskId = await Task.create(req.userId, title, description || null);
    // Fetch the full task row so the client can update its UI immediately
    const createdTask = await Task.findById(taskId);

    res.status(201).json(createdTask);
  } catch (error) {
    console.error('Create Task Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all tasks for a user
// @route   GET /api/tasks
// @access  Private
exports.getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.findAllByUserId(req.userId);
    res.json(tasks);
  } catch (error) {
    console.error('Get All Tasks Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    // Basic validation
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    // Check if task exists and belongs to the user
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user_id !== req.userId) {
      return res.status(403).json({ message: 'User not authorized to update this task' });
    }

    await Task.update(id, title, description || null);

    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    console.error('Update Task Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if task exists and belongs to the user
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user_id !== req.userId) {
      return res.status(403).json({ message: 'User not authorized to delete this task' });
    }

    await Task.delete(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete Task Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// TODO (Weeks 7-8): Add controller for getting single task
// TODO (Weeks 9-10): Add controllers for task analytics
