# PhonePe Clone - Backend API

RESTful API backend with MongoDB, JWT authentication, and comprehensive payment processing features.

## 🚀 Features

- ✅ JWT-based authentication
- ✅ bcrypt password/PIN hashing
- ✅ MongoDB with Mongoose ODM
- ✅ Dual transaction recording (sender + receiver)
- ✅ User identified via JWT only (no body data)
- ✅ Real-time balance updates
- ✅ Complete CRUD operations
- ✅ CORS enabled

## 🛠️ Tech Stack

- **Node.js** 20.11.1
- **Express.js** 4.18.2
- **MongoDB** with Mongoose 9.0.0
- **JWT** (jsonwebtoken) 9.0.2
- **bcrypt** 5.1.1
- **CORS** enabled

## 📁 Project Structure

```
phonepe-backend/
├── server.js              # Entry point
├── .env                   # Environment variables
├── models/               # MongoDB schemas
│   ├── User.js           # User model
│   ├── Transaction.js    # Transaction model
│   └── Contact.js        # Contact model
├── routes/               # API route handlers
│   ├── auth.js          # Authentication (login, register, verify-pin)
│   ├── user.js          # User management (profile, balance, add-money)
│   ├── payment.js       # Payments (send-money, recharge, pay-bill)
│   ├── transaction.js   # Transaction history
│   └── contact.js       # Contact management
├── middleware/
│   └── auth.js          # JWT verification middleware
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 20.11.1+
- MongoDB 7.0+

### Installation

```bash
cd phonepe-backend
npm install
```

### Environment Variables

Create `.env` file:

```env
JWT_SECRET=your_secret_key_minimum_32_characters
MONGODB_URI=mongodb://localhost:27017/phonepe-clone
PORT=5000
```

### Start Server

```bash
# Development
node server.js

# With nodemon (auto-reload)
npm install -g nodemon
nodemon server.js
```

Server runs on: **http://localhost:5000**

## 📡 API Endpoints

### Base URL
```
http://localhost:5000/api
```

### Authentication Routes

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+91 9876543210",
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGci...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phoneNumber": "+91 9876543210",
    "balance": 0,
    "upiId": "john@phonepe"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "phoneNumber": "+91 9876543210",
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGci...",
  "user": { ... }
}
```

#### Verify PIN (Protected)
```http
POST /api/auth/verify-pin
Authorization: Bearer <token>
Content-Type: application/json

{
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "PIN verified successfully"
}
```

### User Routes (Protected)

#### Get Profile
```http
GET /api/user/profile
Authorization: Bearer <token>

Response:
{
  "success": true,
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "phoneNumber": "+91 9876543210",
    "balance": 5000,
    "upiId": "john@phonepe"
  }
}
```

#### Update Profile
```http
PUT /api/user/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "newemail@example.com"
}
```

#### Add Money
```http
POST /api/user/add-money
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1000
}

Response:
{
  "success": true,
  "message": "Money added successfully",
  "user": { ... },
  "transaction": { ... }
}
```

#### Get Balance
```http
GET /api/user/balance
Authorization: Bearer <token>

Response:
{
  "success": true,
  "balance": 5000
}
```

### Payment Routes (Protected)

#### Send Money
```http
POST /api/payment/send-money
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 500,
  "recipient": "+91 9876543211",
  "description": "Payment for lunch",
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "Money sent successfully",
  "transaction": {
    "id": "...",
    "type": "debit",
    "amount": 500,
    "recipient": "Jane Doe",
    "description": "Payment for lunch",
    "date": "2025-11-26T...",
    "status": "success"
  }
}
```

**Business Logic:**
1. Verify sender's PIN
2. Check sufficient balance
3. Find recipient by phone/UPI
4. Prevent self-transfer
5. Debit sender's balance
6. Credit recipient's balance
7. Create two transactions (debit for sender, credit for recipient)

