"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { ClientDate } from "@/components/client-date";

interface DashboardStats {
  totalVehicles: number;
  activeVehicles: number;
  totalDrivers: number;
  activeDrivers: number;
  totalBookings: number;
  todayBookings: number;
  totalRevenue: number;
  todayRevenue: number;
  pendingBookings: number;
  completedBookings: number;
  averageBookingValue: number;
  totalRoutes: number;
}

interface RecentBooking {
  id: string;
  customer: { name: string; phone: string };
  scheduledFor: string;
  status: string;
  priceInr: number;
  pickupLocation?: string;
  dropoffLocation?: string;
  passengerCount: number;
  paymentStatus: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        console.log("Fetching dashboard data...");
        const [vehiclesRes, driversRes, bookingsRes, routesRes] = await Promise.all([
          apiFetch<{ data: any[] }>("/api/vehicles"),
          apiFetch<{ data: any[] }>("/api/drivers"),
          apiFetch<{ data: any[] }>("/api/bookings"),
          apiFetch<{ data: any[] }>("/api/routes"),
        ]);
        console.log("API responses:", { vehiclesRes, driversRes, bookingsRes, routesRes });

        const vehicles = vehiclesRes.data;
        const drivers = driversRes.data;
        const bookings = bookingsRes.data;
        const routes = routesRes.data;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayBookings = bookings.filter(booking => 
          new Date(booking.scheduledFor) >= today
        );

        const todayRevenue = todayBookings.reduce((sum, booking) => sum + booking.priceInr, 0);
        const totalRevenue = bookings.reduce((sum, booking) => sum + booking.priceInr, 0);
        const averageBookingValue = bookings.length > 0 ? totalRevenue / bookings.length : 0;

        setStats({
          totalVehicles: vehicles.length,
          activeVehicles: vehicles.filter(v => v.status === 'active').length,
          totalDrivers: drivers.length,
          activeDrivers: drivers.filter(d => d.status === 'active').length,
          totalBookings: bookings.length,
          todayBookings: todayBookings.length,
          totalRevenue,
          todayRevenue,
          pendingBookings: bookings.filter(b => b.status === 'pending').length,
          completedBookings: bookings.filter(b => b.status === 'completed').length,
          averageBookingValue,
          totalRoutes: routes.length,
        });

