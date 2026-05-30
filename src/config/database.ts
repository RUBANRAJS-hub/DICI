// This is a mock database connection for the frontend
export async function connectToDatabase(): Promise<any> {
  console.log('Mock database connection successful');
  return { 
    client: {}, 
    db: {
      collection: () => ({
        insertOne: async () => ({ insertedId: 'mock-id' }),
        findOne: async () => null,
        find: () => ({ toArray: async () => [] }),
        updateOne: async () => ({ modifiedCount: 1 }),
        countDocuments: async () => 0,
      })
    } 
  };
}

export default connectToDatabase;
