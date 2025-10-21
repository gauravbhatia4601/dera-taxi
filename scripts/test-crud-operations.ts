import { MongoClient } from 'mongodb';
import fetch from 'node-fetch';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const MONGODB_DB = process.env.MONGODB_DB || 'dera_taxi';

interface TestResult {
  operation: string;
  success: boolean;
  statusCode?: number;
  response?: any;
  error?: string;
  createdId?: string;
}

class CRUDTester {
  private client: MongoClient;
  private db: any;
  private authToken: string = '';
  private createdIds: { vehicles: string[], drivers: string[], bookings: string[] } = {
    vehicles: [],
    drivers: [],
    bookings: []
  };

  constructor() {
    this.client = new MongoClient(MONGODB_URI);
  }

  // Get authentication token
  async getAuthToken(): Promise<string> {
    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'admin@dera-taxi.com',
          password: 'admin123'
        })
      });

      const data = await response.json() as any;

      if (response.ok) {
        if (data.token) {
          return data.token;
        } else {
          throw new Error('No token in response');
        }
      } else {
        throw new Error(`Login failed: ${response.status} - ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Failed to get auth token:', error);
      throw error;
    }
  }

  async connect() {
    await this.client.connect();
    this.db = this.client.db(MONGODB_DB);
    console.log('✅ Connected to MongoDB');
    
    // Get authentication token
    this.authToken = await this.getAuthToken();
    console.log('✅ Got authentication token');
  }

  async disconnect() {
    await this.client.close();
    console.log('✅ Disconnected from MongoDB');
  }

  // Test Vehicle Creation
  async testCreateVehicle(): Promise<TestResult> {
    const testVehicle = {
      name: `Test Vehicle ${Date.now()}`,
      registrationNumber: `TEST${Date.now()}`,
      seatCount: 4,
      fuelType: 'petrol',
      color: 'Blue',
      pricePerKmInr: 15.50,
      insuranceDocument: {
        url: 'https://example.com/test-insurance.pdf'
      },
      registrationDocument: {
        url: 'https://example.com/test-registration.pdf'
      }
    };

    try {
      const response = await fetch('http://localhost:3000/api/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify(testVehicle)
      });

      const data = await response.json() as any;
      
      if (response.status === 200 && data.data && data.data.id) {
        this.createdIds.vehicles.push(data.data.id);
        return {
          operation: 'Create Vehicle',
          success: true,
          statusCode: response.status,
          response: data,
          createdId: data.data.id
        };
      } else {
        return {
          operation: 'Create Vehicle',
          success: false,
          statusCode: response.status,
          response: data,
          error: `Invalid response format or missing ID. Response: ${JSON.stringify(data)}`
        };
      }
    } catch (error) {
      return {
        operation: 'Create Vehicle',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Test Driver Creation
  async testCreateDriver(): Promise<TestResult> {
    const testDriver = {
      name: `Test Driver ${Date.now()}`,
      phone: `9876543${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      email: `testdriver${Date.now()}@example.com`,
      licenseNumber: `DL${Date.now()}`,
      idProof: {
        url: 'https://example.com/test-id-proof.pdf'
      },
      address: 'Test Address, Test City, Test State'
    };

    try {
      const response = await fetch('http://localhost:3000/api/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify(testDriver)
      });

      const data = await response.json() as any;
      
      if (response.status === 200 && data.data && data.data.id) {
        this.createdIds.drivers.push(data.data.id);
        return {
          operation: 'Create Driver',
          success: true,
          statusCode: response.status,
          response: data,
          createdId: data.data.id
        };
      } else {
        return {
          operation: 'Create Driver',
          success: false,
          statusCode: response.status,
          response: data,
          error: `Invalid response format or missing ID. Response: ${JSON.stringify(data)}`
        };
      }
    } catch (error) {
      return {
        operation: 'Create Driver',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Test Booking Creation
  async testCreateBooking(vehicleId: string, driverId: string, routeId: string): Promise<TestResult> {
    const testBooking = {
      driverId: driverId,
      vehicleId: vehicleId,
      routeId: routeId,
      customer: {
        name: `Test Customer ${Date.now()}`,
        phone: `9876543${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        email: `testcustomer${Date.now()}@example.com`
      },
      passengerCount: 2,
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      pickupLocation: 'Test Pickup Location',
      dropoffLocation: 'Test Dropoff Location',
      status: 'pending',
      priceInr: 250.75,
      paymentStatus: 'unpaid',
      paymentMethod: 'cash',
      specialInstructions: 'Test booking created by automated script',
      createdBy: 'test-script'
    };

    try {
      const response = await fetch('http://localhost:3000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify(testBooking)
      });

      const data = await response.json() as any;
      
      if (response.status === 200 && data.data && data.data.id) {
        this.createdIds.bookings.push(data.data.id);
        return {
          operation: 'Create Booking',
          success: true,
          statusCode: response.status,
          response: data,
          createdId: data.data.id
        };
      } else {
        return {
          operation: 'Create Booking',
          success: false,
          statusCode: response.status,
          response: data,
          error: `Invalid response format or missing ID. Response: ${JSON.stringify(data)}`
        };
      }
    } catch (error) {
      return {
        operation: 'Create Booking',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Test Route Creation (needed for booking)
  async testCreateRoute(): Promise<TestResult> {
    const testRoute = {
      name: `Test Route ${Date.now()}`,
      origin: 'Test Start Location',
      destination: 'Test End Location',
      distanceKm: 15.5,
      estimatedDurationMinutes: 45,
      status: 'active',
      notes: 'Test route created by automated script'
    };

    try {
      const response = await fetch('http://localhost:3000/api/routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify(testRoute)
      });

      const data = await response.json() as any;
      
      if (response.status === 200 && data.data && data.data.id) {
        return {
          operation: 'Create Route',
          success: true,
          statusCode: response.status,
          response: data,
          createdId: data.data.id
        };
      } else {
        return {
          operation: 'Create Route',
          success: false,
          statusCode: response.status,
          response: data,
          error: `Invalid response format or missing ID. Response: ${JSON.stringify(data)}`
        };
      }
    } catch (error) {
      return {
        operation: 'Create Route',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Cleanup - Delete all created test data
  async cleanup(): Promise<void> {
    console.log('\n🧹 Cleaning up test data...');
    
    // Delete bookings
    for (const bookingId of this.createdIds.bookings) {
      try {
        await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        });
        console.log(`✅ Deleted booking: ${bookingId}`);
      } catch (error) {
        console.log(`❌ Failed to delete booking ${bookingId}:`, error);
      }
    }

    // Delete drivers
    for (const driverId of this.createdIds.drivers) {
      try {
        await fetch(`http://localhost:3000/api/drivers/${driverId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        });
        console.log(`✅ Deleted driver: ${driverId}`);
      } catch (error) {
        console.log(`❌ Failed to delete driver ${driverId}:`, error);
      }
    }

    // Delete vehicles
    for (const vehicleId of this.createdIds.vehicles) {
      try {
        await fetch(`http://localhost:3000/api/vehicles/${vehicleId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        });
        console.log(`✅ Deleted vehicle: ${vehicleId}`);
      } catch (error) {
        console.log(`❌ Failed to delete vehicle ${vehicleId}:`, error);
      }
    }

    console.log('✅ Cleanup completed');
  }

  // Run all tests
  async runTests(): Promise<void> {
    console.log('🚀 Starting CRUD Operations Test Suite\n');
    
    const results: TestResult[] = [];

    try {
      // Test 1: Create Route (needed for booking)
      console.log('📝 Testing Route Creation...');
      const routeResult = await this.testCreateRoute();
      results.push(routeResult);
      this.printResult(routeResult);

      // Test 2: Create Vehicle
      console.log('\n🚗 Testing Vehicle Creation...');
      const vehicleResult = await this.testCreateVehicle();
      results.push(vehicleResult);
      this.printResult(vehicleResult);

      // Test 3: Create Driver
      console.log('\n👨‍💼 Testing Driver Creation...');
      const driverResult = await this.testCreateDriver();
      results.push(driverResult);
      this.printResult(driverResult);

      // Test 4: Create Booking (if vehicle and driver were created successfully)
      if (vehicleResult.success && driverResult.success && routeResult.success) {
        console.log('\n📅 Testing Booking Creation...');
        const bookingResult = await this.testCreateBooking(
          vehicleResult.createdId!,
          driverResult.createdId!,
          routeResult.createdId!
        );
        results.push(bookingResult);
        this.printResult(bookingResult);
      } else {
        console.log('\n⚠️ Skipping booking creation due to failed prerequisites');
      }

      // Summary
      console.log('\n📊 Test Summary:');
      const successful = results.filter(r => r.success).length;
      const total = results.length;
      console.log(`✅ Successful: ${successful}/${total}`);
      
      if (successful === total) {
        console.log('🎉 All tests passed!');
      } else {
        console.log('❌ Some tests failed');
        results.filter(r => !r.success).forEach(r => {
          console.log(`   - ${r.operation}: ${r.error || 'Unknown error'}`);
        });
      }

    } catch (error) {
      console.error('❌ Test suite failed:', error);
    } finally {
      // Always cleanup
      await this.cleanup();
    }
  }

  private printResult(result: TestResult): void {
    if (result.success) {
      console.log(`✅ ${result.operation} - Status: ${result.statusCode}`);
      console.log(`   Created ID: ${result.createdId}`);
    } else {
      console.log(`❌ ${result.operation} - Failed`);
      console.log(`   Error: ${result.error}`);
      if (result.statusCode) {
        console.log(`   Status Code: ${result.statusCode}`);
      }
    }
  }
}

// Main execution
async function main() {
  const tester = new CRUDTester();
  
  try {
    await tester.connect();
    await tester.runTests();
  } catch (error) {
    console.error('❌ Test execution failed:', error);
  } finally {
    await tester.disconnect();
  }
}

// Run the tests
main().catch(console.error);
