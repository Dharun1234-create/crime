const express = require('express');
const router = express.Router();
const { login, demoLogin, getMe, getUsers } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/login', login);
router.post('/demo-login', demoLogin);

// Protected routes
router.get('/me', protect, getMe);
router.get('/users', protect, getUsers);

module.exports = router;