        setRecentBookings(bookings.slice(0, 5));
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
        console.log("Dashboard loading completed");
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Active Vehicles",
      value: stats?.activeVehicles || 0,
      total: stats?.totalVehicles || 0,
      icon: "🚗",
      color: "text-slate-600",
      bgColor: "#fffaf0",
      borderColor: "border-slate-200",
      subtitle: "Vehicles Ready",
    },
    {
      title: "Active Drivers",
      value: stats?.activeDrivers || 0,
      total: stats?.totalDrivers || 0,
      icon: "👨‍💼",
      color: "text-slate-600",
      bgColor: "#fffaf0",
      borderColor: "border-slate-200",
      subtitle: "Drivers Available",
    },
    {
      title: "Today's Rides",
      value: stats?.todayBookings || 0,
      total: stats?.totalBookings || 0,
      icon: "📅",
      color: "text-slate-600",
      bgColor: "#fffaf0",
      borderColor: "border-slate-200",
      subtitle: "Total Bookings",
    },
    {
      title: "Today's Revenue",
      value: `₹${(stats?.todayRevenue || 0).toLocaleString()}`,
      total: `₹${(stats?.totalRevenue || 0).toLocaleString()}`,
      icon: "💰",
      color: "text-slate-600",
      bgColor: "#fffaf0",
      borderColor: "border-slate-200",
      subtitle: "Total Revenue",
    },
  ];

  const quickActions = [
    {
      title: "New Booking",
      description: "Create a new ride booking",
      href: "/bookings",
      icon: "➕",
      color: "#fffaf0",
    },
    {
      title: "Vehicles Management",
      description: "Manage vehicles and maintenance",
    href: "/vehicles",
      icon: "🚗",
      color: "#fffaf0",
  },
  {
      title: "Driver Operations",
      description: "Manage driver assignments",
    href: "/drivers",
      icon: "👨‍💼",
      color: "#fffaf0",
  },
  {
      title: "Route Management",
      description: "Configure routes and pricing",
    href: "/routes",
      icon: "🛣️",
      color: "#fffaf0",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="skeleton h-96 rounded-2xl"></div>
          <div className="skeleton h-96 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2">
              Radha Soami Ji
            </h1>
            <p className="text-black text-lg font-normal">
              Here's what's happening with your taxi business today.
            </p>
          </div>
          <div className="hidden lg:block">
            <div className="text-right">
              <ClientDate 
                format="date"
                className="text-2xl font-bold text-black" 
              />
              <ClientDate 
                format="time"
                className="text-black font-normal" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, index) => (
          <div
            key={card.title}
            className="border rounded-2xl p-6 card-hover"
            style={{ backgroundColor: card.bgColor, borderColor: '#000', animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: card.bgColor, border: '1px solid #000' }}>
                <span className="text-2xl">{card.icon}</span>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-black" >{card.value}</p>
                <p className="text-sm text-black font-normal">of {card.total}</p>
              </div>
            </div>
            <h3 className="font-semibold text-black mb-1" >{card.title}</h3>
            <p className="text-sm text-black font-normal">{card.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Additional Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="border rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-2xl">📊</span>
            </div>
            <div>
              <h3 className="font-semibold text-black" >Average Booking</h3>
              <p className="text-sm text-black font-normal">Value per ride</p>
            </div>
          </div>
          <p className="text-2xl font-bold text-black" >
            ₹{(stats?.averageBookingValue || 0).toFixed(2)}
          </p>
        </div>

        <div className="border rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-2xl">🛣️</span>
            </div>
            <div>
              <h3 className="font-semibold text-black" >Total Routes</h3>
              <p className="text-sm text-black font-normal">Configured routes</p>
            </div>
          </div>
          <p className="text-2xl font-bold text-black" >
            {stats?.totalRoutes || 0}
          </p>
        </div>

        <div className="border rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-2xl">✅</span>
            </div>
            <div>
              <h3 className="font-semibold text-black" >Completed Rides</h3>
              <p className="text-sm text-black font-normal">Successfully completed</p>
            </div>
          </div>
          <p className="text-2xl font-bold text-black" >
            {stats?.completedBookings || 0}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Bookings */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-black" >Recent Bookings</h2>
              <Link
                href="/bookings"
                className="text-black hover:text-gray-600 transition-colors duration-200"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-4">
              {recentBookings.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-black font-normal">No recent bookings found.</p>
                </div>
              ) : (
                recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl border"
                    style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                          <span className="text-sm font-semibold" style={{ color: '#fef8dc' }}>
                            {booking.customer.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-black" >{booking.customer.name}</p>
                          <p className="text-sm text-black font-normal">{booking.customer.phone}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-black" >₹{booking.priceInr.toFixed(2)}</p>
                        <p className="text-sm text-black font-normal">
                          {new Date(booking.scheduledFor).toLocaleDateString('en-US')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        {(booking.pickupLocation || booking.dropoffLocation) && (
                          <div className="text-sm text-black font-normal">
                            <span className="font-bold">Route:</span> {booking.pickupLocation || 'Pickup'} → {booking.dropoffLocation || 'Dropoff'}
                          </div>
                        )}
                        <div className="text-sm text-black mt-1 font-normal">
                          <span className="font-bold">Passengers:</span> {booking.passengerCount} • <span className="font-bold">Payment:</span> {booking.paymentStatus}
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === 'completed' ? 'status-active' :
                          booking.status === 'pending' ? 'status-pending' :
                          booking.status === 'confirmed' ? 'status-active' :
                          'status-inactive'
                        }`}>
                          {booking.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="border rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-bold text-black mb-6" >Quick Actions</h2>
            <div className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 group"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200" style={{ backgroundColor: action.color, border: '1px solid #000' }}>
                    <span className="text-black text-xl">{action.icon}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-black" >{action.title}</p>
                    <p className="text-sm text-black font-normal">{action.description}</p>
                  </div>
            </Link>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="border rounded-2xl p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-bold text-black mb-6" >System Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-black font-normal">Database</span>
                <span className="status-active px-3 py-1 rounded-full text-xs font-semibold">
                  Online
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-black font-normal">API Services</span>
                <span className="status-active px-3 py-1 rounded-full text-xs font-semibold">
                  Healthy
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-black font-normal">Fleet Tracking</span>
                <span className="status-active px-3 py-1 rounded-full text-xs font-semibold">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
