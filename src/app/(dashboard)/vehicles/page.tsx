"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

interface DocumentInfo {
  url: string;
  expiresOn?: string;
  notes?: string;
}

interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  seatCount: number;
  fuelType: string;
  color: string;
  pricePerKmInr: number;
  insuranceDocument: DocumentInfo;
  registrationDocument: DocumentInfo;
  vehicleImageUrl?: string;
  status: string;
  tags?: string[];
  gpsDeviceId?: string;
  lastServiceMileage?: number;
  lastServicedOn?: string;
  insuranceProvider?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface VehiclePayload extends Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "status" | "tags"> {
  status?: Vehicle["status"];
  tags?: string[];
}

interface VehicleResponse {
  data: Vehicle[];
}

interface VehicleSingleResponse {
  data: Vehicle;
}

const emptyDoc: DocumentInfo = { url: "" };

const defaultForm: VehiclePayload = {
  name: "",
  registrationNumber: "",
  seatCount: 4,
  fuelType: "petrol",
  color: "",
  pricePerKmInr: 0,
  insuranceDocument: { ...emptyDoc },
  registrationDocument: { ...emptyDoc },
  vehicleImageUrl: "",
  status: "active",
  tags: [],
  gpsDeviceId: "",
  lastServiceMileage: undefined,
  lastServicedOn: "",
  insuranceProvider: "",
  notes: "",
};

const fuelOptions = ["petrol", "diesel", "cng", "ev", "hybrid", "other"] as const;
const statusOptions = ["active", "maintenance", "retired"] as const;