#### Mobile Recharge
```http
POST /api/payment/recharge
Authorization: Bearer <token>
Content-Type: application/json

{
  "phoneNumber": "+91 9876543210",
  "operator": "Airtel",
  "amount": 299,
  "pin": "1234"
}
```

#### Pay Bill
```http
POST /api/payment/pay-bill
Authorization: Bearer <token>
Content-Type: application/json

{
  "billType": "electricity",
  "provider": "BSES",
  "accountNumber": "1234567890",
  "amount": 1500,
  "pin": "1234"
}
```

### Transaction Routes (Protected)

#### Get All Transactions
```http
GET /api/transactions
Authorization: Bearer <token>

Response:
{
  "success": true,
  "transactions": [
    {
      "id": "...",
      "type": "credit",
      "amount": 500,
      "sender": "John Doe",
      "description": "Received payment",
      "date": "2025-11-26T...",
      "status": "success",
      "category": "Send Money"
    },
    ...
  ],
  "count": 25
}
```

#### Get Transaction by ID
```http
GET /api/transactions/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "transaction": { ... }
}
```

#### Filter Transactions
```http
GET /api/transactions/filter/:type
Authorization: Bearer <token>

# :type can be 'credit' or 'debit'

Response:
{
  "success": true,
  "transactions": [ ... ],
  "count": 10
}
```

### Contact Routes (Protected)

#### Get All Contacts
```http
GET /api/contacts
Authorization: Bearer <token>
```

#### Add Contact
```http
POST /api/contacts
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "phoneNumber": "+91 9876543211",
  "upiId": "jane@phonepe"
}
```

#### Delete Contact
```http
DELETE /api/contacts/:id
Authorization: Bearer <token>
```

## 🗄️ Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  phoneNumber: String (required, unique),
  password: String (required, bcrypt hashed),
  balance: Number (default: 0),
  upiId: String (auto-generated, unique),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `phoneNumber` (unique)
- `email` (unique)
- `upiId` (unique)

### Transactions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  type: String (enum: ['credit', 'debit', 'request']),
  amount: Number (required),
  recipient: String,
  sender: String,
  description: String (required),
  date: Date (default: now),
  status: String (enum: ['success', 'pending', 'failed'], default: 'success'),
  category: String (enum: ['Send Money', 'Recharge', 'Bill Payment', 'Add Money', 'Request'])
}
```

**Indexes:**
- `userId` (for fast user queries)
- `date` (descending)

**Note:** Backend returns `id` instead of `_id` for frontend compatibility

### Contacts Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  name: String (required),
  phoneNumber: String (required),
  upiId: String,
  createdAt: Date
}
```

**Indexes:**
- `userId`

## 🔒 Security

### JWT Authentication

**Token Generation:**
```javascript
const token = jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
```

**Token Verification (Middleware):**
```javascript
export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = decoded.userId;  // Available in all protected routes
  req.user = decoded;           // Full JWT payload
  next();
};
```

### Password Security
- bcrypt with 10 salt rounds
- PINs hashed before storage
- Comparison: `bcrypt.compare(pin, hashedPassword)`

### Best Practices
- User identified by JWT only (not request body)
- Sensitive data excluded from responses
- Input validation on all routes
- Error messages don't leak info

## 🎯 Key Features

### 1. JWT-Only Authentication

**Old Approach (❌):**
```javascript
// User identifier in request body
const { userId, phoneNumber } = req.body;
const user = await User.findOne({ phoneNumber });
```

**New Approach (✅):**
```javascript
// User from verified JWT
router.post('/verify-pin', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId); // From JWT
  // ...
});
```

### 2. Dual Transaction Recording

```javascript
// When User A sends money to User B
// Create debit for sender
await Transaction.create({
  userId: senderId,
  type: 'debit',
  amount: 500,
  recipient: recipientName,
  description: 'Payment sent'
});

// Create credit for recipient
await Transaction.create({
  userId: recipientId,
  type: 'credit',
  amount: 500,
  sender: senderName,
  description: 'Payment received'
});
```

