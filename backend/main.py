from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta
import random
import string
from flask_mail import Mail, Message
import razorpay
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import time
from collections import defaultdict
import re

load_dotenv()

app = Flask(__name__)
CORS(app)

MONGODB_URI = os.getenv("VITE_MONGODB_URI", "mongodb://localhost:27017")
client = MongoClient(MONGODB_URI)
db = client.dici_app

# --- EMAIL CONFIGURATION (DUAL SUPPORT) ---
EMAIL_USER = os.getenv('EMAIL_USER') or os.getenv('MAIL_USERNAME')
EMAIL_PASS = os.getenv('EMAIL_PASS') or os.getenv('MAIL_PASSWORD')

app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True') == 'True'
app.config['MAIL_USERNAME'] = EMAIL_USER
app.config['MAIL_PASSWORD'] = EMAIL_PASS
app.config['MAIL_DEFAULT_SENDER'] = EMAIL_USER

mail = Mail(app)

# --- RAZORPAY CONFIGURATION ---
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)) if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET else None

# --- SECURE AUTH HELPERS ---
JWT_SECRET = os.getenv("JWT_SECRET_KEY", "super-secure-default-jwt-secret-987654321")

# In-memory rate limiting dictionaries
# Maps IP/Email -> list of timestamps of requests
RATE_LIMIT_STORE = defaultdict(list)

def rate_limit(limit=5, period=900): # Default: max 5 requests per 15 minutes
    def decorator(f):
        from functools import wraps
        @wraps(f)
        def wrapper(*args, **kwargs):
            key = request.remote_addr
            # Bypass rate limit on local host for developer testing
            if key in ["127.0.0.1", "::1"]:
                return f(*args, **kwargs)
            now = time.time()
            RATE_LIMIT_STORE[key] = [t for t in RATE_LIMIT_STORE[key] if now - t < period]
            if len(RATE_LIMIT_STORE[key]) >= limit:
                return jsonify({"detail": "Too many requests. Please try again later."}), 429
            RATE_LIMIT_STORE[key].append(now)
            return f(*args, **kwargs)
        return wrapper
    return decorator

def validate_username(username):
    # alphanumeric plus underscores, dots, or dashes, length 3 to 20
    return bool(re.match(r'^[a-zA-Z0-9_.-]{3,20}$', username))

def validate_email(email):
    # standard secure email validation regex
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(email_regex, email))

def validate_password(password):
    # at least 8 characters, with letters and numbers
    if len(password) < 8:
        return False
    if not any(c.isalpha() for c in password):
        return False
    if not any(c.isdigit() for c in password):
        return False
    return True

