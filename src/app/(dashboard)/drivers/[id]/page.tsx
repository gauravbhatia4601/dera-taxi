"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  licenseNumber?: string;
  idProof?: {
    url: string;
  };
  address?: string;
  status?: "active" | "inactive" | "suspended";
  joinDate?: string;
  lastActive?: string;
  totalRides?: number;
  rating?: number;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  bankDetails?: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
  };
  documents?: {
    license: {
      url: string;
      expiryDate: string;
    };
    idProof: {
      url: string;
    };
    addressProof: {
      url: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  seatCount: number;
  fuelType: string;
  color: string;
}

interface Booking {
  id: string;
  customerName: string;
  pickupLocation: string;
  dropoffLocation: string;
  status: string;
  scheduledFor: string;
  priceInr: number;
}

export default function DriverDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDriverDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch driver details
        const driverResponse = await apiFetch<{ data: Driver }>(`/api/drivers/${params.id}`);
        setDriver(driverResponse.data);

        // Fetch recent bookings for this driver
        const bookingsResponse = await apiFetch<{ data: Booking[] }>("/api/bookings");
        const driverBookings = bookingsResponse.data
          .filter(booking => booking.driverId === params.id)
          .slice(0, 5); // Get last 5 bookings
        setRecentBookings(driverBookings);

      } catch (err) {
        console.error("Failed to fetch driver details:", err);
        setError("Failed to load driver details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchDriverDetails();
    }
  }, [params.id]);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "suspended":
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
      case "suspended":
        return "Suspended";
      default:
        return "Unknown";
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
                Driver Details
              </h1>
              <p className="text-gray-600">Error loading driver information</p>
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

  if (!driver) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Driver Details
              </h1>
              <p className="text-gray-600">Driver not found</p>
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
              {driver.name}
            </h1>
            <p className="text-gray-600">Driver Details</p>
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
              onClick={() => router.push(`/drivers/${driver.id}/edit`)}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-80 transition-colors"
              style={{ backgroundColor: '#8b1000' }}
            >
              Edit Driver
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Driver Information */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Driver Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <p className="text-black font-medium">{driver.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <p className="text-black font-medium">{driver.phone}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <p className="text-black font-medium">{driver.email || "Not provided"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                <p className="text-black font-medium">{driver.licenseNumber || "Not provided"}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-black font-medium">{driver.address || "Not provided"}</p>
              </div>
            </div>
          </div>

          {/* Status & Performance */}
          <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Status & Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(driver.status)}`}>
                  {getStatusText(driver.status)}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Rides</label>
                <p className="text-black font-medium text-lg">{driver.totalRides || 0}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <p className="text-black font-medium text-lg">{driver.rating ? `${driver.rating}/5` : "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Join Date</label>
                <p className="text-black font-medium">{driver.joinDate ? new Date(driver.joinDate).toLocaleDateString() : "Not available"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Active</label>
                <p className="text-black font-medium">{driver.lastActive ? new Date(driver.lastActive).toLocaleDateString() : "Not available"}</p>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          {driver.emergencyContact && (
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Emergency Contact
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                  <p className="text-black font-medium">{driver.emergencyContact.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <p className="text-black font-medium">{driver.emergencyContact.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
                  <p className="text-black font-medium">{driver.emergencyContact.relationship}</p>
                </div>
              </div>
            </div>
          )}

          {/* Bank Details */}
          {driver.bankDetails && (
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Bank Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                  <p className="text-black font-medium">{driver.bankDetails.accountNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                  <p className="text-black font-medium">{driver.bankDetails.bankName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                  <p className="text-black font-medium">{driver.bankDetails.ifscCode}</p>
                </div>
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
          {driver.documents && (
            <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-semibold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                Documents
              </h2>
              <div className="space-y-4">
                {driver.documents.license && (
                  <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                    <h3 className="font-medium text-black mb-2">Driving License</h3>
                    <p className="text-sm text-gray-600 mb-2">
                      Expires: {new Date(driver.documents.license.expiryDate).toLocaleDateString()}
                    </p>
                    <a
                      href={driver.documents.license.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      View Document →
                    </a>
                  </div>
                )}
                {driver.documents.idProof && (
                  <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                    <h3 className="font-medium text-black mb-2">ID Proof</h3>
                    <a
                      href={driver.documents.idProof.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      View Document →
                    </a>
                  </div>
                )}
                {driver.documents.addressProof && (
                  <div className="p-4 border rounded-lg" style={{ borderColor: '#000' }}>
                    <h3 className="font-medium text-black mb-2">Address Proof</h3>
                    <a
                      href={driver.documents.addressProof.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      View Document →
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

