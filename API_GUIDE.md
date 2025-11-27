# PhonePe Backend API - Quick Start

## ✅ Backend is Running!

**Server URL:** `http://localhost:5000`  
**API Base:** `http://localhost:5000/api`

---

## 📡 Available Endpoints

### 1. **Authentication** (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-pin` - Verify PIN

### 2. **User Management** (`/api/user`) 🔒
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `POST /api/user/add-money` - Add money to wallet
- `GET /api/user/balance` - Get current balance

### 3. **Payments** (`/api/payment`) 🔒
- `POST /api/payment/send-money` - Send money
- `POST /api/payment/request-money` - Request money
- `POST /api/payment/recharge` - Mobile recharge
- `POST /api/payment/pay-bill` - Pay bills

### 4. **Transactions** (`/api/transactions`) 🔒
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get specific transaction
- `GET /api/transactions/filter/:type` - Filter by credit/debit

### 5. **Contacts** (`/api/contacts`) 🔒
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Add new contact
- `DELETE /api/contacts/:id` - Delete contact

🔒 = Requires JWT token in Authorization header

---

## 🧪 Test the APIs

### Using cURL:

#### 1. Login (Get Token)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+91 9876543210",
    "pin": "1234"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "name": "John Doe",
    "balance": 5000,
    "upiId": "johndoe@phonepe"
  }
}
```

#### 2. Get Profile (Use token from login)
```bash
curl http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### 3. Send Money
```bash
curl -X POST http://localhost:5000/api/payment/send-money \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "amount": 100,
    "recipient": "9999999999",
    "description": "Test payment",
    "pin": "1234"
  }'
```

#### 4. Get All Transactions
```bash
curl http://localhost:5000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔑 Demo Credentials

**Default User:**
- **Phone:** `+91 9876543210`
- **PIN:** `1234`
- **Balance:** ₹5000

---

## 🎯 Next Steps

### Connect Frontend to Backend:

1. **Update Frontend API Base URL:**
```typescript
// In your React app (create src/config.ts)
export const API_BASE_URL = 'http://localhost:5000/api';
```

2. **Update Auth Service:**
```typescript
// src/services/api.ts
import { API_BASE_URL } from '../config';

export const authAPI = {
  async login(phoneNumber: string, pin: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber, pin })
    });
    return response.json();
  }
};
```

3. **Store Token:**
```typescript
// After successful login
const { token, user } = await authAPI.login(phone, pin);
localStorage.setItem('auth_token', token);
```

4. **Use Token in Requests:**
```typescript
const token = localStorage.getItem('auth_token');
const response = await fetch(`${API_BASE_URL}/user/profile`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## 📂 Backend File Structure

```
phonepe-backend/
├── server.js                 # Main server
├── .env                      # Environment config
├── package.json              # Dependencies
├── routes/
│   ├── auth.js              # POST /login, /register
│   ├── user.js              # GET /profile, POST /add-money
│   ├── payment.js           # POST /send-money, /recharge
│   ├── transaction.js       # GET /transactions
│   └── contact.js           # GET /contacts, POST /contacts
├── middleware/
│   └── auth.js              # JWT verification
└── data/
    └── db.js                # In-memory database
```

---

## 🛠️ How It Works

### Authentication Flow:
```
1. User sends login request
   ↓
2. Backend verifies credentials
   ↓
3. Backend generates JWT token
   ↓
4. Frontend stores token
   ↓
5. Frontend includes token in all protected requests
   ↓
6. Backend verifies token and allows access
```

### Payment Flow:
```
1. Frontend: POST /payment/send-money + token + PIN
   ↓
2. Backend: Verify token → Get user
   ↓
3. Backend: Verify PIN
   ↓
4. Backend: Check balance
   ↓
5. Backend: Deduct amount
   ↓
6. Backend: Create transaction record
   ↓
7. Backend: Return success + new balance
```

---

## 🔒 Security Features

✅ JWT authentication  
✅ PIN verification for payments  
✅ Balance validation  
✅ User data isolation  
✅ CORS enabled  
✅ Error handling  

**Production TODO:**
- Hash PINs with bcrypt
- Add rate limiting
- Input validation
- SQL injection protection (when using real DB)
- HTTPS only

---

## 📝 API Response Format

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
  "error": "Error message"
}
```

---

## 🎉 You're All Set!

Both servers are running:
- **Frontend:** http://localhost:5174
- **Backend:** http://localhost:5000

Test the APIs and then connect your React app to use real backend instead of mock data!
