"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  seatCount: number;
  fuelType: string;
  color: string;
  pricePerKmInr: number;
  status?: "active" | "inactive" | "maintenance" | "retired";
  year?: number;
  mileage?: number;
  lastServiceDate?: string;
  nextServiceDate?: string;
  insuranceDocument?: {
    url: string;
    expiryDate: string;
  };
  registrationDocument?: {
    url: string;
    expiryDate: string;
  };
  pollutionCertificate?: {
    url: string;
    expiryDate: string;
  };
  fitnessCertificate?: {
    url: string;
    expiryDate: string;
  };
  assignedDriver?: {
    id: string;
    name: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

interface Booking {
  id: string;
  customerName: string;
  pickupLocation: string;
  dropoffLocation: string;
  status: string;
  scheduledFor: string;
  priceInr: number;
  driverName?: string;
}

export default function VehicleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [assignedDriver, setAssignedDriver] = useState<Driver | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicleDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch vehicle details
        const vehicleResponse = await apiFetch<{ data: Vehicle }>(`/api/vehicles/${params.id}`);
        setVehicle(vehicleResponse.data);

        // Fetch assigned driver if available
        if (vehicleResponse.data.assignedDriver?.id) {
          try {
            const driverResponse = await apiFetch<{ data: Driver }>(`/api/drivers/${vehicleResponse.data.assignedDriver.id}`);
            setAssignedDriver(driverResponse.data);
          } catch (err) {
            console.error("Failed to fetch assigned driver:", err);
          }
        }

        // Fetch recent bookings for this vehicle
        const bookingsResponse = await apiFetch<{ data: Booking[] }>("/api/bookings");
        const vehicleBookings = bookingsResponse.data
          .filter(booking => booking.vehicleId === params.id)
          .slice(0, 5); // Get last 5 bookings
        setRecentBookings(vehicleBookings);

      } catch (err) {
        console.error("Failed to fetch vehicle details:", err);
        setError("Failed to load vehicle details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchVehicleDetails();
    }
  }, [params.id]);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "maintenance":
        return "bg-yellow-100 text-yellow-800";
      case "retired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "inactive":
        return "Inactive";
      case "maintenance":
        return "Under Maintenance";
      case "retired":
        return "Retired";
      default:
        return "Unknown";
    }
  };

  const getFuelTypeIcon = (fuelType: string) => {
    switch (fuelType.toLowerCase()) {
      case "petrol":
        return "⛽";
      case "diesel":
        return "🛢️";
      case "electric":
        return "🔋";
      case "hybrid":
        return "⚡";
      default:
        return "🚗";
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-300 rounded w-full"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-8">
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-300 rounded w-full"></div>
                  <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Vehicle Details
              </h1>
              <p className="text-gray-600">Error loading vehicle information</p>
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 text-sm font-semibold text-black border rounded-lg hover:bg-gray-50 transition-colors"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              ← Back
            </button>
          </div>
        </header>
        <div className="rounded-2xl p-8 border text-center" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Vehicle Details
              </h1>
              <p className="text-gray-600">Vehicle not found</p>
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 text-sm font-semibold text-black border rounded-lg hover:bg-gray-50 transition-colors"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              ← Back
            </button>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              {vehicle.name}
            </h1>
            <p className="text-gray-600">{vehicle.registrationNumber}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="px-4 py-2 text-sm font-semibold text-black border rounded-lg hover:bg-gray-50 transition-colors"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              ← Back
            </button>
            <button
              onClick={() => router.push(`/vehicles/${vehicle.id}/edit`)}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-80 transition-colors"
              style={{ backgroundColor: '#8b1000' }}
            >
              Edit Vehicle
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Vehicle Information */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Vehicle Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Name</label>
                <p className="text-black font-medium">{vehicle.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number</label>
                <p className="text-black font-medium">{vehicle.registrationNumber}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seat Count</label>
                <p className="text-black font-medium">{vehicle.seatCount} seats</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fuel Type</label>
                <p className="text-black font-medium flex items-center gap-2">
                  <span>{getFuelTypeIcon(vehicle.fuelType)}</span>
                  {vehicle.fuelType}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <p className="text-black font-medium">{vehicle.color}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per KM</label>
                <p className="text-black font-medium">₹{vehicle.pricePerKmInr}</p>
              </div>
              {vehicle.year && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <p className="text-black font-medium">{vehicle.year}</p>
                </div>
              )}
              {vehicle.mileage && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mileage</label>
                  <p className="text-black font-medium">{vehicle.mileage} km</p>
                </div>
              )}
            </div>
          </div>

          {/* Status & Maintenance */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Status & Maintenance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(vehicle.status)}`}>
                  {getStatusText(vehicle.status)}
                </span>
              </div>
              {vehicle.lastServiceDate && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Service</label>
                  <p className="text-black font-medium">{new Date(vehicle.lastServiceDate).toLocaleDateString()}</p>
                </div>
              )}
              {vehicle.nextServiceDate && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Next Service Due</label>
                  <p className="text-black font-medium">{new Date(vehicle.nextServiceDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>

          {/* Assigned Driver */}
          {assignedDriver && (
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Assigned Driver
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Driver Name</label>
                  <p className="text-black font-medium">{assignedDriver.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <p className="text-black font-medium">{assignedDriver.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-black font-medium">{assignedDriver.email || "Not provided"}</p>
                </div>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => router.push(`/drivers/${assignedDriver.id}`)}
                  className="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-80 transition-colors"
                  style={{ backgroundColor: '#8b1000' }}
                >
                  View Driver Details
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Recent Bookings */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Recent Bookings
            </h2>
            {recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-black">{booking.customerName}</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      {booking.pickupLocation} → {booking.dropoffLocation}
                    </p>
                    {booking.driverName && (
                      <p className="text-sm text-gray-500 mb-1">
                        Driver: {booking.driverName}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        {new Date(booking.scheduledFor).toLocaleDateString()}
                      </span>
                      <span className="font-medium text-black">₹{booking.priceInr}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent bookings</p>
            )}
          </div>

          {/* Documents */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Documents
            </h2>
            <div className="space-y-4">
              {vehicle.insuranceDocument && (
                <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                  <h3 className="font-medium text-black mb-2">Insurance Document</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Expires: {new Date(vehicle.insuranceDocument.expiryDate).toLocaleDateString()}
                  </p>
                  <a
                    href={vehicle.insuranceDocument.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    View Document →
                  </a>
                </div>
              )}
              {vehicle.registrationDocument && (
                <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                  <h3 className="font-medium text-black mb-2">Registration Document</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Expires: {new Date(vehicle.registrationDocument.expiryDate).toLocaleDateString()}
                  </p>
                  <a
                    href={vehicle.registrationDocument.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    View Document →
                  </a>
                </div>
              )}
              {vehicle.pollutionCertificate && (
                <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                  <h3 className="font-medium text-black mb-2">Pollution Certificate</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Expires: {new Date(vehicle.pollutionCertificate.expiryDate).toLocaleDateString()}
                  </p>
                  <a
                    href={vehicle.pollutionCertificate.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    View Document →
                  </a>
                </div>
              )}
              {vehicle.fitnessCertificate && (
                <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                  <h3 className="font-medium text-black mb-2">Fitness Certificate</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Expires: {new Date(vehicle.fitnessCertificate.expiryDate).toLocaleDateString()}
                  </p>
                  <a
                    href={vehicle.fitnessCertificate.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    View Document →
                  </a>
                </div>
              )}
              {!vehicle.insuranceDocument && !vehicle.registrationDocument && !vehicle.pollutionCertificate && !vehicle.fitnessCertificate && (
                <p className="text-gray-500 text-center py-4">No documents uploaded</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

