import { databaseService } from '../services/databaseService';

export const initializeDatabase = async () => {
  try {
    console.log('🚀 Initializing database with default users...');

    // Create Admin user
    const adminData = {
      username: 'admin1',
      email: 'admin1@gmail.com',
      password: '123456',
      role: 'admin' as const,
      permissions: ['read', 'write', 'delete', 'manageUsers', 'manageIndustries', 'manageStudents']
    };

    // Check if admin already exists
    const existingAdmin = await databaseService.getAdminByEmail(adminData.email);
    if (!existingAdmin) {
      const admin = await databaseService.createAdmin(adminData);
      console.log('✅ Admin created:', admin.email);
    } else {
      console.log('ℹ️ Admin already exists:', existingAdmin.email);
    }

    // Create Industry user
    const industryData = {
      companyName: 'Tech Industry Solutions',
      industryType: 'Technology',
      email: 'industry@gmail.com',
      password: '123456',
      contactPerson: 'John Industry',
      phone: '+1234567890',
      address: '123 Tech Street, Silicon Valley, CA 94000',
      website: 'https://techindustry.com',
      description: 'Leading technology solutions provider',
      role: 'industry' as const,
      status: 'active' as const
    };

    // Check if industry already exists
    const existingIndustry = await databaseService.getIndustryByEmail(industryData.email);
    if (!existingIndustry) {
      const industry = await databaseService.createIndustry(industryData);
      console.log('✅ Industry created:', industry.email);
    } else {
      console.log('ℹ️ Industry already exists:', existingIndustry.email);
    }

    // Create Student user
    const studentData = {
      firstName: 'Esai',
      lastName: 'Student',
      email: 'esai@gmail.com',
      password: '123456',
      phone: '+0987654321',
      dateOfBirth: new Date('2000-01-01'),
      education: 'Bachelor of Computer Science',
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
      experience: '2 years of web development experience',
      portfolio: 'https://esai-portfolio.com',
      role: 'student' as const,
      status: 'active' as const
    };

    // Check if student already exists
    const existingStudent = await databaseService.getStudentByEmail(studentData.email);
    if (!existingStudent) {
      const student = await databaseService.createStudent(studentData);
      console.log('✅ Student created:', student.email);
    } else {
      console.log('ℹ️ Student already exists:', existingStudent.email);
    }

    // Log initial activities
    if (existingAdmin) {
      await databaseService.logActivity({
        userId: existingAdmin._id!,
        userType: 'admin',
        action: 'LOGIN',
        description: 'Admin logged in to system',
        metadata: { timestamp: new Date() }
      });
    }

    if (existingIndustry) {
      await databaseService.logActivity({
        userId: existingIndustry._id!,
        userType: 'industry',
        action: 'LOGIN',
        description: 'Industry user logged in to system',
        metadata: { timestamp: new Date() }
      });
    }

    if (existingStudent) {
      await databaseService.logActivity({
        userId: existingStudent._id!,
        userType: 'student',
        action: 'LOGIN',
        description: 'Student logged in to system',
        metadata: { timestamp: new Date() }
      });
    }

    console.log('🎉 Database initialization completed!');
    
    // Display dashboard stats
    const stats = await databaseService.getDashboardStats();
    console.log('📊 Dashboard Statistics:', stats);

    return {
      success: true,
      message: 'Database initialized successfully',
      stats
    };

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Auto-run in development mode
if (import.meta.env.DEV) {
  initializeDatabase();
}

export default initializeDatabase;