def generate_jwt_token(user_id, email, role, username=""):
    payload = {
        "userId": str(user_id),
        "email": email,
        "role": role,
        "username": username,
        "exp": datetime.utcnow() + timedelta(days=7) # Session active for 7 days
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

# --- SHARED DATA ROUTES ---

@app.route("/stats", methods=["GET"])
def get_stats():
    return jsonify({
        "totalUsers": db.admins.count_documents({}) + db.industries.count_documents({}) + db.students.count_documents({}),
        "activeUsers": db.industries.count_documents({"status": "active"}) + db.students.count_documents({"status": "active"}),
        "newUsersThisMonth": 5,
        "totalIndustries": db.industries.count_documents({}),
        "totalStudents": db.students.count_documents({}),
    })

# --- ADMIN ROUTES ---

@app.route("/admin/students", methods=["GET"])
def admin_get_students():
    students = list(db.students.find({}, {"password": 0}))
    for s in students: s["_id"] = str(s["_id"])
    return jsonify(students)

@app.route("/admin/industries", methods=["GET"])
def admin_get_industries():
    industries = list(db.industries.find({}, {"password": 0}))
    for i in industries: i["_id"] = str(i["_id"])
    return jsonify(industries)

@app.route("/admin/reports", methods=["GET"])
def admin_get_reports():
    reports = list(db.reports.find())
    for r in reports: r["_id"] = str(r["_id"])
    return jsonify(reports)

# --- INDUSTRY ROUTES ---

@app.route("/industry/internships", methods=["GET"])
def get_all_internships():
    internships = list(db.internships.find())
    for i in internships: i["_id"] = str(i["_id"])
    return jsonify(internships)

@app.route("/industry/applications", methods=["GET"])
def get_applications():
    apps = list(db.applications.find())
    for a in apps: a["_id"] = str(a["_id"])
    return jsonify(apps)

# --- STUDENT ROUTES ---

@app.route("/student/meetings/<email>", methods=["GET"])
def get_student_meetings(email):
    meetings = list(db.meetings.find({"studentEmail": email}))
    for m in meetings: m["_id"] = str(m["_id"])
    return jsonify(meetings)

@app.route("/student/applied/<email>", methods=["GET"])
def get_student_applied(email):
    apps = list(db.applications.find({"studentEmail": email}))
    for a in apps: a["_id"] = str(a["_id"])
    return jsonify(apps)

@app.route("/student/meeting/update", methods=["POST"])
def update_meeting_status():
    data = request.json
    meeting_id = data.get("meetingId")
    status = data.get("status")
    
    from bson import ObjectId
    try:
        db.meetings.update_one({"_id": ObjectId(meeting_id)}, {"$set": {"status": status}})
        return jsonify({"message": f"Meeting {status} successfully"}), 200
    except Exception as e:
        return jsonify({"detail": str(e)}), 400

# --- SECURE AUTHENTICATION SYSTEM ---

@app.post("/auth/register")
@rate_limit(limit=5, period=900) # Max 5 registration attempts per IP every 15 minutes
def register():
    data = request.json or {}
    username = data.get("username", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "student").lower()
    
    # 1. Validation
    if not username or not email or not password:
        return jsonify({"detail": "Username, email, and password are required."}), 400
        
    if not validate_username(username):
        return jsonify({"detail": "Username must be 3-20 characters, containing only letters, numbers, underscores, dots, or dashes."}), 400
        
    if not validate_email(email):
        return jsonify({"detail": "Please provide a valid email address."}), 400
        
    if not validate_password(password):
        return jsonify({"detail": "Password must be at least 8 characters long and contain both letters and numbers."}), 400
        
    if role not in ["student", "industry", "admin"]:
        return jsonify({"detail": "Invalid role selected."}), 400
        
    # 2. Check for duplicate account across ALL collections
    for coll_name in ["admins", "industries", "students"]:
        coll = db[coll_name]
        if coll.find_one({"$or": [{"email": email}, {"username": username}]}):
            return jsonify({"detail": "An account with this email or username already exists."}), 400
            
    # 3. Create User Document with secure hashing
    hashed_password = generate_password_hash(password)
    user_doc = {
        "username": username,
        "email": email,
        "password": hashed_password,
        "role": role,
        "verified": False,
        "createdAt": datetime.now()
    }
    
    # Inject role-specific details
    if role == "student":
        user_doc["firstName"] = data.get("firstName", username)
        user_doc["lastName"] = data.get("lastName", "")
        user_doc["status"] = "pending"
    elif role == "industry":
        user_doc["companyName"] = data.get("companyName", username)
        user_doc["industryType"] = data.get("industryType", "Software Development")
        user_doc["status"] = "pending"
        
    coll = db.admins if role == "admin" else (db.industries if role == "industry" else db.students)
    result = coll.insert_one(user_doc)
    
    # 4. Generate email verification OTP code (6-digit)
    otp = ''.join(random.choices(string.digits, k=6))
    db.verification_codes.update_one(
        {"email": email},
        {"$set": {"otp": otp, "role": role, "createdAt": datetime.now()}},
        upsert=True
    )
    
    print(f"\n[AUTH DEBUG] Registration OTP for {email}: {otp}\n")
    
    # 5. Dispatch Verification Email
    try:
        is_gmail_setup = EMAIL_USER and 'your-email' not in EMAIL_USER and EMAIL_PASS and 'your-app-password' not in EMAIL_PASS
        
        if is_gmail_setup:
            msg = Message("Verify Your InternshipHub Account", recipients=[email])
            msg.body = f"Hello {username},\n\nThank you for registering on InternshipHub!\n\nYour 6-digit email verification code is: {otp}\n\nThis code will expire in 10 minutes.\n\nBest regards,\nInternshipHub Team"
            mail.send(msg)
            print(f"SUCCESS: Verification Email sent to {email}")
            return jsonify({
                "message": "Registration successful! A verification email has been sent.",
                "email": email,
                "role": role
            }), 201
        else:
            print(f"\n[!] EMAIL NOT CONFIGURED. Seed OTP is logged above.")
            return jsonify({
                "message": "Demo Mode: Account created. Verification code logged in backend console.",
                "detail": "To send real emails, set EMAIL_USER & EMAIL_PASS variables.",
                "email": email,
                "role": role,
                "console_otp_hint": otp
            }), 201
    except Exception as e:
        print(f"\n[ERROR] Failed to send verification email: {str(e)}")
        return jsonify({
            "message": "Account created! (Verification email failed to send, code logged in backend console)",
            "detail": f"Error: {str(e)}",
            "email": email,
            "role": role,
            "console_otp_hint": otp
        }), 201

@app.post("/auth/verify-email")
def verify_email():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    otp = data.get("otp", "").strip()
    
    if not email or not otp:
        return jsonify({"detail": "Email and verification OTP are required."}), 400
        
    code_record = db.verification_codes.find_one({"email": email, "otp": otp})
    if not code_record:
        return jsonify({"detail": "Invalid verification code or session expired."}), 400
        
    # Check expiry (10 minutes)
    created_at = code_record.get("createdAt")
    if created_at and datetime.now() - created_at > timedelta(minutes=10):
        return jsonify({"detail": "Verification code expired. Please request a new code."}), 400
        
    role = code_record.get("role", "student")
    coll = db.admins if role == "admin" else (db.industries if role == "industry" else db.students)
    
    # Activate user account
    coll.update_one({"email": email}, {"$set": {"verified": True, "status": "active"}})
    
    # Delete token record
    db.verification_codes.delete_one({"email": email})
    
    return jsonify({"message": "Email verified successfully! You can now log in."}), 200

@app.post("/auth/resend-verification")
@rate_limit(limit=3, period=3600) # Max 3 resend attempts per IP/Hour
def resend_verification():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    role = data.get("role", "student").lower()
    
    if not email:
        return jsonify({"detail": "Email is required."}), 400
        
    coll = db.admins if role == "admin" else (db.industries if role == "industry" else db.students)
    user = coll.find_one({"email": email})
    if not user:
        return jsonify({"detail": "User account not found."}), 404
        
    if user.get("verified"):
        return jsonify({"message": "Email is already verified."}), 200
        
    otp = ''.join(random.choices(string.digits, k=6))
    db.verification_codes.update_one(
        {"email": email},
        {"$set": {"otp": otp, "role": role, "createdAt": datetime.now()}},
        upsert=True
    )
    
    print(f"\n[AUTH DEBUG] Resent Registration OTP for {email}: {otp}\n")
    
    try:
        is_gmail_setup = EMAIL_USER and 'your-email' not in EMAIL_USER and EMAIL_PASS and 'your-app-password' not in EMAIL_PASS
        if is_gmail_setup:
            msg = Message("Verify Your InternshipHub Account (Resend)", recipients=[email])
            msg.body = f"Hello,\n\nYour new 6-digit email verification code is: {otp}\n\nThis code will expire in 10 minutes.\n\nBest regards,\nInternshipHub Team"
            mail.send(msg)
            return jsonify({"message": "Verification email resent successfully!"}), 200
        else:
            return jsonify({
                "message": "Demo Mode: Verification code logged in backend console.",
                "console_otp_hint": otp
            }), 200
    except Exception as e:
        print(f"[ERROR] Failed to send email: {str(e)}")
        return jsonify({
            "message": "Verification code logged in backend console (Email failed to send).",
            "console_otp_hint": otp
        }), 200

@app.post("/auth/login")
@rate_limit(limit=5, period=900) # Max 5 failed attempts per IP every 15 minutes
def login():
    credentials = request.json or {}
    email = credentials.get("email", "").strip().lower()
    password = credentials.get("password", "")
    user_type = credentials.get("userType", "student").lower()
    
    if not email or not password:
        return jsonify({"detail": "Email and password are required."}), 400
        
    collection = db.admins if user_type == "admin" else (db.industries if user_type == "industry" else db.students)
    user = collection.find_one({"email": email})
    
    if not user:
        return jsonify({"detail": "Invalid email or password."}), 401
        
    # Verify secure hashed password
    stored_password = user.get("password", "")
    is_valid = False
    if stored_password.startswith("pbkdf2:") or stored_password.startswith("scrypt:") or stored_password.startswith("bcrypt:"):
        is_valid = check_password_hash(stored_password, password)
    else:
        # Fallback for plain-text legacy seed accounts
        is_valid = (stored_password == password)
        
    if not is_valid:
        return jsonify({"detail": "Invalid email or password."}), 401
        
    # Check verification status
    if not user.get("verified", False):
        return jsonify({
            "detail": "Email not verified. Please verify your email first.",
            "unverified": True,
            "email": email,
            "role": user_type
        }), 403
        
    # Successful login, generate JWT session
    token = generate_jwt_token(user["_id"], user["email"], user_type, user.get("username", ""))
    
    user["_id"] = str(user["_id"])
    if "password" in user:
        del user["password"]
        
    # Inject JWT token inside user details to maintain full frontend state compatibility
    user["token"] = token
    return jsonify(user), 200

# --- FORGOT PASSWORD FLOW ---

@app.route("/auth/forgot-password", methods=["POST"])
@rate_limit(limit=3, period=3600) # Max 3 forgot password requests per IP/Hour
def forgot_password():
    data = request.json or {}
    email = data.get('email', '').strip().lower()
    
    if not email:
        return jsonify({"detail": "Email address is required."}), 400
        
    # Check in all user collections to identify role and existence
    user = None
    role = None
    for coll_name in ["students", "industries", "admins"]:
        user = db[coll_name].find_one({"email": email})
        if user:
            role = coll_name[:-1]
            break
            
    if not user:
        return jsonify({"detail": "An account with this email address does not exist."}), 404
        
    otp = ''.join(random.choices(string.digits, k=6))
    db.otps.update_one({"email": email}, {"$set": {"otp": otp, "createdAt": datetime.now()}}, upsert=True)
    
    print(f"\n[AUTH DEBUG] Password Reset OTP for {email}: {otp}\n")
    
    try:
        is_gmail_setup = EMAIL_USER and 'your-email' not in EMAIL_USER and EMAIL_PASS and 'your-app-password' not in EMAIL_PASS
        
        if is_gmail_setup:
            msg = Message("Your InternshipHub Password Reset OTP", recipients=[email])
            msg.body = f"Hello,\n\nYour 6-digit OTP for resetting your password is: {otp}\n\nThis code will expire in 10 minutes.\n\nBest regards,\nInternshipHub Team"
            mail.send(msg)
            print(f"SUCCESS: Reset OTP Email sent to {email}")
            return jsonify({"message": "OTP sent successfully to your email!"}), 200
        else:
            return jsonify({
                "message": "Demo Mode: OTP generated in backend console.", 
                "detail": "To receive real emails, set EMAIL_USER & EMAIL_PASS variables.",
                "console_otp_hint": otp
            }), 200
            
    except Exception as e:
        print(f"\n[ERROR] Failed to send email: {str(e)}")
        return jsonify({
            "message": "OTP generated in console (Email failed to send)", 
            "detail": f"Error: {str(e)}",
            "console_otp_hint": otp
        }), 200

@app.route("/auth/verify-otp", methods=["POST"])
def verify_otp():
    data = request.json or {}
    email = data.get('email', '').strip().lower()
    otp = data.get('otp', '').strip()
    
    if not email or not otp:
        return jsonify({"detail": "Email and OTP are required."}), 400
        
    otp_record = db.otps.find_one({"email": email, "otp": otp})
    if otp_record:
        # Check expiry (10 minutes)
        created_at = otp_record.get("createdAt")
        if created_at and datetime.now() - created_at > timedelta(minutes=10):
            return jsonify({"detail": "OTP has expired. Please request a new one."}), 400
        return jsonify({"message": "OTP verified successfully."}), 200
    return jsonify({"detail": "Invalid OTP code."}), 400

@app.route("/auth/reset-password", methods=["POST"])
def reset_password():
    data = request.json or {}
    email = data.get('email', '').strip().lower()
    otp = data.get('otp', '').strip()
    new_password = data.get('newPassword')
    
    if not email or not otp or not new_password:
        return jsonify({"detail": "Email, OTP, and new password are required."}), 400
        
    if not validate_password(new_password):
        return jsonify({"detail": "Password must be at least 8 characters long and contain both letters and numbers."}), 400
        
    otp_record = db.otps.find_one({"email": email, "otp": otp})
    if not otp_record:
        return jsonify({"detail": "Invalid OTP or session expired."}), 400
        
    # Check expiry (10 minutes)
    created_at = otp_record.get("createdAt")
    if created_at and datetime.now() - created_at > timedelta(minutes=10):
        return jsonify({"detail": "OTP expired. Please request a new one."}), 400
        
    # Securely hash new password
    hashed_password = generate_password_hash(new_password)
    
    # Update password in the correct collection
    updated = False
    for coll in [db.students, db.industries, db.admins]:
        if coll.find_one({"email": email}):
            coll.update_one({"email": email}, {"$set": {"password": hashed_password}})
            updated = True
            break
            
    if updated:
        db.otps.delete_one({"email": email})
        return jsonify({"message": "Password reset successfully."}), 200
    
    return jsonify({"detail": "User not found during password reset."}), 404

# Contact Messages
@app.route('/contact', methods=['POST'])
def save_contact_message():
    data = request.json
    db.contact_messages.insert_one({
        "firstName": data.get('firstName'),
        "lastName": data.get('lastName'),
        "email": data.get('email'),
        "message": data.get('message'),
        "status": "New",
        "createdAt": datetime.now().isoformat()
    })
    return jsonify({"message": "Message sent successfully!"}), 201

# --- PAYMENT ROUTES ---
@app.route("/payment/create-order", methods=["POST"])
def create_order():
    try:
        data = request.json
        amount = int(data.get("amount")) * 100 # Convert to paise
        currency = "INR"
        
        order = razorpay_client.order.create({
            "amount": amount,
            "currency": currency,
            "payment_capture": "1"
        })
        
        return jsonify(order), 200
    except Exception as e:
        print(f"RAZORPAY ERROR: {str(e)}")
        return jsonify({"detail": str(e)}), 400

@app.route("/payment/verify", methods=["POST"])
def verify_payment():
    try:
        data = request.json
        razorpay_payment_id = data.get("razorpay_payment_id")
        razorpay_order_id = data.get("razorpay_order_id")
        razorpay_signature = data.get("razorpay_signature")
        
        params_dict = {
            'razorpay_order_id': razorpay_order_id,
            'razorpay_payment_id': razorpay_payment_id,
            'razorpay_signature': razorpay_signature
        }
        
        razorpay_client.utility.verify_payment_signature(params_dict)
        return jsonify({"status": "Payment verified"}), 200
    except Exception as e:
        print(f"VERIFICATION ERROR: {str(e)}")
        return jsonify({"detail": "Payment verification failed"}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
