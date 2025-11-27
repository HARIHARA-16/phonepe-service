// In-memory database (simulates a real database)
// In production, use MongoDB, PostgreSQL, etc.

export const users = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phoneNumber: '+91 9876543210',
    password: '$2b$10$Zx8X8X8X8X8X8X8X8X8X8O', // hashed "1234" (will be replaced with bcrypt)
    balance: 5000,
    upiId: 'johndoe@phonepe',
    pin: '1234', // In production, this should be hashed
    createdAt: new Date().toISOString()
  }
];

export const transactions = [
  {
    id: '1',
    userId: '1',
    type: 'debit',
    amount: 500,
    recipient: 'Zomato',
    description: 'Food delivery',
    date: '2025-11-24T10:30:00Z',
    status: 'success',
    category: 'Food & Dining',
  },
  {
    id: '2',
    userId: '1',
    type: 'credit',
    amount: 1000,
    sender: 'Jane Smith',
    description: 'Payment received',
    date: '2025-11-23T15:20:00Z',
    status: 'success',
    category: 'Transfer',
  },
  {
    id: '3',
    userId: '1',
    type: 'debit',
    amount: 250,
    recipient: 'Uber',
    description: 'Ride payment',
    date: '2025-11-23T09:15:00Z',
    status: 'success',
    category: 'Travel',
  }
];

export const contacts = [
  {
    id: '1',
    userId: '1',
    name: 'Jane Smith',
    phoneNumber: '+91 9876543211',
    upiId: 'janesmith@phonepe',
  },
  {
    id: '2',
    userId: '1',
    name: 'Mike Johnson',
    phoneNumber: '+91 9876543212',
    upiId: 'mikej@phonepe',
  }
];
