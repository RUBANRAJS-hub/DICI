import asyncio
from pymongo import MongoClient
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

load_dotenv()

MONGODB_URI = os.getenv("VITE_MONGODB_URI", "mongodb://localhost:27017")
client = MongoClient(MONGODB_URI)
db = client.dici_app

def init_db():
    print("🚀 Initializing MongoDB with Full Dashboard Data...")
    
    # Clear existing data
    db.admins.delete_many({})
    db.industries.delete_many({})
    db.students.delete_many({})
    db.internships.delete_many({})
    db.applications.delete_many({})
    db.meetings.delete_many({})
    db.reports.delete_many({})

    # 1. ADMINS
    db.admins.insert_one({
        "username": "Super Admin",
        "email": "admin1@gmail.com",
        "password": generate_password_hash("123456"),
        "role": "admin",
        "verified": True,
        "createdAt": datetime.now()
    })

    # 2. INDUSTRIES
    industries = [
        {
            "companyName": "Tech Innovations",
            "industryType": "Software Development",
            "email": "industry@gmail.com",
            "password": generate_password_hash("123456"),
            "role": "industry",
            "status": "active",
            "verified": True,
            "contactPerson": "John Smith",
            "phone": "9876543210",
            "address": "Bangalore, India",
            "website": "www.techinnovations.com"
        },
        {
            "companyName": "Creative Sol",
            "industryType": "Design Agency",
            "email": "creative@gmail.com",
            "password": generate_password_hash("123456"),
            "role": "industry",
            "status": "pending",
            "verified": True,
            "contactPerson": "Alice Wang",
            "phone": "9988776655",
            "address": "Chennai, India"
        }
    ]
    db.industries.insert_many(industries)

    # 3. STUDENTS
    students = [
        {
            "firstName": "Esai",
            "lastName": "Project",
            "email": "esai@gmail.com",
            "password": generate_password_hash("123456"),
            "role": "student",
            "phone": "9123456789",
            "education": "B.Tech IT - 3rd Year",
            "skills": ["React", "Python", "MongoDB"],
            "status": "active",
            "verified": True
        },
        {
            "firstName": "Arun",
            "lastName": "Kumar",
            "email": "arun@gmail.com",
            "password": generate_password_hash("123456"),
            "role": "student",
            "phone": "9000000001",
            "education": "MCA - Final Year",
            "skills": ["Java", "SQL"],
            "status": "active",
            "verified": True
        }
    ]
    db.students.insert_many(students)

    # 4. INTERNSHIPS
    internships = [
        {
            "title": "Full Stack Developer Intern",
            "company": "Tech Innovations",
            "location": "Remote",
            "duration": "3 Months",
            "stipend": "₹15,000",
            "type": "Full-time",
            "tags": ["React", "Node.js"],
            "status": "Open"
        },
        {
            "title": "UI/UX Designer",
            "company": "Creative Sol",
            "location": "Chennai",
            "duration": "6 Months",
            "stipend": "₹10,000",
            "type": "Part-time",
            "tags": ["Figma", "UI Design"],
            "status": "Closed"
        }
    ]
    db.internships.insert_many(internships)

    # 5. APPLICATIONS
    db.applications.insert_one({
        "studentEmail": "esai@gmail.com",
        "internshipTitle": "Full Stack Developer Intern",
        "status": "Shortlisted",
        "appliedDate": datetime.now() - timedelta(days=5),
        "nextStep": "Interview on 15th May"
    })

    # 6. MEETINGS
    db.meetings.insert_one({
        "studentEmail": "esai@gmail.com",
        "title": "Technical Interview",
        "company": "Tech Innovations",
        "date": "May 15, 2026",
        "time": "10:30 AM",
        "link": "https://meet.google.com/abc-defg-hij"
    })

    # 7. REPORTS
    db.reports.insert_one({
        "user": "Spam User",
        "reason": "Fake Job Posting",
        "date": "2026-05-10",
        "status": "Pending"
    })

    print("✅ Database successfully populated with real dashboard data!")

if __name__ == "__main__":
    init_db()
