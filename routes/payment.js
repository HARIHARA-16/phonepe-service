import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import bcrypt from 'bcrypt';

const router = express.Router();

// @route   POST /api/payment/send-money
// @desc    Send money to another user
// @access  Private
router.post('/send-money', authMiddleware, async (req, res) => {
  try {
    const { amount, recipient, description, pin } = req.body;

    // Validation
    if (!amount || !recipient || !pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields' 
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid amount' 
      });
    }

    // Find sender
    const sender = await User.findById(req.userId);
    if (!sender) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Verify PIN
    const isPinValid = await bcrypt.compare(pin, sender.password);
    if (!isPinValid) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid PIN' 
      });
    }

    // Check balance
    if (sender.balance < amount) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient balance' 
      });
    }

    // Find recipient by phone number or UPI ID
    const recipientUser = await User.findOne({
      $or: [
        { phoneNumber: recipient },
        { upiId: recipient }
      ]
    });

    if (!recipientUser) {
      return res.status(404).json({ 
        success: false, 
        error: 'Recipient not found' 
      });
    }

    // Check if sending to self
    if (sender._id.toString() === recipientUser._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot send money to yourself' 
      });
    }

    // Deduct amount from sender
    sender.balance -= parseFloat(amount);
    await sender.save();

    // Credit amount to recipient
    recipientUser.balance += parseFloat(amount);
    await recipientUser.save();

    // Create debit transaction for sender
    const senderTransaction = await Transaction.create({
      userId: sender._id,
      type: 'debit',
      amount: parseFloat(amount),
      recipient: recipientUser.name || recipient,
      description: description || 'Payment sent',
      status: 'success',
      category: 'Transfer'
    });

    // Create credit transaction for recipient
    await Transaction.create({
      userId: recipientUser._id,
      type: 'credit',
      amount: parseFloat(amount),
      sender: sender.name,
      description: description || 'Payment received',
      status: 'success',
      category: 'Transfer'
    });

    res.json({
      success: true,
      message: 'Money sent successfully',
      transaction: {
        id: senderTransaction._id,
        type: senderTransaction.type,
        amount: senderTransaction.amount,
        recipient: senderTransaction.recipient,
        description: senderTransaction.description,
        date: senderTransaction.date,
        status: senderTransaction.status,
        category: senderTransaction.category
      },
      newBalance: sender.balance
    });
  } catch (error) {
    console.error('Send money error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   POST /api/payment/request-money
// @desc    Request money from another user
// @access  Private
router.post('/request-money', authMiddleware, async (req, res) => {
  try {
    const { amount, requester, description } = req.body;

    if (!amount || !requester) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields' 
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid amount' 
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Create payment request transaction
    const request = await Transaction.create({
      userId: user._id,
      type: 'request',
      amount: parseFloat(amount),
      sender: requester,
      description: description || 'Payment request',
      status: 'pending',
      category: 'Request'
    });

    res.json({
      success: true,
      message: 'Payment request sent successfully',
      request: {
        id: request._id,
        type: request.type,
        amount: request.amount,
        sender: request.sender,
        description: request.description,
        date: request.date,
        status: request.status
      }
    });
  } catch (error) {
    console.error('Request money error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   POST /api/payment/recharge
// @desc    Mobile recharge
// @access  Private
router.post('/recharge', authMiddleware, async (req, res) => {
  try {
    const { phoneNumber, amount, operator, pin } = req.body;

    if (!phoneNumber || !amount || !operator || !pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields' 
      });
    }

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

    // Check balance
    if (user.balance < amount) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient balance' 
      });
    }

    // Deduct amount
    user.balance -= parseFloat(amount);
    await user.save();

    // Create transaction
    const transaction = await Transaction.create({
      userId: user._id,
      type: 'debit',
      amount: parseFloat(amount),
      recipient: operator,
      description: `Mobile recharge - ${phoneNumber}`,
      status: 'success',
      category: 'Recharge'
    });

    res.json({
      success: true,
      message: 'Recharge successful',
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        recipient: transaction.recipient,
        description: transaction.description,
        date: transaction.date,
        status: transaction.status,
        category: transaction.category
      },
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Recharge error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   POST /api/payment/pay-bill
// @desc    Pay utility bill
// @access  Private
router.post('/pay-bill', authMiddleware, async (req, res) => {
  try {
    const { billType, provider, accountNumber, amount, pin } = req.body;

    if (!billType || !provider || !accountNumber || !amount || !pin) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields' 
      });
    }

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

    // Check balance
    if (user.balance < amount) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient balance' 
      });
    }

    // Deduct amount
    user.balance -= parseFloat(amount);
    await user.save();

    // Create transaction
    const transaction = await Transaction.create({
      userId: user._id,
      type: 'debit',
      amount: parseFloat(amount),
      recipient: provider,
      description: `${billType} bill payment - ${accountNumber}`,
      status: 'success',
      category: 'Bill Payment'
    });

    res.json({
      success: true,
      message: 'Bill paid successfully',
      transaction: {
        id: transaction._id,
        type: transaction.type,
        amount: transaction.amount,
        recipient: transaction.recipient,
        description: transaction.description,
        date: transaction.date,
        status: transaction.status,
        category: transaction.category
      },
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Pay bill error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

export default router;
