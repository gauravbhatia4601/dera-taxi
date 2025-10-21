"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api-client";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  department: string;
  joinDate: string;
  lastLogin: string;
}

interface ProfileResponse {
  data: UserProfile;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>({
    id: "",
    name: "Admin User",
    email: "admin@derataxi.com",
    phone: "+91 98765 43210",
    role: "Owner",
    company: "Dera Taxi",
    department: "Management",
    joinDate: "2024-01-15",
    lastLogin: new Date().toISOString(),
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setInitialLoading(true);
        const response = await apiFetch<ProfileResponse>("/api/profile");
        setProfile(response.data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile data");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiFetch<ProfileResponse, Partial<UserProfile>>("/api/profile", {
        method: "PUT",
        body: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          role: profile.role,
          company: profile.company,
          department: profile.department,
        }
      });
      
      setProfile(response.data);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError("Failed to save profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original values if needed
  };

  if (initialLoading) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </header>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-1/2 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-300 rounded"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-1/3 mb-6"></div>
                <div className="grid gap-4 md:grid-cols-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i}>
                      <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
                      <div className="h-10 bg-gray-300 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Profile Settings</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Manage your account information and preferences.
            </p>
            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
              <span className="text-white text-2xl font-semibold">{profile.name.charAt(0)}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Profile Overview</h2>
            
            <div className="text-center mb-6">
              <div className="w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#8b1000' }}>
                <span className="text-white text-3xl font-semibold">A</span>
              </div>
              <h3 className="text-lg font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{profile.name}</h3>
              <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>{profile.role}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Company:</span>
                <span className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{profile.company}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Department:</span>
                <span className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{profile.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Joined:</span>
                <span className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {new Date(profile.joinDate).toLocaleDateString('en-US')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Last Login:</span>
                <span className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  {new Date(profile.lastLogin).toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Account Information</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 text-sm font-semibold text-white rounded-full hover:opacity-90 transition-colors"
                  style={{ backgroundColor: '#8b1000' }}
                >
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 text-sm font-semibold text-black border rounded-full hover:bg-gray-100 transition-colors"
                    style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="px-4 py-2 text-sm font-semibold text-white rounded-full hover:opacity-90 transition-colors disabled:opacity-60"
                    style={{ backgroundColor: '#8b1000' }}
                  >
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Role
                </label>
                <select
                  value={profile.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                >
                  <option value="Owner">Owner</option>
                  <option value="Manager">Manager</option>
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Support">Support</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Company
                </label>
                <input
                  type="text"
                  value={profile.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Department
                </label>
                <input
                  type="text"
                  value={profile.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-lg text-black disabled:bg-gray-100"
                  style={{ borderColor: '#000', backgroundColor: isEditing ? '#fffaf0' : '#f5f5f5' }}
                />
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="rounded-2xl border p-6 mt-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <h2 className="text-xl font-bold text-black mb-4" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Security</h2>
            
            <div className="space-y-4">
              <button className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Change Password</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      Update your password for better security
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
