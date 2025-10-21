import fetch from 'node-fetch';

async function createDummyBooking() {
  try {
    console.log('🚀 Creating dummy booking...\n');

    // Step 1: Get authentication token
    console.log('📝 Getting authentication token...');
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@dera-taxi.com',
        password: 'admin123'
      })
    });

    const loginData = await loginResponse.json() as any;
    if (!loginData.token) {
      throw new Error('Failed to get authentication token');
    }
    console.log('✅ Authentication successful\n');

    // Step 2: Create a route
    console.log('🛣️ Creating dummy route...');
    const routeData = {
      name: 'Airport to City Center',
      origin: 'Delhi Airport Terminal 3',
      destination: 'Connaught Place, New Delhi',
      distanceKm: 18.5,
      estimatedDurationMinutes: 45,
      status: 'active',
      notes: 'Popular route for airport transfers'
    };

    const routeResponse = await fetch('http://localhost:3000/api/routes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(routeData)
    });

    const routeResult = await routeResponse.json() as any;
    if (routeResponse.status !== 200 || !routeResult.data?.id) {
      throw new Error('Failed to create route');
    }
    const routeId = routeResult.data.id;
    console.log(`✅ Route created: ${routeData.name} (ID: ${routeId})\n`);

    // Step 3: Create a vehicle
    console.log('🚗 Creating dummy vehicle...');
    const vehicleData = {
      name: 'Toyota Innova Crysta',
      registrationNumber: 'DL01AB1234',
      seatCount: 7,
      fuelType: 'diesel',
      color: 'White',
      pricePerKmInr: 18.00,
      insuranceDocument: {
        url: 'https://example.com/insurance.pdf'
      },
      registrationDocument: {
        url: 'https://example.com/registration.pdf'
      }
    };

    const vehicleResponse = await fetch('http://localhost:3000/api/vehicles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(vehicleData)
    });

    const vehicleResult = await vehicleResponse.json() as any;
    if (vehicleResponse.status !== 200 || !vehicleResult.data?.id) {
      console.log('Vehicle creation failed:');
      console.log('Status:', vehicleResponse.status);
      console.log('Response:', JSON.stringify(vehicleResult, null, 2));
      throw new Error('Failed to create vehicle');
    }
    const vehicleId = vehicleResult.data.id;
    console.log(`✅ Vehicle created: ${vehicleData.name} (ID: ${vehicleId})\n`);

    // Step 4: Create a driver
    console.log('👨‍💼 Creating dummy driver...');
    const driverData = {
      name: 'Rajesh Kumar',
      phone: '9876543210',
      email: 'rajesh.kumar@example.com',
      licenseNumber: 'DL1234567890123',
      idProof: {
        url: 'https://example.com/rajesh-id.pdf'
      },
      address: '123 Sector 15, Gurgaon, Haryana'
    };

    const driverResponse = await fetch('http://localhost:3000/api/drivers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(driverData)
    });

    const driverResult = await driverResponse.json() as any;
    if (driverResponse.status !== 200 || !driverResult.data?.id) {
      throw new Error('Failed to create driver');
    }
    const driverId = driverResult.data.id;
    console.log(`✅ Driver created: ${driverData.name} (ID: ${driverId})\n`);

    // Step 5: Create a booking
    console.log('📅 Creating dummy booking...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0); // 10:00 AM tomorrow

    const bookingData = {
      driverId: driverId,
      vehicleId: vehicleId,
      routeId: routeId,
      customer: {
        name: 'Priya Sharma',
        phone: '9876543211',
        email: 'priya.sharma@example.com'
      },
      passengerCount: 3,
      scheduledFor: tomorrow.toISOString(),
      pickupLocation: 'Delhi Airport Terminal 3, Gate 2',
      dropoffLocation: 'Connaught Place Metro Station',
      status: 'confirmed',
      priceInr: 350.00,
      paymentStatus: 'paid',
      paymentMethod: 'upi',
      invoiceNumber: 'INV-2024-001',
      specialInstructions: 'Please call 15 minutes before arrival. Customer has 2 large suitcases.',
      createdBy: 'admin'
    };

    const bookingResponse = await fetch('http://localhost:3000/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify(bookingData)
    });

    const bookingResult = await bookingResponse.json() as any;
    if (bookingResponse.status !== 200 || !bookingResult.data?.id) {
      throw new Error('Failed to create booking');
    }
    const bookingId = bookingResult.data.id;
    console.log(`✅ Booking created: ${bookingData.customer.name} (ID: ${bookingId})\n`);

    // Summary
    console.log('🎉 Dummy booking created successfully!\n');
    console.log('📋 Summary:');
    console.log(`   Route: ${routeData.name} (${routeData.origin} → ${routeData.destination})`);
    console.log(`   Vehicle: ${vehicleData.name} (${vehicleData.registrationNumber})`);
    console.log(`   Driver: ${driverData.name} (${driverData.phone})`);
    console.log(`   Customer: ${bookingData.customer.name} (${bookingData.customer.phone})`);
    console.log(`   Scheduled: ${tomorrow.toLocaleString()}`);
    console.log(`   Price: ₹${bookingData.priceInr}`);
    console.log(`   Status: ${bookingData.status}`);
    console.log(`   Payment: ${bookingData.paymentStatus} via ${bookingData.paymentMethod}`);

    console.log('\n📊 Database now contains:');
    console.log('   - 1 Route');
    console.log('   - 1 Vehicle');
    console.log('   - 1 Driver');
    console.log('   - 1 Booking');

  } catch (error) {
    console.error('❌ Failed to create dummy booking:', error);
    process.exit(1);
  }
}

createDummyBooking();
