import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Contact from '../models/Contact.js';

const router = express.Router();

// @route   GET /api/contacts
// @desc    Get all contacts for logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userContacts = await Contact.find({ userId: req.userId });

    res.json({
      success: true,
      contacts: userContacts,
      count: userContacts.length
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   POST /api/contacts
// @desc    Add new contact
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, phoneNumber, upiId } = req.body;

    if (!name || !phoneNumber) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide name and phone number' 
      });
    }

    // Check if contact already exists
    const existingContact = await Contact.findOne({
      userId: req.userId,
      phoneNumber
    });

    if (existingContact) {
      return res.status(400).json({ 
        success: false, 
        error: 'Contact already exists' 
      });
    }

    const newContact = await Contact.create({
      userId: req.userId,
      name,
      phoneNumber,
      upiId: upiId || null
    });

    res.status(201).json({
      success: true,
      message: 'Contact added successfully',
      contact: newContact
    });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// @route   DELETE /api/contacts/:id
// @desc    Delete contact
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deletedContact = await Contact.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!deletedContact) {
      return res.status(404).json({ 
        success: false, 
        error: 'Contact not found' 
      });
    }

    res.json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

export default router;