export default function VehiclesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<VehiclePayload>(defaultForm);
  const [showNewVehicleForm, setShowNewVehicleForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get("status") || "");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Check if we're on the new vehicle route
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const isNewVehicleRoute = window.location.pathname === '/vehicles/new';
      if (isNewVehicleRoute) {
        setShowNewVehicleForm(true);
      }
    }
  }, []);

  const fetchVehicles = useMemo(
    () =>
      async function fetchList() {
        try {
          setLoading(true);
          const query = filterStatus ? `?status=${filterStatus}` : "";
          const response = await apiFetch<VehicleResponse>(`/api/vehicles${query}`);
          setVehicles(response.data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError("Failed to load vehicles");
        } finally {
          setLoading(false);
        }
      },
    [filterStatus],
  );

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewVehicleForm(false);
  };

  const handleNewVehicle = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewVehicleForm(true);
  };

  const handleChange = (field: keyof VehiclePayload, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDocumentChange = (
    doc: "insuranceDocument" | "registrationDocument",
    field: keyof DocumentInfo,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [doc]: {
        ...(prev[doc] ?? emptyDoc),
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
        seatCount: Number(form.seatCount),
        pricePerKmInr: Number(form.pricePerKmInr),
        lastServiceMileage:
          form.lastServiceMileage !== undefined && form.lastServiceMileage !== null && form.lastServiceMileage !== ("" as unknown)
            ? Number(form.lastServiceMileage)
            : undefined,
        tags: form.tags?.filter(Boolean),
      };

      let response: VehicleSingleResponse;
      if (editingId) {
        response = await apiFetch<VehicleSingleResponse, typeof payload>(
          `/api/vehicles/${editingId}`,
          { method: "PUT", body: payload },
        );
      } else {
        response = await apiFetch<VehicleSingleResponse, typeof payload>(
          "/api/vehicles",
          { method: "POST", body: payload },
        );
      }

      setVehicles((prev) => {
        const filtered = prev.filter((vehicle) => vehicle.id !== response.data.id);
        return [response.data, ...filtered];
      });
      resetForm();
      setError(null);
    } catch (err) {
      console.error(err);
      setError(editingId ? "Failed to update vehicle" : "Failed to create vehicle");
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    setForm({
      name: vehicle.name,
      registrationNumber: vehicle.registrationNumber,
      seatCount: vehicle.seatCount,
      fuelType: vehicle.fuelType,
      color: vehicle.color,
      pricePerKmInr: vehicle.pricePerKmInr,
      insuranceDocument: vehicle.insuranceDocument ?? { ...emptyDoc },
      registrationDocument: vehicle.registrationDocument ?? { ...emptyDoc },
      vehicleImageUrl: vehicle.vehicleImageUrl ?? "",
      status: vehicle.status,
      tags: vehicle.tags ?? [],
      gpsDeviceId: vehicle.gpsDeviceId ?? "",
      lastServiceMileage: vehicle.lastServiceMileage ?? undefined,
      lastServicedOn: vehicle.lastServicedOn ?? "",
      insuranceProvider: vehicle.insuranceProvider ?? "",
      notes: vehicle.notes ?? "",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this vehicle?");
    if (!confirmed) return;
    try {
      await apiFetch(`/api/vehicles/${id}`, { method: "DELETE" });
      setVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete vehicle");
    }
  };

  const handleRowClick = (vehicleId: string) => {
    router.push(`/vehicles/${vehicleId}`);
  };

  // Pagination logic
  const filteredVehicles = vehicles.filter(vehicle => 
    !filterStatus || vehicle.status === filterStatus
  );
  
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentVehicles = filteredVehicles.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#10b981'; // green
      case 'maintenance':
        return '#f59e0b'; // amber
      case 'retired':
        return '#6b7280'; // gray
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Vehicle Management</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Track every asset in the fleet, stay ahead of compliance, and set price bands per vehicle.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleNewVehicle}
              className="rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: '#8b1000' }}
            >
              + New Vehicle
            </button>
            <div className="hidden lg:flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicles.length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Total Vehicles</p>
              </div>
              <div className="w-px h-12" style={{ backgroundColor: '#000' }}></div>
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{vehicles.filter(v => v.status === 'active').length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Active</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {(showNewVehicleForm || editingId) && (
        <div className="flex flex-col gap-6 lg:flex-row">
          <form onSubmit={handleSubmit} className="flex-1 space-y-6 rounded-2xl p-6 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
                <span className="text-white text-lg">🚗</span>
              </div>
              <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                {editingId ? "Edit Vehicle" : "New Vehicle"}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Vehicle Name
                <input
                  required
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                  placeholder="Enter vehicle name"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Registration Number
                <input
                  required
                  value={form.registrationNumber}
                  onChange={(event) => handleChange("registrationNumber", event.target.value.toUpperCase())}
                  className="rounded-lg border px-3 py-2 uppercase tracking-wide text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Seat Count
                <input
                  type="number"
                  min={1}
                  required
                  value={form.seatCount}
                  onChange={(event) => handleChange("seatCount", Number(event.target.value))}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Fuel Type
                <select
                  value={form.fuelType}
                  onChange={(event) => handleChange("fuelType", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                >
                  {fuelOptions.map((fuel) => (
                    <option key={fuel} value={fuel}>
                      {fuel.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Colour
                <input
                  required
                  value={form.color}
                  onChange={(event) => handleChange("color", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Price per KM (INR)
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.pricePerKmInr}
                  onChange={(event) => handleChange("pricePerKmInr", Number(event.target.value))}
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
                Vehicle Image URL
                <input
                  value={form.vehicleImageUrl ?? ""}
                  onChange={(event) => handleChange("vehicleImageUrl", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                GPS Device ID
                <input
                  value={form.gpsDeviceId ?? ""}
                  onChange={(event) => handleChange("gpsDeviceId", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Insurance Provider
                <input
                  value={form.insuranceProvider ?? ""}
                  onChange={(event) => handleChange("insuranceProvider", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Last Service Mileage (km)
                <input
                  type="number"
                  min={0}
                  value={form.lastServiceMileage ?? ""}
                  onChange={(event) =>
                    handleChange("lastServiceMileage", event.target.value ? Number(event.target.value) : undefined)
                  }
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Last Serviced On
                <input
                  type="date"
                  value={form.lastServicedOn?.slice(0, 10) ?? ""}
                  onChange={(event) => handleChange("lastServicedOn", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black md:col-span-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Tags (comma separated)
                <input
                  value={form.tags?.join(", ") ?? ""}
                  onChange={(event) =>
                    handleChange(
                      "tags",
                      event.target.value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                    )
                  }
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Insurance Document URL
                <input
                  required
                  value={form.insuranceDocument?.url ?? ""}
                  onChange={(event) => handleDocumentChange("insuranceDocument", "url", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Insurance Expiry
                <input
                  type="date"
                  value={form.insuranceDocument?.expiresOn?.slice(0, 10) ?? ""}
                  onChange={(event) => handleDocumentChange("insuranceDocument", "expiresOn", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Registration Document URL
                <input
                  required
                  value={form.registrationDocument?.url ?? ""}
                  onChange={(event) => handleDocumentChange("registrationDocument", "url", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Registration Notes
                <input
                  value={form.registrationDocument?.notes ?? ""}
                  onChange={(event) => handleDocumentChange("registrationDocument", "notes", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-black"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-black md:col-span-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                Notes
                <textarea
                  value={form.notes ?? ""}
                  onChange={(event) => handleChange("notes", event.target.value)}
                  rows={3}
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
                {submitting ? "Saving..." : editingId ? "Update vehicle" : "Create vehicle"}
              </button>
              {(editingId || showNewVehicleForm) && (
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
              onClick={fetchVehicles}
              className="w-full rounded-full border px-4 py-2 text-sm font-semibold text-black transition hover:opacity-80"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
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
              <span className="text-white text-sm">🚙</span>
            </div>
            <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Vehicle List</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              {filteredVehicles.length} vehicles total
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
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-2xl">🚗</span>
            </div>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>No vehicles found</p>
            <p className="text-black text-sm" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Add your first vehicle to get started</p>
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
                        Vehicle
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Details
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Status
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Rate
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Documents
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentVehicles.map((vehicle, index) => (
                      <tr 
                        key={vehicle.id} 
                        className={`border-b hover:bg-gray-50 cursor-pointer transition-colors ${index === currentVehicles.length - 1 ? 'border-b-0' : ''}`}
                        style={{ borderColor: '#000' }}
                        onClick={() => handleRowClick(vehicle.id)}
                      >
                        <td className="py-4 px-6">
                          <div>
                            <div className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                              {vehicle.name}
                            </div>
                            <div className="text-xs text-black mt-1 font-mono" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              {vehicle.registrationNumber}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="space-y-1">
                            <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              <span className="font-bold">Seats:</span> {vehicle.seatCount}
                            </div>
                            <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              <span className="font-bold">Fuel:</span> {vehicle.fuelType.toUpperCase()}
                            </div>
                            <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              <span className="font-bold">Color:</span> {vehicle.color}
                            </div>
                            {vehicle.tags && vehicle.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {vehicle.tags.slice(0, 2).map((tag, tagIndex) => (
                                  <span key={tagIndex} className="px-2 py-1 text-xs rounded border" style={{ backgroundColor: '#fffaf0', borderColor: '#000', color: '#000' }}>
                                    {tag}
                                  </span>
                                ))}
                                {vehicle.tags.length > 2 && (
                                  <span className="px-2 py-1 text-xs text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                                    +{vehicle.tags.length - 2} more
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span 
                            className="inline-flex px-2 py-1 text-xs font-semibold rounded-full text-white uppercase"
                            style={{ backgroundColor: getStatusBadgeColor(vehicle.status) }}
                          >
                            {vehicle.status}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                            ₹{vehicle.pricePerKmInr.toFixed(2)}/km
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1">
                            {vehicle.insuranceDocument?.url && (
                              <a
                                href={vehicle.insuranceDocument.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-2 py-1 text-xs rounded border transition hover:opacity-80"
                                style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                              >
                                📄 Insurance
                              </a>
                            )}
                            {vehicle.registrationDocument?.url && (
                              <a
                                href={vehicle.registrationDocument.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-2 py-1 text-xs rounded border transition hover:opacity-80"
                                style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                              >
                                📋 Registration
                              </a>
                            )}
                            {vehicle.vehicleImageUrl && (
                              <a
                                href={vehicle.vehicleImageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-2 py-1 text-xs rounded border transition hover:opacity-80"
                                style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                              >
                                🖼️ Image
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent row click
                                beginEdit(vehicle);
                              }}
                              className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border transition hover:opacity-80"
                              style={{ borderColor: '#000', backgroundColor: '#fffaf0', color: '#000' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent row click
                                handleDelete(vehicle.id);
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
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredVehicles.length)} of {filteredVehicles.length} vehicles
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
