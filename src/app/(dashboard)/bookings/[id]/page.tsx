"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

interface BookingCustomer {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  notes?: string;
}

interface Booking {
  id: string;
  driverId: string;
  vehicleId: string;
  routeId: string;
  customer: BookingCustomer;
  passengerCount: number;
  scheduledFor: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  status: "pending" | "confirmed" | "en_route" | "completed" | "cancelled" | "no_show";
  priceInr: number;
  adjustmentReason?: string;
  paymentStatus: "unpaid" | "pending" | "paid" | "refunded";
  paymentMethod?: "cash" | "upi" | "card" | "wallet" | "invoice";
  invoiceNumber?: string;
  specialInstructions?: string;
  createdBy?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  licenseNumber?: string;
  status?: string;
}

interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  seatCount?: number;
  fuelType?: string;
  color?: string;
  status?: string;
}

interface Route {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distanceKm?: number;
  estimatedDurationMinutes?: number;
  status?: string;
}

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        setLoading(true);
        const bookingId = params.id as string;
        
        // Fetch booking details
        const bookingResponse = await apiFetch<{ data: Booking }>(`/api/bookings/${bookingId}`);
        const bookingData = bookingResponse.data;
        setBooking(bookingData);

        // Fetch related data in parallel
        const [driverRes, vehicleRes, routeRes] = await Promise.all([
          apiFetch<{ data: Driver }>(`/api/drivers/${bookingData.driverId}`).catch(() => ({ data: null })),
          apiFetch<{ data: Vehicle }>(`/api/vehicles/${bookingData.vehicleId}`).catch(() => ({ data: null })),
          apiFetch<{ data: Route }>(`/api/routes/${bookingData.routeId}`).catch(() => ({ data: null })),
        ]);

        setDriver(driverRes.data);
        setVehicle(vehicleRes.data);
        setRoute(routeRes.data);
        
        setError(null);
      } catch (err) {
        console.error("Failed to fetch booking details:", err);
        setError("Failed to load booking details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBookingDetails();
    }
  }, [params.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'en_route': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'no_show': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'unpaid': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Details</h1>
              <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                {error || "Booking not found"}
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 text-sm font-semibold text-black border rounded-full hover:bg-gray-100 transition-colors"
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
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Details</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Complete information for booking #{booking.id.slice(-8)}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/bookings')}
              className="px-4 py-2 text-sm font-semibold text-black border rounded-full hover:bg-gray-100 transition-colors"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              ← Back to Bookings
            </button>
            <button
              onClick={() => router.push(`/bookings?edit=${booking.id}`)}
              className="px-6 py-2 text-sm font-semibold text-white rounded-full hover:opacity-90 transition-colors"
              style={{ backgroundColor: '#8b1000' }}
            >
              Edit Booking
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Information */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
                <span className="text-white text-lg font-semibold">
                  {booking.customer.name.charAt(0)}
                </span>
              </div>
              <h2 className="text-xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Customer Information</h2>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Name</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.customer.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Phone</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.customer.phone}</p>
              </div>
              {booking.customer.email && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Email</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.customer.email}</p>
                </div>
              )}
              {booking.customer.company && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Company</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.customer.company}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Passengers</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.passengerCount}</p>
              </div>
            </div>
            
            {booking.customer.notes && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Customer Notes</label>
                <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>{booking.customer.notes}</p>
              </div>
            )}
          </div>

          {/* Trip Details */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
                <span className="text-white text-lg">🛣️</span>
              </div>
              <h2 className="text-xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Trip Details</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Route</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {route ? `${route.name} (${route.origin} → ${route.destination})` : 'Route not found'}
                </p>
                {route && (
                  <div className="mt-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                    {route.distanceKm && <span>Distance: {route.distanceKm} km</span>}
                    {route.estimatedDurationMinutes && <span className="ml-4">Duration: {route.estimatedDurationMinutes} min</span>}
                  </div>
                )}
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Pickup Location</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                    {booking.pickupLocation || 'Not specified'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Drop-off Location</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                    {booking.dropoffLocation || 'Not specified'}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Scheduled Time</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {new Date(booking.scheduledFor).toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Special Instructions */}
          {booking.specialInstructions && (
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
                  <span className="text-white text-lg">📝</span>
                </div>
                <h2 className="text-xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Special Instructions</h2>
              </div>
              <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                {booking.specialInstructions}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Payment */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-lg font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Status & Payment</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Status</label>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(booking.status)}`}>
                  {booking.status.replace("_", " ").toUpperCase()}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Payment Status</label>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getPaymentStatusColor(booking.paymentStatus)}`}>
                  {booking.paymentStatus.toUpperCase()}
                </span>
                {booking.paymentMethod && (
                  <p className="text-sm text-black mt-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                    Method: {booking.paymentMethod.toUpperCase()}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Total Fare</label>
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  ₹{booking.priceInr.toFixed(2)}
                </p>
              </div>
              
              {booking.invoiceNumber && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Invoice Number</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.invoiceNumber}</p>
                </div>
              )}
              
              {booking.adjustmentReason && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Adjustment Reason</label>
                  <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>{booking.adjustmentReason}</p>
                </div>
              )}
            </div>
          </div>

          {/* Driver Information */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-lg font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Driver</h2>
            
            {driver ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Name</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{driver.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Phone</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{driver.phone}</p>
                </div>
                {driver.email && (
                  <div>
                    <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Email</label>
                    <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{driver.email}</p>
                  </div>
                )}
                {driver.licenseNumber && (
                  <div>
                    <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>License</label>
                    <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{driver.licenseNumber}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Driver information not available</p>
            )}
          </div>

          {/* Vehicle Information */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-lg font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Vehicle</h2>
            
            {vehicle ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Name</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicle.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Registration</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicle.registrationNumber}</p>
                </div>
                {vehicle.seatCount && (
                  <div>
                    <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Seats</label>
                    <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicle.seatCount}</p>
                  </div>
                )}
                {vehicle.fuelType && (
                  <div>
                    <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Fuel Type</label>
                    <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicle.fuelType}</p>
                  </div>
                )}
                {vehicle.color && (
                  <div>
                    <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Color</label>
                    <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicle.color}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Vehicle information not available</p>
            )}
          </div>

          {/* Booking Metadata */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-lg font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Info</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Created</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {new Date(booking.createdAt).toLocaleString('en-US')}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Last Updated</label>
                <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {new Date(booking.updatedAt).toLocaleString('en-US')}
                </p>
              </div>
              {booking.createdBy && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Created By</label>
                  <p className="text-black font-semibold" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{booking.createdBy}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
