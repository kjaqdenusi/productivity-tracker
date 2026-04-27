const express = require('express');
const router = express.Router();
const {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { verifyToken } = require('../middleware/authMiddleware');

// All routes in this file are protected and require a valid token
router.use(verifyToken);

// Barebones CRUD routes for tasks
// TDO (Weeks 7-8): Add route for getting a single task by ID

router.route('/')
  .post(createTask)
  .get(getAllTasks);

router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
