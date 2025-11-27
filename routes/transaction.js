import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// @route   GET /api/transactions
// @desc    Get all transactions for logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    // Get user's transactions sorted by date (newest first)
    const userTransactions = await Transaction.find({ userId: req.userId })
      .sort({ date: -1 });

    // Map _id to id for frontend compatibility
    const normalizedTransactions = userTransactions.map(t => ({
      id: t._id.toString(),
      type: t.type,
      amount: t.amount,
      recipient: t.recipient,
      sender: t.sender,
      description: t.description,
      date: t.date,
      status: t.status,
      category: t.category
    }));

    res.json({
      success: true,
      transactions: normalizedTransactions,
      count: normalizedTransactions.length
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   GET /api/transactions/:id
// @desc    Get transaction by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ 
        success: false, 
        error: 'Transaction not found' 
      });
    }

    // Normalize response with id instead of _id
    const normalizedTransaction = {
      id: transaction._id.toString(),
      type: transaction.type,
      amount: transaction.amount,
      recipient: transaction.recipient,
      sender: transaction.sender,
      description: transaction.description,
      date: transaction.date,
      status: transaction.status,
      category: transaction.category
    };

    res.json({
      success: true,
      transaction: normalizedTransaction
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   GET /api/transactions/filter/:type
// @desc    Get transactions by type (credit/debit)
// @access  Private
router.get('/filter/:type', authMiddleware, async (req, res) => {
  try {
    const { type } = req.params;

    if (type !== 'credit' && type !== 'debit') {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid transaction type' 
      });
    }

    const filteredTransactions = await Transaction.find({
      userId: req.userId,
      type: type
    }).sort({ date: -1 });

    // Map _id to id for frontend compatibility
    const normalizedTransactions = filteredTransactions.map(t => ({
      id: t._id.toString(),
      type: t.type,
      amount: t.amount,
      recipient: t.recipient,
      sender: t.sender,
      description: t.description,
      date: t.date,
      status: t.status,
      category: t.category
    }));

    res.json({
      success: true,
      transactions: normalizedTransactions,
      count: normalizedTransactions.length
    });
  } catch (error) {
    console.error('Filter transactions error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

export default router;
