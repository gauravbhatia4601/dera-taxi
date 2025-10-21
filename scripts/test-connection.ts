#!/usr/bin/env tsx

import { MongoClient } from 'mongodb';

// Default connection string if MONGODB_URI is not set
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB || 'dera_taxi';

async function testConnection() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    console.log('🔌 Testing MongoDB connection...');
    console.log(`   URI: ${MONGODB_URI}`);
    console.log(`   Database: ${DB_NAME}`);
    
    await client.connect();
    console.log('✅ Successfully connected to MongoDB!');
    
    const db = client.db(DB_NAME);
    
    // Test database operations
    console.log('📊 Testing database operations...');
    
    // List collections
    const collections = await db.listCollections().toArray();
    console.log(`   Collections found: ${collections.length}`);
    collections.forEach(col => {
      console.log(`     - ${col.name}`);
    });
    
    // Test a simple operation
    const result = await db.admin().ping();
    console.log(`   Ping result: ${JSON.stringify(result)}`);
    
    // Count documents in each collection
    const vehicleCount = await db.collection('vehicles').countDocuments();
    const driverCount = await db.collection('drivers').countDocuments();
    const routeCount = await db.collection('routes').countDocuments();
    const bookingCount = await db.collection('bookings').countDocuments();
    
    console.log('\n📈 Document counts:');
    console.log(`   🚗 Vehicles: ${vehicleCount}`);
    console.log(`   👨‍💼 Drivers: ${driverCount}`);
    console.log(`   🛣️ Routes: ${routeCount}`);
    console.log(`   📅 Bookings: ${bookingCount}`);
    
    console.log('\n🎉 Connection test completed successfully!');
    
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('🔌 Connection closed');
  }
}

// Run the test function
if (require.main === module) {
  testConnection().catch(console.error);
}

export { testConnection };
