"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { apiFetch } from "@/lib/api-client";

interface PremiumHeaderProps {
  onMenuClick: () => void;
}

interface HeaderStats {
  activeVehicles: number;
  todayBookings: number;
  todayRevenue: number;
  notifications: number;
}

interface SearchResult {
  id: string;
  type: 'vehicle' | 'driver' | 'booking';
  title: string;
  subtitle: string;
  href: string;
}

interface SearchResults {
  vehicles: SearchResult[];
  drivers: SearchResult[];
  bookings: SearchResult[];
}

export function PremiumHeader({ onMenuClick }: PremiumHeaderProps) {
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults>({
    vehicles: [],
    drivers: [],
    bookings: []
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<HeaderStats>({
    activeVehicles: 0,
    todayBookings: 0,
    todayRevenue: 0,
    notifications: 0,
  });

  useEffect(() => {
    const fetchHeaderStats = async () => {
      try {
        const [vehiclesRes, bookingsRes] = await Promise.all([
          apiFetch<{ data: any[] }>("/api/vehicles"),
          apiFetch<{ data: any[] }>("/api/bookings"),
        ]);

        const vehicles = vehiclesRes.data;
        const bookings = bookingsRes.data;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayBookings = bookings.filter(booking => 
          new Date(booking.scheduledFor) >= today
        );

        const todayRevenue = todayBookings.reduce((sum, booking) => sum + booking.priceInr, 0);
        
        // Calculate notifications (pending bookings + maintenance vehicles)
        const pendingBookings = bookings.filter(b => b.status === 'pending').length;
        const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
        const notifications = pendingBookings + maintenanceVehicles;

        setStats({
          activeVehicles: vehicles.filter(v => v.status === 'active').length,
          todayBookings: todayBookings.length,
          todayRevenue,
          notifications,
        });
      } catch (error) {
        console.error("Failed to fetch header stats:", error);
      }
    };

    fetchHeaderStats();
  }, []);

  // Search functionality
  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults({ vehicles: [], drivers: [], bookings: [] });
        setIsSearchOpen(false);
        return;
      }

      setSearchLoading(true);
      try {
        const [vehiclesRes, driversRes, bookingsRes] = await Promise.all([
          apiFetch<{ data: any[] }>("/api/vehicles"),
          apiFetch<{ data: any[] }>("/api/drivers"),
          apiFetch<{ data: any[] }>("/api/bookings")
        ]);

        const query = searchQuery.toLowerCase();
        
        // Filter vehicles
        const vehicles = vehiclesRes.data
          .filter((vehicle: any) => 
            vehicle.name?.toLowerCase().includes(query) ||
            vehicle.registrationNumber?.toLowerCase().includes(query) ||
            vehicle.color?.toLowerCase().includes(query)
          )
          .slice(0, 3)
          .map((vehicle: any) => ({
            id: vehicle.id,
            type: 'vehicle' as const,
            title: vehicle.name,
            subtitle: `${vehicle.registrationNumber} • ${vehicle.color}`,
            href: `/vehicles/${vehicle.id}`
          }));

        // Filter drivers
        const drivers = driversRes.data
          .filter((driver: any) => 
            driver.name?.toLowerCase().includes(query) ||
            driver.phone?.includes(query) ||
            driver.email?.toLowerCase().includes(query)
          )
          .slice(0, 3)
          .map((driver: any) => ({
            id: driver.id,
            type: 'driver' as const,
            title: driver.name,
            subtitle: `${driver.phone} • ${driver.email}`,
            href: `/drivers/${driver.id}`
          }));

        // Filter bookings
        const bookings = bookingsRes.data
          .filter((booking: any) => 
            booking.customer?.name?.toLowerCase().includes(query) ||
            booking.pickupLocation?.toLowerCase().includes(query) ||
            booking.dropoffLocation?.toLowerCase().includes(query) ||
            booking.status?.toLowerCase().includes(query)
          )
          .slice(0, 3)
          .map((booking: any) => ({
            id: booking.id,
            type: 'booking' as const,
            title: `${booking.customer?.name} - ${booking.status}`,
            subtitle: `${booking.pickupLocation} → ${booking.dropoffLocation}`,
            href: `/bookings/${booking.id}`
          }));

        setSearchResults({ vehicles, drivers, bookings });
        setIsSearchOpen(true);
      } catch (error) {
        console.error("Search error:", error);
        setSearchResults({ vehicles: [], drivers: [], bookings: [] });
      } finally {
        setSearchLoading(false);
      }
    };

    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchResultClick = (href: string) => {
    router.push(href);
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <header className="sticky top-0 z-40 shadow-sm border-b border-gray-200" style={{ backgroundColor: '#fffaf0' }}>
      <div className="flex items-center justify-between px-4 py-4 lg:px-6">
        {/* Left side - Menu button and title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg transition-colors duration-200"
            style={{ backgroundColor: '#f5f0e6', fontFamily: '"Georgia", "Times New Roman", Times, serif' }}
          >
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

        </div>

        {/* Center - Search bar */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full" ref={searchRef}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search vehicles, drivers, bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900"
              style={{ backgroundColor: '#f5f0e6', fontFamily: '"Georgia", "Times New Roman", Times, serif' }}
            />
            
            {/* Search Results Dropdown */}
            {isSearchOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 border border-gray-300 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto" style={{ backgroundColor: '#fffaf0' }}>
                {searchLoading ? (
                  <div className="p-4 text-center text-gray-500">
                    <div className="animate-spin w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-2"></div>
                    Searching...
                  </div>
                ) : (
                  <div className="py-2">
                    {/* Vehicles Section */}
                    {searchResults.vehicles.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                          Vehicles ({searchResults.vehicles.length})
                        </div>
                        {searchResults.vehicles.map((vehicle) => (
                          <button
                            key={vehicle.id}
                            onClick={() => handleSearchResultClick(vehicle.href)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{vehicle.title}</div>
                                <div className="text-sm text-gray-500">{vehicle.subtitle}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Drivers Section */}
                    {searchResults.drivers.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                          Drivers ({searchResults.drivers.length})
                        </div>
                        {searchResults.drivers.map((driver) => (
                          <button
                            key={driver.id}
                            onClick={() => handleSearchResultClick(driver.href)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{driver.title}</div>
                                <div className="text-sm text-gray-500">{driver.subtitle}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Bookings Section */}
                    {searchResults.bookings.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                          Bookings ({searchResults.bookings.length})
                        </div>
                        {searchResults.bookings.map((booking) => (
                          <button
                            key={booking.id}
                            onClick={() => handleSearchResultClick(booking.href)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{booking.title}</div>
                                <div className="text-sm text-gray-500">{booking.subtitle}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* No Results */}
                    {searchResults.vehicles.length === 0 && searchResults.drivers.length === 0 && searchResults.bookings.length === 0 && searchQuery.trim().length >= 2 && (
                      <div className="px-4 py-8 text-center text-gray-500">
                        <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        No results found for "{searchQuery}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right side - Notifications and profile */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button className="relative p-2 rounded-lg transition-colors duration-200" style={{ backgroundColor: '#f5f0e6', fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-5 5v-5zM4 19h6v-6H4v6z"
              />
            </svg>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-xs rounded-full flex items-center justify-center" style={{ color: '#fef8dc' }}>
              {stats.notifications}
            </span>
          </button>

          {/* Quick stats */}
          <div className="hidden lg:flex items-center gap-4 px-4 py-2 rounded-lg" style={{ backgroundColor: '#f5f0e6', fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
            <div className="text-center">
              <p className="text-xs font-normal text-gray-500">Active Fleet</p>
              <p className="text-sm font-bold text-gray-900">{stats.activeVehicles}</p>
            </div>
            <div className="w-px h-8 bg-gray-300"></div>
            <div className="text-center">
              <p className="text-xs font-normal text-gray-500">Today's Rides</p>
              <p className="text-sm font-bold text-gray-900">{stats.todayBookings}</p>
            </div>
            <div className="w-px h-8 bg-gray-300"></div>
            <div className="text-center">
              <p className="text-xs font-normal text-gray-500">Revenue</p>
              <p className="text-sm font-bold text-gray-900">
                {stats.todayRevenue >= 1000 
                  ? `₹${(stats.todayRevenue / 1000).toFixed(1)}K` 
                  : `₹${stats.todayRevenue}`
                }
              </p>
            </div>
          </div>

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 p-2 rounded-lg transition-colors duration-200"
              style={{ backgroundColor: '#f5f0e6', fontFamily: '"Georgia", "Times New Roman", Times, serif' }}
            >
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-sm font-semibold" style={{ color: '#fef8dc' }}>A</span>
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-semibold text-gray-900">Admin User</p>
                <p className="text-xs font-normal text-gray-500">Owner</p>
              </div>
              <svg
                className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Profile dropdown menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-64 border border-gray-300 rounded-xl shadow-xl z-50" style={{ backgroundColor: '#fffaf0' }}>
                <div className="p-4 border-b border-gray-300">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                      <span className="text-lg font-semibold" style={{ color: '#fef8dc' }}>A</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Admin User</p>
                      <p className="text-sm text-gray-500">admin@derataxi.com</p>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <button 
                    onClick={() => {
                      router.push('/profile');
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors duration-200"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Profile Settings
                  </button>
                  <button 
                    onClick={() => {
                      router.push('/settings');
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors duration-200"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                  </button>
                  <div className="border-t border-gray-300 my-2"></div>
                  <LogoutButton />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
