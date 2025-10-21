"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { PremiumHeader } from "@/components/premium-header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fffaf0' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-80">
        <PremiumHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-6 min-h-screen">
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
