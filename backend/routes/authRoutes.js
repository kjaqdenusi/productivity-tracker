const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/me', verifyToken, authController.getMe);
router.post('/onboarding', verifyToken, authController.saveOnboarding);

// TDO (Week 5+): POST /logout
// TDO (Week 5+): POST /forgot-password
// TDO (Week 6+): POST /reset-password

module.exports = router;