### 3. Transaction ID Normalization

```javascript
// MongoDB returns _id, normalize to id for frontend
const normalizedTransactions = userTransactions.map(t => ({
  id: t._id.toString(),
  type: t.type,
  amount: t.amount,
  // ... other fields
}));
```

## 🧪 Testing

### Using cURL

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+91 9876543210","pin":"1234"}'
```

**Protected Request:**
```bash
TOKEN="your_jwt_token_here"

curl -X GET http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer $TOKEN"
```

**Send Money:**
```bash
curl -X POST http://localhost:5000/api/payment/send-money \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500,
    "recipient": "+91 9876543211",
    "description": "Test payment",
    "pin": "1234"
  }'
```

### Using Postman

1. **Login** to get token
2. Add token to **Authorization** header:
   - Type: Bearer Token
   - Token: `<paste_token>`
3. Make requests to protected endpoints

## 🐛 Error Handling

### Common Responses

**Missing Token:**
```json
{
  "success": false,
  "error": "No token provided. Authorization denied."
}
```
Status: 401

**Invalid Token:**
```json
{
  "success": false,
  "error": "Invalid or expired token"
}
```
Status: 401

**Validation Error:**
```json
{
  "success": false,
  "error": "Please provide all required fields"
}
```
Status: 400

**Not Found:**
```json
{
  "success": false,
  "error": "User not found"
}
```
Status: 404

## 🔧 Configuration

### Environment Variables
```env
# Required
JWT_SECRET=your_secret_key_minimum_32_characters
MONGODB_URI=mongodb://localhost:27017/phonepe-clone

# Optional
PORT=5000
NODE_ENV=development
```

### CORS Configuration
```javascript
app.use(cors({
  origin: 'http://localhost:5174', // Frontend URL
  credentials: true
}));
```

## 📊 Database Connection

```javascript
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    console.log('📊 Database: phonepe-clone');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });
```

## 🚀 Deployment

### Production Checklist
- [ ] Set secure JWT_SECRET (32+ characters)
- [ ] Use MongoDB Atlas or hosted DB
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Update CORS origin to production frontend URL
- [ ] Add rate limiting
- [ ] Add request logging
- [ ] Set up monitoring

### Environment Variables (Production)
```env
JWT_SECRET=<strong_random_secret>
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/phonepe-clone
PORT=5000
NODE_ENV=production
```

## 📈 Performance

### Current Optimizations
- MongoDB indexes on frequently queried fields
- Connection pooling via Mongoose
- Minimal data transfer (exclude sensitive fields)
- Efficient queries with Mongoose

### Future Improvements
- Redis caching for frequently accessed data
- Rate limiting per user (via JWT userId)
- Request/Response compression
- Database query optimization
- Load balancing

## 🔄 API Response Format

All responses follow consistent format:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message here"
}
```

## 📝 Logging

Server logs all requests:
```
2025-11-26T15:05:44.098Z - GET /api/transactions
2025-11-26T15:05:56.390Z - POST /api/auth/verify-pin
2025-11-26T15:20:52.960Z - POST /api/payment/send-money
```

---

**For complete documentation, see main README in project root**

**Version:** 2.0.0  
**Last Updated:** November 26, 2025


## 📁 Project Structure

```
phonepe-backend/
├── server.js              # Main server file
├── .env                   # Environment variables
├── package.json           # Dependencies
├── routes/               # API route handlers
│   ├── auth.js           # Authentication routes
│   ├── user.js           # User profile routes
│   ├── payment.js        # Payment routes
│   ├── transaction.js    # Transaction routes
│   └── contact.js        # Contact routes
├── middleware/           # Custom middleware
│   └── auth.js          # JWT authentication
└── data/                # In-memory database
    └── db.js            # Mock data storage
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd phonepe-backend
npm install
```

