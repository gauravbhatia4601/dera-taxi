"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import React, { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api-client";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
}

const baseNavigation: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "📊",
  },
  {
    href: "/vehicles",
    label: "Vehicle Management",
    icon: "🚗",
    children: [
      { href: "/vehicles", label: "All Vehicles", icon: "🚙" },
    //   { href: "/vehicles/new", label: "New Vehicle", icon: "➕" },
    //   { href: "/vehicles?status=active", label: "Active Fleet", icon: "✅" },
    //   { href: "/vehicles?status=maintenance", label: "Maintenance", icon: "🔧" },
    ],
  },
  {
    href: "/drivers",
    label: "Driver Operations",
    icon: "👨‍💼",
    children: [
      { href: "/drivers", label: "All Drivers", icon: "👥" },
    //   { href: "/drivers/new", label: "New Driver", icon: "➕" },
    //   { href: "/drivers?status=active", label: "Active Drivers", icon: "🟢" },
    //   { href: "/drivers?status=inactive", label: "Inactive Drivers", icon: "🔴" },
    ],
  },
  {
    href: "/routes",
    label: "Route Management",
    icon: "🛣️",
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: "📅",
    badge: 0, // Will be updated dynamically
    children: [
      { href: "/bookings", label: "All Bookings", icon: "📋" },
    //   { href: "/bookings?status=pending", label: "Pending", icon: "⏳" },
    //   { href: "/bookings?status=confirmed", label: "Confirmed", icon: "✅" },
    //   { href: "/bookings?status=en_route", label: "En Route", icon: "🚗" },
    //   { href: "/bookings?status=completed", label: "Completed", icon: "🎉" },
    ],
  },
  {
    href: "/customers",
    label: "Customer CRM",
    icon: "👥",
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [activeBookingsCount, setActiveBookingsCount] = useState(0);

  // Fetch active bookings count
  useEffect(() => {
    const fetchActiveBookings = async () => {
      try {
        const response = await apiFetch<{ data: any[] }>("/api/bookings");
        const bookings = response.data;
        
        // Count active bookings (pending, confirmed, en_route)
        const activeBookings = bookings.filter(booking => 
          ['pending', 'confirmed', 'en_route'].includes(booking.status)
        );
        
        setActiveBookingsCount(activeBookings.length);
      } catch (error) {
        console.error("Failed to fetch active bookings count:", error);
        setActiveBookingsCount(0);
      }
    };

    fetchActiveBookings();
  }, []);

  // Create navigation with dynamic booking count
  const navigation = baseNavigation.map(item => {
    if (item.href === "/bookings") {
      return {
        ...item,
        badge: activeBookingsCount
      };
    }
    return item;
  });

  // Auto-expand parent items when child items are active
  React.useEffect(() => {
    const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    
    const newExpandedItems: string[] = [];
    navigation.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some((child) => child.href === currentUrl);
        if (hasActiveChild) {
          newExpandedItems.push(item.href);
        }
      }
    });
    
    // Only update if there are changes to prevent infinite loops
    if (JSON.stringify(newExpandedItems.sort()) !== JSON.stringify(expandedItems.sort())) {
      setExpandedItems(newExpandedItems);
    }
  }, [pathname, searchParams]);

  const toggleExpanded = (href: string) => {
    setExpandedItems(prev => {
      // If the clicked item is already expanded, collapse it
      if (prev.includes(href)) {
        return prev.filter(item => item !== href);
      }
      // Otherwise, close all others and open only this one
      return [href];
    });
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    
    // For URLs with query parameters, we need exact matching
    if (href.includes('?')) {
      const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      return currentUrl === href;
    }
    
    // For base URLs without query parameters, use startsWith
    return pathname?.startsWith(href);
  };

  const NavItemComponent = ({ item, level = 0 }: { item: NavItem; level?: number }) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.href);
    const active = isActive(item.href);

    const handleClick = (e: React.MouseEvent) => {
      if (hasChildren) {
        e.preventDefault();
        toggleExpanded(item.href);
      } else {
        onClose();
      }
    };

    return (
      <div>
        <Link
          href={item.href}
          className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 cursor-pointer ${
            level > 0 ? "ml-6" : ""
          } ${
            active
              ? "text-white shadow-sm"
              : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
          }`}
          style={{ 
            backgroundColor: active ? '#8b1000' : 'transparent',
            fontFamily: '"Georgia", "Times New Roman", Times, serif !important'
          }}
          onClick={handleClick}
        >
          <div className="flex items-center gap-3 flex-1">
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && (
              <span className="ml-auto bg-yellow-500 text-xs px-2 py-1 rounded-full" style={{ color: '#fef8dc' }}>
                {item.badge}
              </span>
            )}
          </div>
          {hasChildren && (
            <div
              className={`p-1 rounded transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              } ${active ? "text-white" : "text-gray-400 hover:text-gray-600"}`}
            >
              <svg
                className="w-4 h-4"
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
            </div>
          )}
        </Link>
        {hasChildren && isExpanded && (
          <div className="mt-2 space-y-1">
            {item.children!.map((child) => (
              <NavItemComponent key={child.href} item={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-16 lg:top-0 left-0 bottom-0 z-40 w-80 shadow-lg transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ backgroundColor: '#fffaf0', fontFamily: '"Georgia", "Times New Roman", Times, serif !important' }}
      >
        <div className="flex flex-col h-full">
          {/* Header - only show on desktop */}
          <div className="hidden lg:flex items-center justify-center px-6 py-6" style={{ backgroundColor: '#fffaf0', fontFamily: '"Georgia", "Times New Roman", Times, serif !important' }}>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Dera Taxi</h1>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-6 space-y-1 overflow-y-auto" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif !important' }}>
            {navigation.map((item) => (
              <NavItemComponent key={item.href} item={item} />
            ))}
          </nav>

        </div>
      </div>
    </>
  );
}
