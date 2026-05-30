import type { Industry, Student, DashboardStats } from '../types';

const API_BASE_URL = 'http://localhost:8000';

export class DatabaseService {
  constructor() {
    console.log('Using Python Backend Service (http://localhost:8000)');
  }

  // Admin operations
  async getAllStudents(): Promise<Student[]> {
    const response = await fetch(`${API_BASE_URL}/admin/students`);
    return response.json();
  }

  async getAllIndustries(): Promise<Industry[]> {
    const response = await fetch(`${API_BASE_URL}/admin/industries`);
    return response.json();
  }

  async getAllReports(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/admin/reports`);
    return response.json();
  }

  // Industry operations
  async getAllInternships(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/industry/internships`);
    return response.json();
  }

  async getIndustryApplications(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/industry/applications`);
    return response.json();
  }

  // Student operations
  async getStudentMeetings(email: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/student/meetings/${email}`);
    return response.json();
  }

  async getStudentApplied(email: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/student/applied/${email}`);
    return response.json();
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_BASE_URL}/stats`);
    if (!response.ok) {
      return {
        totalUsers: 0,
        activeUsers: 0,
        newUsersThisMonth: 0,
        totalIndustries: 0,
        totalStudents: 0,
      };
    }
    return response.json();
  }

  // Contact
  async sendContactMessage(messageData: any) {
    const response = await fetch(`${API_BASE_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(messageData),
    });
    return response.json();
  }

  // Authentication
  async authenticateUser(email: string, password: string, userType: 'admin' | 'industry' | 'student') {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, userType }),
    });
    
    const data = await response.json();
    if (response.ok) {
      return data;
    }
    
    if (response.status === 403 && data.unverified) {
      const err = new Error(data.detail || 'Email not verified');
      (err as any).unverified = true;
      (err as any).email = data.email;
      (err as any).role = data.role;
      throw err;
    }
    
    throw new Error(data.detail || 'Invalid email or password');
  }

  // Registration & Email Verification
  async registerUser(username: string, email: string, password: string, role: string) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Registration failed');
    }
    return data;
  }

  async verifyEmail(email: string, otp: string) {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Verification failed');
    }
    return data;
  }

  async resendVerificationCode(email: string, role: string) {
    const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, role }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Failed to resend verification code');
    }
    return data;
  }

  // Forgot Password flow
  async forgotPassword(email: string) {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Failed to send OTP');
    return data;
  }

  async verifyOtp(email: string, otp: string) {
    const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Invalid OTP');
    return data;
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Failed to reset password');
    return data;
  }
}

export const databaseService = new DatabaseService();
