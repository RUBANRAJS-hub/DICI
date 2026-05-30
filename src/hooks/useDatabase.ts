import { useState } from 'react';
import { databaseService } from '../services/databaseService';


export const useDatabase = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wrap = async (fn: any) => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    // Admin
    getAllStudents: () => wrap(() => databaseService.getAllStudents()),
    getAllIndustries: () => wrap(() => databaseService.getAllIndustries()),
    getAllReports: () => wrap(() => databaseService.getAllReports()),
    
    // Industry
    getAllInternships: () => wrap(() => databaseService.getAllInternships()),
    getIndustryApplications: () => wrap(() => databaseService.getIndustryApplications()),
    
    // Student
    getStudentMeetings: (email: string) => wrap(() => databaseService.getStudentMeetings(email)),
    getStudentApplied: (email: string) => wrap(() => databaseService.getStudentApplied(email)),
    
    // Contact
    sendContactMessage: (data: any) => wrap(() => databaseService.sendContactMessage(data)),
    
    // Auth & Stats
    getDashboardStats: () => wrap(() => databaseService.getDashboardStats()),
    authenticateUser: (e: string, p: string, t: 'admin' | 'industry' | 'student') => 
      wrap(() => databaseService.authenticateUser(e, p, t)),
    registerUser: (u: string, e: string, p: string, r: string) =>
      wrap(() => databaseService.registerUser(u, e, p, r)),
    verifyEmail: (e: string, o: string) =>
      wrap(() => databaseService.verifyEmail(e, o)),
    resendVerificationCode: (e: string, r: string) =>
      wrap(() => databaseService.resendVerificationCode(e, r)),
    forgotPassword: (email: string) => wrap(() => databaseService.forgotPassword(email)),
    verifyOtp: (email: string, otp: string) => wrap(() => databaseService.verifyOtp(email, otp)),
    resetPassword: (email: string, otp: string, newP: string) => 
      wrap(() => databaseService.resetPassword(email, otp, newP)),
  };
};