### 2. Start Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will run on: **http://localhost:5000**

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+91 9876543210",
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "phoneNumber": "+91 9876543210",
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Verify PIN
```http
POST /api/auth/verify-pin
Content-Type: application/json

{
  "phoneNumber": "+91 9876543210",
  "pin": "1234"
}
```

---

### User Routes (`/api/user`)
**🔒 All routes require authentication token**

#### Get Profile
```http
GET /api/user/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/user/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

#### Add Money to Wallet
```http
POST /api/user/add-money
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1000
}
```

#### Get Balance
```http
GET /api/user/balance
Authorization: Bearer <token>
```

---

### Payment Routes (`/api/payment`)
**🔒 Requires authentication**

#### Send Money
```http
POST /api/payment/send-money
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 500,
  "recipient": "9876543211",
  "description": "Payment for food",
  "pin": "1234"
}
```

#### Request Money
```http
POST /api/payment/request-money
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 500,
  "requester": "9876543211",
  "description": "Dinner split"
}
```

#### Mobile Recharge
```http
POST /api/payment/recharge
Authorization: Bearer <token>
Content-Type: application/json

{
  "phoneNumber": "9876543210",
  "amount": 99,
  "operator": "Airtel",
  "pin": "1234"
}
```

#### Pay Bill
```http
POST /api/payment/pay-bill
Authorization: Bearer <token>
Content-Type: application/json

{
  "billType": "electricity",
  "provider": "BESCOM",
  "accountNumber": "123456",
  "amount": 1500,
  "pin": "1234"
}
```

---

### Transaction Routes (`/api/transactions`)
**🔒 Requires authentication**

#### Get All Transactions
```http
GET /api/transactions
Authorization: Bearer <token>
```

#### Get Transaction by ID
```http
GET /api/transactions/:id
Authorization: Bearer <token>
```

#### Filter Transactions by Type
```http
GET /api/transactions/filter/credit
GET /api/transactions/filter/debit
Authorization: Bearer <token>
```

---

### Contact Routes (`/api/contacts`)
**🔒 Requires authentication**

#### Get All Contacts
```http
GET /api/contacts
Authorization: Bearer <token>
```

#### Add Contact
```http
POST /api/contacts
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "phoneNumber": "+91 9876543211",
  "upiId": "janesmith@phonepe"
}
```

#### Delete Contact
```http
DELETE /api/contacts/:id
Authorization: Bearer <token>
```

---

## 🔐 Authentication

The API uses **JWT (JSON Web Tokens)** for authentication.

### How it works:
1. Login or Register → Receive JWT token
2. Include token in header for protected routes:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

### Token Expiry: 7 days

---

## 🗄️ Database

Currently uses **in-memory storage** (`data/db.js`).

**Default User:**
- Phone: `+91 9876543210`
- PIN: `1234`
- Balance: ₹5000

**Production Note:** Replace with real database (MongoDB, PostgreSQL, etc.)

---

## ⚙️ Environment Variables

Create `.env` file:
```env
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

---

## 🛠️ Technologies Used

- **Node.js** - Runtime
- **Express.js** - Web framework
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-origin requests
- **UUID** - Unique ID generation

---

## 🔄 Connect Frontend to Backend

Update frontend API calls to point to backend:

```typescript
// In your React app
const API_BASE_URL = 'http://localhost:5000/api';

// Example: Login
const response = await fetch(`${API_BASE_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ phoneNumber, pin })
});
```

---

## 📝 Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phoneNumber":"+91 9999999999","pin":"1234"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+91 9876543210","pin":"1234"}'

# Get Profile (replace TOKEN)
curl http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📊 Error Handling

All endpoints return consistent error format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

---

## 🚀 Next Steps

1. **Install dependencies**: `npm install`
2. **Start server**: `npm run dev`
3. **Test endpoints** using Postman or cURL
4. **Connect React frontend** to these APIs
5. **Replace mock database** with real DB in production
