"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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

interface BookingPayload
  extends Omit<Booking, "id" | "createdAt" | "updatedAt" | "driverId" | "vehicleId" | "routeId" | "scheduledFor" | "status"> {
  driverId: string;
  vehicleId: string;
  routeId: string;
  scheduledFor: string;
  status?: Booking["status"];
}

interface BookingResponse {
  data: Booking[];
}

interface BookingSingleResponse {
  data: Booking;
}

interface VehicleOption {
  id: string;
  name: string;
  registrationNumber: string;
}

interface DriverOption {
  id: string;
  name: string;
  phone: string;
}

interface RouteOption {
  id: string;
  name: string;
  origin: string;
  destination: string;
}

const bookingStatusOptions: Booking["status"][] = [
  "pending",
  "confirmed",
  "en_route",
  "completed",
  "cancelled",
  "no_show",
];

const paymentStatusOptions: Booking["paymentStatus"][] = [
  "unpaid",
  "pending",
  "paid",
  "refunded",
];

const paymentMethodOptions: NonNullable<Booking["paymentMethod"]>[] = [
  "cash",
  "upi",
  "card",
  "wallet",
  "invoice",
];

const defaultForm: BookingPayload = {
  driverId: "",
  vehicleId: "",
  routeId: "",
  customer: {
    name: "",
    phone: "",
    email: "",
    company: "",
    notes: "",
  },
  passengerCount: 1,
  scheduledFor: "",
  pickupLocation: "",
  dropoffLocation: "",
  status: "pending",
  priceInr: 0,
  adjustmentReason: "",
  paymentStatus: "unpaid",
  paymentMethod: "cash",
  invoiceNumber: "",
  specialInstructions: "",
  createdBy: "",
  metadata: undefined,
};

