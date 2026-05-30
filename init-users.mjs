import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017/';
const DB_NAME = 'dici_app';

async function initializeUsers() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('🔗 Connected to MongoDB');
    
    const db = client.db(DB_NAME);
    
    // Admin user
    const adminUser = {
      username: 'admin1',
      email: 'admin1@gmail.com',
      password: '123456',
      role: 'admin',
      permissions: ['read', 'write', 'delete', 'manageUsers', 'manageIndustries', 'manageStudents'],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Industry user
    const industryUser = {
      companyName: 'Tech Industry Solutions',
      industryType: 'Technology',
      email: 'industry@gmail.com',
      password: '123456',
      contactPerson: 'John Industry',
      phone: '+1234567890',
      address: '123 Tech Street, Silicon Valley, CA 94000',
      website: 'https://techindustry.com',
      description: 'Leading technology solutions provider',
      role: 'industry',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Student user
    const studentUser = {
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
      role: 'student',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Insert users (avoiding duplicates)
    const collections = ['admins', 'industries', 'students'];
    const users = [adminUser, industryUser, studentUser];
    
    for (let i = 0; i < collections.length; i++) {
      const collection = collections[i];
      const user = users[i];
      
      // Check if user already exists
      const existing = await db.collection(collection).findOne({ email: user.email });
      
      if (!existing) {
        const result = await db.collection(collection).insertOne(user);
        console.log(`✅ Created ${collection.slice(0, -1)}: ${user.email} (ID: ${result.insertedId})`);
      } else {
        console.log(`ℹ️ ${collection.slice(0, -1)} already exists: ${user.email}`);
      }
    }
    
    // Create activities
    const adminDoc = await db.collection('admins').findOne({ email: 'admin1@gmail.com' });
    const industryDoc = await db.collection('industries').findOne({ email: 'industry@gmail.com' });
    const studentDoc = await db.collection('students').findOne({ email: 'esai@gmail.com' });
    
    const activities = [
      {
        userId: adminDoc._id,
        userType: 'admin',
        action: 'LOGIN',
        description: 'Admin logged in to system',
        timestamp: new Date(),
        metadata: { source: 'initialization' }
      },
      {
        userId: industryDoc._id,
        userType: 'industry',
        action: 'LOGIN',
        description: 'Industry user logged in to system',
        timestamp: new Date(),
        metadata: { source: 'initialization' }
      },
      {
        userId: studentDoc._id,
        userType: 'student',
        action: 'LOGIN',
        description: 'Student logged in to system',
        timestamp: new Date(),
        metadata: { source: 'initialization' }
      }
    ];
    
    // Insert activities
    for (const activity of activities) {
      await db.collection('activities').insertOne(activity);
    }
    
    console.log('✅ Activities created');
    
    // Display statistics
    const stats = {
      totalAdmins: await db.collection('admins').countDocuments(),
      totalIndustries: await db.collection('industries').countDocuments(),
      totalStudents: await db.collection('students').countDocuments(),
      totalActivities: await db.collection('activities').countDocuments()
    };
    
    console.log('📊 Database Statistics:', stats);
    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
  } finally {
    await client.close();
    console.log('🔌 Connection closed');
  }
}

// Run the initialization
initializeUsers();
