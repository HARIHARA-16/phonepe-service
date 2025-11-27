import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, phoneNumber, pin } = req.body;

    // Validation
    if (!name || !email || !phoneNumber || !pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields' 
      });
    }

    if (pin.length !== 4) {
      return res.status(400).json({ 
        success: false, 
        error: 'PIN must be 4 digits' 
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ phoneNumber }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        error: 'User already exists with this phone number or email' 
      });
    }

    // Hash password (using pin as password for simplicity)
    const hashedPassword = await bcrypt.hash(pin, 10);

    // Create new user
    const newUser = await User.create({
      name,
      email,
      phoneNumber,
      password: hashedPassword,
      balance: 1000,
      upiId: `${name.toLowerCase().replace(/\s+/g, '')}@phonepe`,
      pin: pin
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove sensitive data before sending
    const userResponse = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phoneNumber: newUser.phoneNumber,
      balance: newUser.balance,
      upiId: newUser.upiId
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during registration' 
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, pin } = req.body;

    // Validation
    if (!phoneNumber || !pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide phone number and PIN' 
      });
    }

    // Find user
    const user = await User.findOne({ phoneNumber });

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(pin, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove sensitive data
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      balance: user.balance,
      upiId: user.upiId
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during login' 
    });
  }
});

// @route   POST /api/auth/verify-pin
// @desc    Verify user PIN for transactions
// @access  Private
router.post('/verify-pin', authMiddleware, async (req, res) => {
  try {
    const { pin } = req.body;

    if (!pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'PIN is required' 
      });
    }

    // Get user from JWT token
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Verify PIN
    const isPinValid = await bcrypt.compare(pin, user.password);

    if (!isPinValid) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid PIN' 
      });
    }

    res.json({
      success: true,
      message: 'PIN verified successfully'
    });
  } catch (error) {
    console.error('Verify PIN error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

export default router;
