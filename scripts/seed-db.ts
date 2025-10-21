#!/usr/bin/env tsx

import { MongoClient, ObjectId } from 'mongodb';
import { vehicleSchema, driverSchema, routeSchema, bookingSchema } from '../src/lib/schemas';

// Default connection string if MONGODB_URI is not set
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB || 'dera_taxi';

// Sample data for seeding
const sampleVehicles = [
  {
    name: 'Toyota Innova Crysta',
    registrationNumber: 'KA01AB1234',
    seatCount: 7,
    fuelType: 'diesel' as const,
    color: 'White',
    pricePerKmInr: 15,
    insuranceDocument: {
      url: 'https://example.com/insurance/innova.pdf',
      expiresOn: '2024-12-31T23:59:59Z',
      notes: 'Comprehensive insurance'
    },
    registrationDocument: {
      url: 'https://example.com/registration/innova.pdf',
      notes: 'Vehicle registration certificate'
    },
    vehicleImageUrl: 'https://example.com/images/innova.jpg',
    status: 'active' as const,
    tags: ['premium', 'family'],
    gpsDeviceId: 'GPS001',
    lastServiceMileage: 45000,
    lastServicedOn: '2024-01-15T10:00:00Z',
    insuranceProvider: 'HDFC Ergo',
    notes: 'Well maintained vehicle'
  },
  {
    name: 'Maruti Swift Dzire',
    registrationNumber: 'KA02CD5678',
    seatCount: 4,
    fuelType: 'petrol' as const,
    color: 'Silver',
    pricePerKmInr: 12,
    insuranceDocument: {
      url: 'https://example.com/insurance/swift.pdf',
      expiresOn: '2024-11-30T23:59:59Z',
      notes: 'Third party insurance'
    },
    registrationDocument: {
      url: 'https://example.com/registration/swift.pdf',
      notes: 'Vehicle registration certificate'
    },
    vehicleImageUrl: 'https://example.com/images/swift.jpg',
    status: 'active' as const,
    tags: ['economy', 'city'],
    gpsDeviceId: 'GPS002',
    lastServiceMileage: 32000,
    lastServicedOn: '2024-02-01T14:30:00Z',
    insuranceProvider: 'ICICI Lombard',
    notes: 'Good for city rides'
  },
  {
    name: 'Honda City',
    registrationNumber: 'KA03EF9012',
    seatCount: 5,
    fuelType: 'petrol' as const,
    color: 'Black',
    pricePerKmInr: 14,
    insuranceDocument: {
      url: 'https://example.com/insurance/honda.pdf',
      expiresOn: '2024-10-15T23:59:59Z',
      notes: 'Comprehensive insurance'
    },
    registrationDocument: {
      url: 'https://example.com/registration/honda.pdf',
      notes: 'Vehicle registration certificate'
    },
    vehicleImageUrl: 'https://example.com/images/honda.jpg',
    status: 'maintenance' as const,
    tags: ['sedan', 'comfort'],
    gpsDeviceId: 'GPS003',
    lastServiceMileage: 55000,
    lastServicedOn: '2024-03-10T09:00:00Z',
    insuranceProvider: 'Bajaj Allianz',
    notes: 'Currently under maintenance'
  }
];

const sampleDrivers = [
  {
    name: 'Rajesh Kumar',
    phone: '+919876543210',
    email: 'rajesh.kumar@example.com',
    licenseNumber: 'DL1234567890123',
    licenseExpiry: '2026-05-15T23:59:59Z',
    profilePhotoUrl: 'https://example.com/photos/rajesh.jpg',
    idProof: {
      url: 'https://example.com/documents/rajesh_aadhaar.pdf',
      notes: 'Aadhaar card'
    },
    address: '123 MG Road, Bangalore, Karnataka 560001',
    status: 'active' as const,
    assignedVehicleIds: [], // Will be populated after vehicles are created
    onboarding: {
      backgroundCheckCleared: true,
      trainingComplete: true,
      contractSignedOn: '2024-01-01T10:00:00Z'
    },
    notes: 'Experienced driver with 5+ years'
  },
  {
    name: 'Priya Sharma',
    phone: '+919876543211',
    email: 'priya.sharma@example.com',
    licenseNumber: 'DL2345678901234',
    licenseExpiry: '2025-08-20T23:59:59Z',
    profilePhotoUrl: 'https://example.com/photos/priya.jpg',
    idProof: {
      url: 'https://example.com/documents/priya_aadhaar.pdf',
      notes: 'Aadhaar card'
    },
    address: '456 Brigade Road, Bangalore, Karnataka 560025',
    status: 'active' as const,
    assignedVehicleIds: [], // Will be populated after vehicles are created
    onboarding: {
      backgroundCheckCleared: true,
      trainingComplete: true,
      contractSignedOn: '2024-01-15T14:30:00Z'
    },
    notes: 'Professional driver, good with customers'
  },
  {
    name: 'Amit Singh',
    phone: '+919876543212',
    email: 'amit.singh@example.com',
    licenseNumber: 'DL3456789012345',
    licenseExpiry: '2027-03-10T23:59:59Z',
    profilePhotoUrl: 'https://example.com/photos/amit.jpg',
    idProof: {
      url: 'https://example.com/documents/amit_aadhaar.pdf',
      notes: 'Aadhaar card'
    },
    address: '789 Koramangala, Bangalore, Karnataka 560034',
    status: 'inactive' as const,
    assignedVehicleIds: [], // Will be populated after vehicles are created
    onboarding: {
      backgroundCheckCleared: false,
      trainingComplete: false,
      contractSignedOn: '2024-02-01T11:00:00Z'
    },
    notes: 'New driver, pending background check'
  }
];

