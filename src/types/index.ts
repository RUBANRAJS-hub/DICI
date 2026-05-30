// Generic ObjectId type for compatibility between frontend and backend
export type ObjectId = any;

// User types for different dashboards
export interface Admin {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  role: 'admin';
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Industry {
  _id?: ObjectId;
  companyName: string;
  industryType: string;
  email: string;
  password: string;
  contactPerson: string;
  phone: string;
  address: string;
  website?: string;
  description?: string;
  role: 'industry';
  status: 'active' | 'inactive' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

export interface Student {
  _id?: ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: Date;
  education: string;
  skills: string[];
  experience?: string;
  portfolio?: string;
  resume?: string;
  role: 'student';
  status: 'active' | 'inactive' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

// Dashboard specific data
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  totalIndustries: number;
  totalStudents: number;
}

export interface Activity {
  _id?: ObjectId;
  userId: ObjectId;
  userType: 'admin' | 'industry' | 'student';
  action: string;
  description: string;
  timestamp: Date;
  metadata?: any;
}
