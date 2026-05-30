# DICI App - Secure Authentication System

A premium, modern, and extremely secure User Authentication and Email Verification system built for **InternshipHub (DICI App)**. Designed with visual excellence and top-tier security standards.

---

## 🚀 Key Features

- **Multi-Role Support**: Custom, fully-responsive dashboard routes and registration forms tailored for **Students**, **Industry Partners**, and **Administrators**.
- **Cryptographic Hashing**: All passwords are encrypted on the backend using `werkzeug.security` (PBKDF2/scrypt rounds).
- **JWT Session Tokens**: Cryptographically signed JSON Web Tokens (JWT) manage active user sessions securely for up to 7 days.
- **Strict Email Verification Boundaries**: Integrated transactional verification emails send 6-digit OTP codes on registration. Access is strictly blocked on unverified accounts.
- **Combined OTP Sent & Verification Screen**: 6-digit auto-advancing, paste-supported inputs directly integrated on a single screen with interactive resend countdown timers.
- **Failed Login Rate Limiting**: Built-in protection decorators throttle brute-force attacks and OTP dispatch spam.
- **Responsive Premium UI**: Custom, glassmorphism-based designs built with HSL gradients, micro-animations, custom checkmark banners, and loading feedback.

---

## 🛠️ Technology Stack

- **Frontend**: React, TypeScript, Vite, Vanilla CSS, Lucide React (Icons), React Router DOM (Navigation)
- **Backend**: Python, Flask, Flask-Mail (SMTP), PyJWT (Sessions), PyMongo (Database Client)
- **Database**: MongoDB (User collections, OTP sessions, application states)

---

## 📦 Getting Started

### 1. Prerequisites
Ensure you have **Node.js** and **Python 3.10+** installed.

### 2. Backend Installation & Startup
Navigate into the workspace and launch the backend:
```bash
# Install dependencies
python -m pip install flask flask-cors flask-mail pyjwt razorpay pymongo python-dotenv

# Initialize the MongoDB database (hashes seed users)
python backend/init_db.py

# Launch the Flask server
python backend/main.py
```

### 3. Frontend Installation & Startup
Initialize the web client:
```bash
# Install dependencies
npm install

# Run the local development server
npm run dev
```

---

## 🔒 Security Best Practices Implemented
- Standardized CORS configurations.
- Environment variables (`EMAIL_USER`, `EMAIL_PASS`) isolate sensitive SMTP credentials.
- Multi-step client and server validations on alphanumeric unique usernames, email formats, and password strengths.
- Rate-limiting decorator locks out repeat failed IPs/emails.
- Clean JSON error responses protect database schemas from being leaked.
