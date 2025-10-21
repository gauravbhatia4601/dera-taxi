"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

interface DocumentInfo {
  url: string;
  expiresOn?: string;
  notes?: string;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  licenseNumber: string;
  licenseExpiry?: string;
  profilePhotoUrl?: string;
  idProof: DocumentInfo;
  address: string;
  status: "active" | "inactive" | "suspended";
  assignedVehicleIds: string[];
  onboarding: {
    backgroundCheckCleared: boolean;
    trainingComplete: boolean;
    contractSignedOn?: string;
  };
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface DriverPayload
  extends Omit<Driver, "id" | "createdAt" | "updatedAt" | "status" | "assignedVehicleIds" | "onboarding"> {
  status?: Driver["status"];
  assignedVehicleIds?: string[];
  onboarding?: Driver["onboarding"];
}

interface DriverResponse {
  data: Driver[];
}

interface DriverSingleResponse {
  data: Driver;
}

interface VehicleOption {
  id: string;
  name: string;
  registrationNumber: string;
}

interface VehiclesResponse {
  data: VehicleOption[];
}

const statusOptions: Driver["status"][] = ["active", "inactive", "suspended"];

const defaultForm: DriverPayload = {
  name: "",
  phone: "",
  email: "",
  licenseNumber: "",
  licenseExpiry: "",
  profilePhotoUrl: "",
  idProof: { url: "" },
  address: "",
  status: "active",
  assignedVehicleIds: [],
  onboarding: {
    backgroundCheckCleared: false,
    trainingComplete: false,
    contractSignedOn: "",
  },
  notes: "",
};

export default function DriversPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get("status") || "");
  const [form, setForm] = useState<DriverPayload>(defaultForm);
  const [showNewDriverForm, setShowNewDriverForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Check if we're on the new driver route
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const isNewDriverRoute = window.location.pathname === '/drivers/new';
      if (isNewDriverRoute) {
        setShowNewDriverForm(true);
      }
    }
  }, []);

  const fetchDrivers = useMemo(
    () =>
      async function load() {
        setLoading(true);
        try {
          const query = filterStatus ? `?status=${filterStatus}` : "";
          const response = await apiFetch<DriverResponse>(`/api/drivers${query}`);
          setDrivers(response.data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError("Failed to load drivers");
        } finally {
          setLoading(false);
        }
      },
    [filterStatus],
  );

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  useEffect(() => {
    async function loadVehicles() {
      try {
        const response = await apiFetch<VehiclesResponse>("/api/vehicles");
        setVehicles(response.data);
      } catch (err) {
        console.error("Failed to load vehicles", err);
      }
    }
    loadVehicles();
  }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewDriverForm(false);
  };

  const handleNewDriver = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewDriverForm(true);
  };

  const handleChange = (field: keyof DriverPayload, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleOnboardingChange = (field: keyof Driver["onboarding"], value: unknown) => {
    setForm((prev) => ({
      ...prev,
      onboarding: {
        ...(prev.onboarding ?? defaultForm.onboarding),
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        assignedVehicleIds: form.assignedVehicleIds?.filter(Boolean),
        onboarding: {
          backgroundCheckCleared: Boolean(form.onboarding?.backgroundCheckCleared),
          trainingComplete: Boolean(form.onboarding?.trainingComplete),
          contractSignedOn: form.onboarding?.contractSignedOn || undefined,
        },
      };

      let response: DriverSingleResponse;
      if (editingId) {
        response = await apiFetch<DriverSingleResponse, typeof payload>(
          `/api/drivers/${editingId}`,
          { method: "PUT", body: payload },
        );
      } else {
        response = await apiFetch<DriverSingleResponse, typeof payload>(
          "/api/drivers",
          { method: "POST", body: payload },
        );
      }

      setDrivers((prev) => {
        const filtered = prev.filter((driver) => driver.id !== response.data.id);
        return [response.data, ...filtered];
      });
      resetForm();
      setError(null);
    } catch (err) {
      console.error(err);
      setError(editingId ? "Failed to update driver" : "Failed to create driver");
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (driver: Driver) => {
    setEditingId(driver.id);
    setForm({
      name: driver.name,
      phone: driver.phone,
      email: driver.email ?? "",
      licenseNumber: driver.licenseNumber,
      licenseExpiry: driver.licenseExpiry ?? "",
      profilePhotoUrl: driver.profilePhotoUrl ?? "",
      idProof: driver.idProof ?? { url: "" },
      address: driver.address,
      status: driver.status,
      assignedVehicleIds: driver.assignedVehicleIds ?? [],
      onboarding: {
        backgroundCheckCleared: driver.onboarding?.backgroundCheckCleared ?? false,
        trainingComplete: driver.onboarding?.trainingComplete ?? false,
        contractSignedOn: driver.onboarding?.contractSignedOn ?? "",
      },
      notes: driver.notes ?? "",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Remove this driver profile?");
    if (!confirmed) return;
    try {
      await apiFetch(`/api/drivers/${id}`, { method: "DELETE" });
      setDrivers((prev) => prev.filter((driver) => driver.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete driver");
    }
  };

  const handleRowClick = (driverId: string) => {
    router.push(`/drivers/${driverId}`);
  };

  const handleVehicleSelection = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(event.target.selectedOptions).map((option) => option.value);
    handleChange("assignedVehicleIds", values);
  };

  // Pagination logic
  const filteredDrivers = drivers.filter(driver => 
    !filterStatus || driver.status === filterStatus
  );
  
  const totalPages = Math.ceil(filteredDrivers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentDrivers = filteredDrivers.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#10b981'; // green
      case 'inactive':
        return '#6b7280'; // gray
      case 'suspended':
        return '#ef4444'; // red
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Driver Management</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Onboard, assign vehicles, and track compliance for every driver serving Dera Taxi riders.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleNewDriver}
              className="rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: '#8b1000' }}
            >
              + New Driver
            </button>
            <div className="hidden lg:flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{drivers.length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Total Drivers</p>
              </div>
              <div className="w-px h-12" style={{ backgroundColor: '#000' }}></div>
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{drivers.filter(d => d.status === 'active').length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Active</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {(showNewDriverForm || editingId) && (
        <div className="flex flex-col gap-6 lg:flex-row">
          <form onSubmit={handleSubmit} className="flex-1 space-y-6 rounded-2xl p-6 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
                <span className="text-white text-lg">👨‍💼</span>
              </div>
              <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                {editingId ? "Edit Driver" : "New Driver"}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Name
                <input
                  required
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Phone
                <input
                  required
                  value={form.phone}
                  onChange={(event) => handleChange("phone", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Email
                <input
                  type="email"
                  value={form.email ?? ""}
                  onChange={(event) => handleChange("email", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Address
                <input
                  required
                  value={form.address}
                  onChange={(event) => handleChange("address", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                License Number
                <input
                  required
                  value={form.licenseNumber}
                  onChange={(event) => handleChange("licenseNumber", event.target.value.toUpperCase())}
                  className="rounded-lg border px-3 py-2 uppercase tracking-wide text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                License Expiry
                <input
                  type="date"
                  value={form.licenseExpiry?.slice(0, 10) ?? ""}
                  onChange={(event) => handleChange("licenseExpiry", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Profile Photo URL
                <input
                  value={form.profilePhotoUrl ?? ""}
                  onChange={(event) => handleChange("profilePhotoUrl", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                ID Proof URL
                <input
                  required
                  value={form.idProof?.url ?? ""}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      idProof: {
                        ...(prev.idProof ?? { url: "" }),
                        url: event.target.value,
                      },
                    }))
                  }
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                ID Proof Notes
                <input
                  value={form.idProof?.notes ?? ""}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      idProof: {
                        ...(prev.idProof ?? { url: "" }),
                        notes: event.target.value,
                      },
                    }))
                  }
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Status
                <select
                  value={form.status}
                  onChange={(event) => handleChange("status", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Assigned Vehicles
                <select
                  multiple
                  value={form.assignedVehicleIds ?? []}
                  onChange={handleVehicleSelection}
                  className="h-32 rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                >
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name} — {vehicle.registrationNumber}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Hold Cmd/Ctrl to select multiple vehicles.</span>
              </label>
              <div className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                <span className="font-bold">Onboarding</span>
                <label className="flex items-center gap-2 text-xs text-black">
                  <input
                    type="checkbox"
                    checked={Boolean(form.onboarding?.backgroundCheckCleared)}
                    onChange={(event) => handleOnboardingChange("backgroundCheckCleared", event.target.checked)}
                  />
                  Background check cleared
                </label>
                <label className="flex items-center gap-2 text-xs text-black">
                  <input
                    type="checkbox"
                    checked={Boolean(form.onboarding?.trainingComplete)}
                    onChange={(event) => handleOnboardingChange("trainingComplete", event.target.checked)}
                  />
                  Training complete
                </label>
                <label className="flex flex-col gap-2 text-xs text-black">
                  Contract signed on
                  <input
                    type="date"
                    value={form.onboarding?.contractSignedOn?.slice(0, 10) ?? ""}
                    onChange={(event) => handleOnboardingChange("contractSignedOn", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                    style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                  />
                </label>
              </div>
              <label className="md:col-span-2 flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Notes
                <textarea
                  rows={3}
                  value={form.notes ?? ""}
                  onChange={(event) => handleChange("notes", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full px-5 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
                style={{ backgroundColor: '#8b1000' }}
              >
                {submitting ? "Saving..." : editingId ? "Update driver" : "Create driver"}
              </button>
              {(editingId || showNewDriverForm) && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border px-5 py-2 text-sm font-semibold text-black transition hover:opacity-80"
                  style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                >
                  Cancel
                </button>
              )}
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </form>

          <aside className="w-full max-w-sm space-y-4 rounded-2xl border p-6" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
            <h3 className="text-lg font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Filters</h3>
            <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Status
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
              >
                <option value="">All</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={fetchDrivers}
              className="w-full rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
            >
              Refresh list
            </button>
          </aside>
        </div>
      )}

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
              <span className="text-white text-sm">👥</span>
            </div>
            <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Driver List</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              {filteredDrivers.length} drivers total
            </span>
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-32 rounded-2xl"></div>
            <div className="skeleton h-32 rounded-2xl"></div>
            <div className="skeleton h-32 rounded-2xl"></div>
          </div>
        ) : filteredDrivers.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-black text-2xl">👨‍💼</span>
            </div>
            <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>No drivers found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Table */}
            <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b" style={{ borderColor: '#000' }}>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Driver
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Contact
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        License
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Status
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Vehicles
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentDrivers.map((driver, index) => (
                      <tr 
                        key={driver.id} 
                        className={`border-b hover:bg-gray-50 cursor-pointer transition-colors ${index === currentDrivers.length - 1 ? 'border-b-0' : ''}`}
                        style={{ borderColor: '#000' }}
                        onClick={() => handleRowClick(driver.id)}
                      >
                        <td className="py-4 px-6">
                          <div>
                            <div className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                              {driver.name}
                            </div>
                            <div className="text-xs text-black mt-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              {driver.address}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div>
                            <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              {driver.phone}
                            </div>
                            {driver.email && (
                              <div className="text-xs text-black mt-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                                {driver.email}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div>
                            <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              {driver.licenseNumber}
                            </div>
                            {driver.licenseExpiry && (
                              <div className="text-xs text-black mt-1" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                                Expires: {driver.licenseExpiry.slice(0, 10)}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span 
                            className="inline-flex px-2 py-1 text-xs font-semibold rounded-full text-white uppercase"
                            style={{ backgroundColor: getStatusBadgeColor(driver.status) }}
                          >
                            {driver.status}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                            {driver.assignedVehicleIds.length > 0
                              ? `${driver.assignedVehicleIds.length} assigned`
                              : "None assigned"}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            {driver.idProof?.url && (
                              <a
                                href={driver.idProof.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border transition hover:opacity-80"
                                style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                              >
                                ID Proof
                              </a>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent row click
                                beginEdit(driver);
                              }}
                              className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border transition hover:opacity-80"
                              style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent row click
                                handleDelete(driver.id);
                              }}
                              className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white transition hover:opacity-80"
                              style={{ backgroundColor: '#dc2626' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredDrivers.length)} of {filteredDrivers.length} drivers
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                  >
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-1 text-sm border rounded-lg transition ${
                          page === currentPage 
                            ? 'text-white' 
                            : 'text-black'
                        }`}
                        style={{
                          borderColor: '#000',
                          backgroundColor: page === currentPage ? '#8b1000' : '#fffaf0',
                          color: page === currentPage ? '#fff' : '#000'
                        }}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
