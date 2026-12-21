const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Generate JWT Token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      });
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedDistrict: user.assignedDistrict
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

/**
 * POST /api/auth/demo-login
 * Issue a JWT for the read-only demo account (no password exposed to client)
 */
exports.demoLogin = async (req, res) => {
  try {
    const demoEmail = (process.env.DEMO_EMAIL || 'demo@smartcrms.in').trim().toLowerCase();

    // Require role: 'demo' so this endpoint can never issue a token for an admin/inspector
    const user = await User.findOne({ email: demoEmail, role: 'demo' });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Demo account is not configured yet. Please run createDemoUser.js on the server.'
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Demo login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedDistrict: user.assignedDistrict
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

/**
 * GET /api/auth/me
 * Get current logged-in user details
 */
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedDistrict: user.assignedDistrict
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

/**
 * GET /api/auth/users
 * Get all users (admin only) - used for assigning inspectors
 */
exports.getUsers = async (req, res) => {
  try {
    // Avoid exposing real officer emails to public demo visitors
    const projection = req.user.role === 'demo' ? 'name role' : 'name email role';
    const users = await User.find().select(projection);
    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