const sampleRoutes = [
  {
    name: 'Airport to City Center',
    origin: 'Kempegowda International Airport',
    destination: 'MG Road, Bangalore',
    distanceKm: 35,
    estimatedDurationMinutes: 60,
    tollChargesInr: 120,
    pricingModifier: 1.2,
    notes: 'High demand route with toll charges',
    status: 'active' as const
  },
  {
    name: 'City Center to IT Hub',
    origin: 'MG Road, Bangalore',
    destination: 'Electronic City',
    distanceKm: 25,
    estimatedDurationMinutes: 45,
    tollChargesInr: 80,
    pricingModifier: 1.0,
    notes: 'Regular business route',
    status: 'active' as const
  },
  {
    name: 'Airport to IT Hub',
    origin: 'Kempegowda International Airport',
    destination: 'Electronic City',
    distanceKm: 50,
    estimatedDurationMinutes: 90,
    tollChargesInr: 200,
    pricingModifier: 1.5,
    notes: 'Long distance route with multiple tolls',
    status: 'active' as const
  },
  {
    name: 'City Center to Railway Station',
    origin: 'MG Road, Bangalore',
    destination: 'Bangalore City Railway Station',
    distanceKm: 8,
    estimatedDurationMinutes: 20,
    tollChargesInr: 0,
    pricingModifier: 0.8,
    notes: 'Short city route',
    status: 'active' as const
  }
];

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    console.log('🔌 Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Connected to MongoDB successfully!');
    
    const db = client.db(DB_NAME);
    console.log(`📊 Using database: ${DB_NAME}`);
    
    // Clear existing collections
    console.log('🧹 Clearing existing data...');
    await db.collection('vehicles').deleteMany({});
    await db.collection('drivers').deleteMany({});
    await db.collection('routes').deleteMany({});
    await db.collection('bookings').deleteMany({});
    console.log('✅ Existing data cleared');
    
    // Insert vehicles
    console.log('🚗 Inserting vehicles...');
    const vehicleDocs = sampleVehicles.map(vehicle => ({
      ...vehicle,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    const vehicleResult = await db.collection('vehicles').insertMany(vehicleDocs);
    console.log(`✅ Inserted ${vehicleResult.insertedCount} vehicles`);
    
    // Get vehicle IDs for driver assignment
    const vehicleIds = Object.values(vehicleResult.insertedIds);
    
    // Insert drivers with vehicle assignments
    console.log('👨‍💼 Inserting drivers...');
    const driverDocs = sampleDrivers.map((driver, index) => ({
      ...driver,
      assignedVehicleIds: [vehicleIds[index % vehicleIds.length]], // Assign vehicles cyclically
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    const driverResult = await db.collection('drivers').insertMany(driverDocs);
    console.log(`✅ Inserted ${driverResult.insertedCount} drivers`);
    
    // Insert routes
    console.log('🛣️ Inserting routes...');
    const routeDocs = sampleRoutes.map(route => ({
      ...route,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    const routeResult = await db.collection('routes').insertMany(routeDocs);
    console.log(`✅ Inserted ${routeResult.insertedCount} routes`);
    
    // Insert sample bookings
    console.log('📅 Inserting sample bookings...');
    const sampleBookings = [
      {
        driverId: vehicleIds[0], // First vehicle
        vehicleId: vehicleIds[0],
        routeId: Object.values(routeResult.insertedIds)[0], // First route
        customer: {
          name: 'John Doe',
          phone: '+919876543300',
          email: 'john.doe@example.com',
          company: 'Tech Corp',
          notes: 'Regular customer'
        },
        passengerCount: 2,
        scheduledFor: new Date('2024-04-15T10:00:00Z'),
        pickupLocation: 'Kempegowda International Airport',
        dropoffLocation: 'MG Road, Bangalore',
        status: 'confirmed' as const,
        priceInr: 525, // 35km * 15 per km * 1.2 modifier
        paymentStatus: 'paid' as const,
        paymentMethod: 'upi' as const,
        specialInstructions: 'Please call when you arrive',
        createdBy: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        driverId: vehicleIds[1], // Second vehicle
        vehicleId: vehicleIds[1],
        routeId: Object.values(routeResult.insertedIds)[1], // Second route
        customer: {
          name: 'Jane Smith',
          phone: '+919876543301',
          email: 'jane.smith@example.com',
          company: 'Finance Ltd',
          notes: 'Corporate booking'
        },
        passengerCount: 1,
        scheduledFor: new Date('2024-04-16T14:30:00Z'),
        pickupLocation: 'MG Road, Bangalore',
        dropoffLocation: 'Electronic City',
        status: 'pending' as const,
        priceInr: 300, // 25km * 12 per km * 1.0 modifier
        paymentStatus: 'unpaid' as const,
        paymentMethod: 'card' as const,
        specialInstructions: 'Need receipt for expense',
        createdBy: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    const bookingResult = await db.collection('bookings').insertMany(sampleBookings);
    console.log(`✅ Inserted ${bookingResult.insertedCount} bookings`);
    
    // Verify data
    console.log('\n📊 Database Summary:');
    const vehicleCount = await db.collection('vehicles').countDocuments();
    const driverCount = await db.collection('drivers').countDocuments();
    const routeCount = await db.collection('routes').countDocuments();
    const bookingCount = await db.collection('bookings').countDocuments();
    
    console.log(`   🚗 Vehicles: ${vehicleCount}`);
    console.log(`   👨‍💼 Drivers: ${driverCount}`);
    console.log(`   🛣️ Routes: ${routeCount}`);
    console.log(`   📅 Bookings: ${bookingCount}`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the seeding function
if (require.main === module) {
  seedDatabase().catch(console.error);
}

export { seedDatabase };
