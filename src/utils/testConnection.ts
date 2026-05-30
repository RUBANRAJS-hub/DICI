import { connectToDatabase } from '../config/database';

export const testDatabaseConnection = async () => {
  try {
    console.log('Testing MongoDB connection...');
    const { client, db } = await connectToDatabase();
    
    // Test the connection by pinging the database
    await db.admin().ping();
    console.log('✅ MongoDB connection successful!');
    
    // List collections to verify database is accessible
    const collections = await db.listCollections().toArray();
    console.log('📁 Available collections:', collections.map(c => c.name));
    
    // Close the connection
    await client.close();
    console.log('🔌 Connection closed');
    
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    return false;
  }
};

// Run this function to test the connection
if (import.meta.env.DEV) {
  testDatabaseConnection();
}
