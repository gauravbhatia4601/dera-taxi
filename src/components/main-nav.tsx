"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/vehicles", label: "Vehicles" },
  { href: "/drivers", label: "Drivers" },
  { href: "/routes", label: "Routes" },
  { href: "/bookings", label: "Bookings" },
  { href: "/customers", label: "Customers" },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-300">
      {links.map((link) => {
        const isActive = pathname?.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-2 transition hover:text-emerald-300 ${
              isActive ? "bg-slate-800 text-emerald-300" : "bg-slate-900/60"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