export default function BookingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get("status") || "");
  const [filterDriver, setFilterDriver] = useState<string>(searchParams.get("driverId") || "");
  const [filterVehicle, setFilterVehicle] = useState<string>(searchParams.get("vehicleId") || "");
  const [filterFrom, setFilterFrom] = useState<string>(searchParams.get("from") || "");
  const [filterTo, setFilterTo] = useState<string>(searchParams.get("to") || "");
  const [form, setForm] = useState<BookingPayload>(defaultForm);
  const [showNewBookingForm, setShowNewBookingForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBookings = useMemo(
    () =>
      async function load() {
        setLoading(true);
        try {
          const params = new URLSearchParams();
          if (filterStatus) params.append("status", filterStatus);
          if (filterDriver) params.append("driverId", filterDriver);
          if (filterVehicle) params.append("vehicleId", filterVehicle);
          if (filterFrom) params.append("from", new Date(filterFrom).toISOString());
          if (filterTo) params.append("to", new Date(filterTo).toISOString());

          const query = params.toString() ? `?${params.toString()}` : "";
          const response = await apiFetch<BookingResponse>(`/api/bookings${query}`);
          setBookings(response.data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError("Failed to load bookings");
        } finally {
          setLoading(false);
        }
      },
    [filterDriver, filterFrom, filterStatus, filterTo, filterVehicle],
  );

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    async function loadDependencies() {
      try {
        const [driversRes, vehiclesRes, routesRes] = await Promise.all([
          apiFetch<{ data: DriverOption[] }>("/api/drivers"),
          apiFetch<{ data: VehicleOption[] }>("/api/vehicles"),
          apiFetch<{ data: RouteOption[] }>("/api/routes"),
        ]);
        setDrivers(driversRes.data);
        setVehicles(vehiclesRes.data);
        setRoutes(routesRes.data);
      } catch (err) {
        console.error("Failed to load dependencies", err);
      }
    }
    loadDependencies();
  }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewBookingForm(false);
  };

  const handleNewBooking = () => {
    setForm(defaultForm);
    setEditingId(null);
    setShowNewBookingForm(true);
  };

  const handleChange = (field: keyof BookingPayload, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCustomerChange = (field: keyof BookingCustomer, value: string) => {
    setForm((prev) => ({
      ...prev,
      customer: {
        ...(prev.customer ?? defaultForm.customer),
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
        passengerCount: Number(form.passengerCount),
        priceInr: Number(form.priceInr),
        scheduledFor: new Date(form.scheduledFor).toISOString(),
        customer: {
          ...form.customer,
          email: form.customer.email || undefined,
          company: form.customer.company || undefined,
          notes: form.customer.notes || undefined,
        },
        pickupLocation: form.pickupLocation || undefined,
        dropoffLocation: form.dropoffLocation || undefined,
        adjustmentReason: form.adjustmentReason || undefined,
        paymentMethod: form.paymentMethod || undefined,
        invoiceNumber: form.invoiceNumber || undefined,
        specialInstructions: form.specialInstructions || undefined,
        createdBy: form.createdBy || undefined,
      };

      let response: BookingSingleResponse;
      if (editingId) {
        response = await apiFetch<BookingSingleResponse, typeof payload>(
          `/api/bookings/${editingId}`,
          { method: "PUT", body: payload },
        );
      } else {
        response = await apiFetch<BookingSingleResponse, typeof payload>(
          "/api/bookings",
          { method: "POST", body: payload },
        );
      }

      setBookings((prev) => {
        const filtered = prev.filter((booking) => booking.id !== response.data.id);
        return [response.data, ...filtered];
      });
      resetForm();
      setError(null);
    } catch (err) {
      console.error(err);
      setError(editingId ? "Failed to update booking" : "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (booking: Booking) => {
    setEditingId(booking.id);
    setForm({
      driverId: booking.driverId,
      vehicleId: booking.vehicleId,
      routeId: booking.routeId,
      customer: {
        name: booking.customer.name,
        phone: booking.customer.phone,
        email: booking.customer.email ?? "",
        company: booking.customer.company ?? "",
        notes: booking.customer.notes ?? "",
      },
      passengerCount: booking.passengerCount,
      scheduledFor: booking.scheduledFor,
      pickupLocation: booking.pickupLocation ?? "",
      dropoffLocation: booking.dropoffLocation ?? "",
      status: booking.status,
      priceInr: booking.priceInr,
      adjustmentReason: booking.adjustmentReason ?? "",
      paymentStatus: booking.paymentStatus,
      paymentMethod: booking.paymentMethod ?? "cash",
      invoiceNumber: booking.invoiceNumber ?? "",
      specialInstructions: booking.specialInstructions ?? "",
      createdBy: booking.createdBy ?? "",
      metadata: booking.metadata,
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this booking?");
    if (!confirmed) return;
    try {
      await apiFetch(`/api/bookings/${id}`, { method: "DELETE" });
      setBookings((prev) => prev.filter((booking) => booking.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete booking");
    }
  };

  const handleQuickUpdate = async (
    id: string,
    updates: Partial<Pick<BookingPayload, "status" | "priceInr" | "adjustmentReason" | "paymentStatus" | "paymentMethod">>,
  ) => {
    try {
      await apiFetch<BookingSingleResponse, typeof updates>(`/api/bookings/${id}`, {
        method: "PUT",
        body: updates,
      });
      fetchBookings();
    } catch (err) {
      console.error(err);
      setError("Failed to update booking");
    }
  };

  const findDriverName = (id: string) => drivers.find((driver) => driver.id === id)?.name ?? "Unknown";
  const findVehicleName = (id: string) =>
    vehicles.find((vehicle) => vehicle.id === id)?.registrationNumber ?? "Unknown";
  const findRouteName = (id: string) => routes.find((route) => route.id === id)?.name ?? "Unknown";

  const handleRowClick = (bookingId: string) => {
    router.push(`/bookings/${bookingId}`);
  };

  return (
    <div className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Booking Management</h1>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              Coordinate rides, change statuses in real time, and reconcile fares against approved routes.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleNewBooking}
              className="rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: '#8b1000' }}
            >
              + New Booking
            </button>
            <div className="hidden lg:flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{bookings.length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Total Bookings</p>
              </div>
              <div className="w-px h-12" style={{ backgroundColor: '#000' }}></div>
              <div className="text-center">
                <p className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{bookings.filter(b => b.status === 'completed').length}</p>
                <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Completed</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {(showNewBookingForm || editingId) && (
        <div className="flex flex-col gap-6 lg:flex-row">
          <form onSubmit={handleSubmit} className="flex-1 space-y-6 rounded-2xl p-6 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#8b1000' }}>
              <span className="text-white text-lg">📅</span>
            </div>
            <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              {editingId ? "Edit Booking" : "New Booking"}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              Driver
              <select
                required
                value={form.driverId}
                onChange={(event) => handleChange("driverId", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                <option value="">Select driver</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} ({driver.phone})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Vehicle
              <select
                required
                value={form.vehicleId}
                onChange={(event) => handleChange("vehicleId", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                <option value="">Select vehicle</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber} — {vehicle.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Route
              <select
                required
                value={form.routeId}
                onChange={(event) => handleChange("routeId", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                <option value="">Select route</option>
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.name} ({route.origin} → {route.destination})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Scheduled For
              <input
                type="datetime-local"
                required
                value={form.scheduledFor ? form.scheduledFor.slice(0, 16) : ""}
                onChange={(event) => handleChange("scheduledFor", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Passenger Count
              <input
                type="number"
                min={1}
                required
                value={form.passengerCount}
                onChange={(event) => handleChange("passengerCount", Number(event.target.value))}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Status
              <select
                value={form.status}
                onChange={(event) => handleChange("status", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                {bookingStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Fare (₹)
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.priceInr}
                onChange={(event) => handleChange("priceInr", Number(event.target.value))}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Payment Status
              <select
                value={form.paymentStatus}
                onChange={(event) => handleChange("paymentStatus", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                {paymentStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Payment Method
              <select
                value={form.paymentMethod ?? ""}
                onChange={(event) => handleChange("paymentMethod", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                <option value="">Select</option>
                {paymentMethodOptions.map((method) => (
                  <option key={method} value={method}>
                    {method.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Pickup Location
              <input
                value={form.pickupLocation ?? ""}
                onChange={(event) => handleChange("pickupLocation", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Drop-off Location
              <input
                value={form.dropoffLocation ?? ""}
                onChange={(event) => handleChange("dropoffLocation", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Adjustment Reason
              <input
                value={form.adjustmentReason ?? ""}
                onChange={(event) => handleChange("adjustmentReason", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Invoice Number
              <input
                value={form.invoiceNumber ?? ""}
                onChange={(event) => handleChange("invoiceNumber", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Created By
              <input
                value={form.createdBy ?? ""}
                onChange={(event) => handleChange("createdBy", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-2 text-sm">
              Special Instructions
              <textarea
                rows={3}
                value={form.specialInstructions ?? ""}
                onChange={(event) => handleChange("specialInstructions", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <fieldset className="md:col-span-2 grid gap-2 text-sm rounded-lg border border-slate-800 p-3">
              <legend className="px-2 text-xs uppercase tracking-[0.3em] text-slate-500">Customer</legend>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm">
                  Name
                  <input
                    required
                    value={form.customer?.name ?? ""}
                    onChange={(event) => handleCustomerChange("name", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Phone
                  <input
                    required
                    value={form.customer?.phone ?? ""}
                    onChange={(event) => handleCustomerChange("phone", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Email
                  <input
                    type="email"
                    value={form.customer?.email ?? ""}
                    onChange={(event) => handleCustomerChange("email", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Company
                  <input
                    value={form.customer?.company ?? ""}
                    onChange={(event) => handleCustomerChange("company", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </label>
                <label className="md:col-span-2 flex flex-col gap-2 text-sm">
                  Notes
                  <textarea
                    rows={2}
                    value={form.customer?.notes ?? ""}
                    onChange={(event) => handleCustomerChange("notes", event.target.value)}
                    className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                  />
                </label>
              </div>
            </fieldset>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full px-5 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
              style={{ backgroundColor: '#8b1000' }}
            >
              {submitting ? "Saving..." : editingId ? "Update booking" : "Create booking"}
            </button>
            {(editingId || showNewBookingForm) && (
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
          <label className="flex flex-col gap-2 text-sm">
            Status
            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              <option value="">All</option>
              {bookingStatusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Driver
            <select
              value={filterDriver}
              onChange={(event) => setFilterDriver(event.target.value)}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              <option value="">All drivers</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Vehicle
            <select
              value={filterVehicle}
              onChange={(event) => setFilterVehicle(event.target.value)}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            >
              <option value="">All vehicles</option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registrationNumber}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm">
            From
            <input
              type="date"
              value={filterFrom}
              onChange={(event) => setFilterFrom(event.target.value)}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            To
            <input
              type="date"
              value={filterTo}
              onChange={(event) => setFilterTo(event.target.value)}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
            />
          </label>
          <button
            onClick={fetchBookings}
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
              <span className="text-white text-sm">📋</span>
            </div>
            <h2 className="text-2xl font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Recent Bookings</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
              {bookings.length} bookings total
            </span>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        {loading ? (
          <div className="text-center py-12 rounded-2xl border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <p className="text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Loading bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#fffaf0', border: '1px solid #000' }}>
              <span className="text-2xl">📅</span>
            </div>
            <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>No bookings found</p>
            <p className="text-black text-sm" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>Create your first booking to get started</p>
          </div>
        ) : (
          <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b" style={{ borderColor: '#000' }}>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Customer</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Driver</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Vehicle</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Route</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Scheduled</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Status</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Fare</th>
                    <th className="text-left p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Payment</th>
                    <th className="text-center p-4 text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr 
                      key={booking.id} 
                      className="border-b hover:bg-gray-50 cursor-pointer transition-colors" 
                      style={{ borderColor: '#000' }}
                      onClick={() => handleRowClick(booking.id)}
                    >
                      <td className="p-4">
                        <div>
                          <div className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                            {booking.customer.name}
                          </div>
                          <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                            {booking.customer.phone}
                          </div>
                          {booking.customer.email && (
                            <div className="text-xs text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                              {booking.customer.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          {findDriverName(booking.driverId)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          {findVehicleName(booking.vehicleId)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          {findRouteName(booking.routeId)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          {new Date(booking.scheduledFor).toLocaleDateString('en-US')}
                        </div>
                        <div className="text-xs text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                          {new Date(booking.scheduledFor).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                          booking.status === 'en_route' ? 'bg-purple-100 text-purple-800' :
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {booking.status.replace("_", " ").toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          ₹{booking.priceInr.toFixed(2)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                          {booking.paymentStatus.toUpperCase()}
                        </div>
                        {booking.paymentMethod && (
                          <div className="text-xs text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                            {booking.paymentMethod.toUpperCase()}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              beginEdit(booking);
                            }}
                            className="px-3 py-1 text-xs font-semibold text-black border rounded hover:bg-gray-100 transition-colors"
                            style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(booking.id);
                            }}
                            className="px-3 py-1 text-xs font-semibold text-white rounded hover:opacity-80 transition-colors"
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
        )}
      </section>
    </div>
  );
}
