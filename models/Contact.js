import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  upiId: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for faster queries
contactSchema.index({ userId: 1 });
contactSchema.index({ phoneNumber: 1 });

// Compound index to prevent duplicate contacts for same user
contactSchema.index({ userId: 1, phoneNumber: 1 }, { unique: true });

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;
