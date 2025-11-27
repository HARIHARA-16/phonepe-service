import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// @route   GET /api/user/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Format response
    const userProfile = {
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      balance: user.balance,
      upiId: user.upiId,
      createdAt: user.createdAt
    };

    res.json({
      success: true,
      user: userProfile
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   PUT /api/user/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Update user
    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();

    const userProfile = {
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      balance: user.balance,
      upiId: user.upiId
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: userProfile
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   POST /api/user/add-money
// @desc    Add money to wallet
// @access  Private
router.post('/add-money', authMiddleware, async (req, res) => {
  try {
    const { amount, source } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid amount' 
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { balance: parseFloat(amount) } },
      { new: true, select: '-password' }
    );

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Create credit transaction for adding money
    await Transaction.create({
      userId: user._id,
      type: 'credit',
      amount: parseFloat(amount),
      sender: source || 'Bank Account',
      description: 'Money added to wallet',
      status: 'success',
      category: 'Other'
    });

    const userProfile = {
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      balance: user.balance,
      upiId: user.upiId
    };

    res.json({
      success: true,
      message: 'Money added successfully',
      user: userProfile
    });
  } catch (error) {
    console.error('Add money error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   GET /api/user/balance
// @desc    Get user balance
// @access  Private
router.get('/balance', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('balance');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    res.json({
      success: true,
      balance: user.balance
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

export default router;
