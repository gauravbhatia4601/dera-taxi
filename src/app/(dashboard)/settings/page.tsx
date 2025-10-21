"use client";

import { useState } from "react";

interface AppSettings {
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  currency: string;
  timezone: string;
  language: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  booking: {
    autoConfirm: boolean;
    requirePayment: boolean;
    allowCancellation: boolean;
  };
  driver: {
    autoAssign: boolean;
    requireApproval: boolean;
    maxBookings: number;
  };
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    companyName: "Dera Taxi",
    companyEmail: "info@derataxi.com",
    companyPhone: "+91 98765 43210",
    companyAddress: "123 Business District, New Delhi, India",
    currency: "INR",
    timezone: "Asia/Kolkata",
    language: "en",
    notifications: {
      email: true,
      sms: true,
      push: false,
    },
    booking: {
      autoConfirm: false,
      requirePayment: true,
      allowCancellation: true,
    },
    driver: {
      autoAssign: true,
      requireApproval: false,
      maxBookings: 10,
    },
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setSettings(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof AppSettings],
          [child]: value,
        },
      }));
    } else {
      setSettings(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(false);
  };

  const tabs = [
    { id: "general", label: "General", icon: "⚙️" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "booking", label: "Booking", icon: "📅" },
    { id: "driver", label: "Driver", icon: "👨‍💼" },
  ];

  return (
    <div className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Settings</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Configure your application preferences and system settings.
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-3 text-sm font-semibold text-white rounded-full hover:opacity-90 transition-colors disabled:opacity-60"
            style={{ backgroundColor: '#8b1000' }}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border p-4" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'text-white'
                      : 'text-black hover:bg-gray-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === tab.id ? '#8b1000' : 'transparent',
                    fontFamily: '"Georgia", "Times New Roman", Times, serif'
                  }}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* General Settings */}
          {activeTab === "general" && (
            <div className="space-y-6">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
                <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Company Information</h2>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Company Email
                    </label>
                    <input
                      type="email"
                      value={settings.companyEmail}
                      onChange={(e) => handleInputChange('companyEmail', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Company Phone
                    </label>
                    <input
                      type="tel"
                      value={settings.companyPhone}
                      onChange={(e) => handleInputChange('companyPhone', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Currency
                    </label>
                    <select
                      value={settings.currency}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    >
                      <option value="INR">Indian Rupee (₹)</option>
                      <option value="USD">US Dollar ($)</option>
                      <option value="EUR">Euro (€)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Timezone
                    </label>
                    <select
                      value={settings.timezone}
                      onChange={(e) => handleInputChange('timezone', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      Language
                    </label>
                    <select
                      value={settings.language}
                      onChange={(e) => handleInputChange('language', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-black"
                      style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                    >
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="bn">Bengali</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                    Company Address
                  </label>
                  <textarea
                    value={settings.companyAddress}
                    onChange={(e) => handleInputChange('companyAddress', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg text-black"
                    style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === "notifications" && (
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Notification Preferences</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Email Notifications</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Receive booking updates and system alerts via email
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.email}
                      onChange={(e) => handleInputChange('notifications.email', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>SMS Notifications</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Get instant SMS alerts for urgent updates
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.sms}
                      onChange={(e) => handleInputChange('notifications.sms', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Push Notifications</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Receive browser push notifications
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.push}
                      onChange={(e) => handleInputChange('notifications.push', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Booking Settings */}
          {activeTab === "booking" && (
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Configuration</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Auto-Confirm Bookings</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Automatically confirm bookings without manual approval
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.booking.autoConfirm}
                      onChange={(e) => handleInputChange('booking.autoConfirm', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Require Payment</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Require payment confirmation before booking completion
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.booking.requirePayment}
                      onChange={(e) => handleInputChange('booking.requirePayment', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Allow Cancellation</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Allow customers to cancel their bookings
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.booking.allowCancellation}
                      onChange={(e) => handleInputChange('booking.allowCancellation', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Driver Settings */}
          {activeTab === "driver" && (
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Driver Management</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Auto-Assign Drivers</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Automatically assign available drivers to bookings
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.driver.autoAssign}
                      onChange={(e) => handleInputChange('driver.autoAssign', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Require Driver Approval</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Require manual approval for new driver registrations
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.driver.requireApproval}
                      onChange={(e) => handleInputChange('driver.requireApproval', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="p-4 border rounded-lg" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Maximum Bookings per Driver</h3>
                  </div>
                  <p className="text-sm text-black mb-3" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                    Set the maximum number of bookings a driver can handle per day
                  </p>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={settings.driver.maxBookings}
                    onChange={(e) => handleInputChange('driver.maxBookings', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-black"
                    style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
