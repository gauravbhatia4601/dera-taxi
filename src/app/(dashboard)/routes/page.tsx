"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";

interface Route {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMinutes?: number;
  tollChargesInr?: number;
  pricingModifier?: number;
  notes?: string;
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
}

interface RoutePayload
  extends Omit<Route, "id" | "createdAt" | "updatedAt" | "status"> {
  status?: Route["status"];
}

interface RouteResponse {
  data: Route[];
}

interface RouteSingleResponse {
  data: Route;
}

const defaultForm: RoutePayload = {
  name: "",
  origin: "",
  destination: "",
  distanceKm: 0,
  estimatedDurationMinutes: undefined,
  tollChargesInr: undefined,
  pricingModifier: undefined,
  notes: "",
  status: "active",
};

const statusOptions: Route["status"][] = ["active", "inactive"];

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [form, setForm] = useState<RoutePayload>(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchRoutes = useMemo(
    () =>
      async function load() {
        setLoading(true);
        try {
          const query = filterStatus ? `?status=${filterStatus}` : "";
          const response = await apiFetch<RouteResponse>(`/api/routes${query}`);
          setRoutes(response.data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError("Failed to load routes");
        } finally {
          setLoading(false);
        }
      },
    [filterStatus],
  );

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const handleChange = (field: keyof RoutePayload, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        distanceKm: Number(form.distanceKm),
        estimatedDurationMinutes: form.estimatedDurationMinutes
          ? Number(form.estimatedDurationMinutes)
          : undefined,
        tollChargesInr: form.tollChargesInr ? Number(form.tollChargesInr) : undefined,
        pricingModifier: form.pricingModifier !== undefined && form.pricingModifier !== null
          ? Number(form.pricingModifier)
          : undefined,
      };

      let response: RouteSingleResponse;
      if (editingId) {
        response = await apiFetch<RouteSingleResponse, typeof payload>(
          `/api/routes/${editingId}`,
          { method: "PUT", body: payload },
        );
      } else {
        response = await apiFetch<RouteSingleResponse, typeof payload>(
          "/api/routes",
          { method: "POST", body: payload },
        );
      }

      setRoutes((prev) => {
        const filtered = prev.filter((route) => route.id !== response.data.id);
        return [response.data, ...filtered];
      });
      resetForm();
    } catch (err) {
      console.error(err);
      setError(editingId ? "Failed to update route" : "Failed to create route");
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (route: Route) => {
    setEditingId(route.id);
    setForm({
      name: route.name,
      origin: route.origin,
      destination: route.destination,
      distanceKm: route.distanceKm,
      estimatedDurationMinutes: route.estimatedDurationMinutes,
      tollChargesInr: route.tollChargesInr,
      pricingModifier: route.pricingModifier,
      notes: route.notes ?? "",
      status: route.status,
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this route?");
    if (!confirmed) return;
    try {
      await apiFetch(`/api/routes/${id}`, { method: "DELETE" });
      setRoutes((prev) => prev.filter((route) => route.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete route");
    }
  };

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold">Routes</h1>
        <p className="text-sm text-slate-400">
          Maintain golden-route definitions with distances, pricing adjustments, and toll metadata.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row">
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 rounded-2xl border p-6" style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}>
          <h2 className="text-xl font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
            {editingId ? "Edit route" : "Add a new route"}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              Route Name
              <input
                required
                value={form.name}
                onChange={(event) => handleChange("name", event.target.value)}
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
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Origin
              <input
                required
                value={form.origin}
                onChange={(event) => handleChange("origin", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Destination
              <input
                required
                value={form.destination}
                onChange={(event) => handleChange("destination", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Distance (km)
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.distanceKm}
                onChange={(event) => handleChange("distanceKm", Number(event.target.value))}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Estimated Duration (min)
              <input
                type="number"
                min={0}
                value={form.estimatedDurationMinutes ?? ""}
                onChange={(event) =>
                  handleChange(
                    "estimatedDurationMinutes",
                    event.target.value ? Number(event.target.value) : undefined,
                  )
                }
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Toll Charges (INR)
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.tollChargesInr ?? ""}
                onChange={(event) =>
                  handleChange("tollChargesInr", event.target.value ? Number(event.target.value) : undefined)
                }
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Pricing Modifier (multiplier)
              <input
                type="number"
                step="0.01"
                value={form.pricingModifier ?? ""}
                onChange={(event) =>
                  handleChange("pricingModifier", event.target.value ? Number(event.target.value) : undefined)
                }
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-2 text-sm">
              Notes
              <textarea
                rows={3}
                value={form.notes ?? ""}
                onChange={(event) => handleChange("notes", event.target.value)}
                className="rounded-lg border px-3 py-2 text-black"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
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
              {submitting ? "Saving..." : editingId ? "Update route" : "Create route"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-slate-600 px-5 py-2 text-sm font-semibold text-black transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Cancel edit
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
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={fetchRoutes}
            className="w-full rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-black transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Refresh list
          </button>
        </aside>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Route catalogue</h2>
          <span className="text-xs uppercase tracking-[0.3em] text-black">
            Total: {routes.length}
          </span>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">Loading routes...</p>
        ) : routes.length === 0 ? (
          <p className="text-sm text-slate-400">No routes found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {routes.map((route) => (
              <article
                key={route.id}
                className="space-y-3 rounded-2xl border p-5"
                style={{ borderColor: '#000', backgroundColor: '#fffaf0' }}
              >
                <header className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{route.name}</h3>
                    <p className="text-sm text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                      {route.origin} → {route.destination}
                    </p>
                  </div>
                  <span className="rounded-full px-3 py-1 text-xs uppercase text-white" style={{ backgroundColor: '#8b1000' }}>
                    {route.status}
                  </span>
                </header>
                <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
                  <div>
                    <dt className="text-black">Distance</dt>
                    <dd className="text-black">{route.distanceKm.toFixed(2)} km</dd>
                  </div>
                  {route.estimatedDurationMinutes && (
                    <div>
                      <dt className="text-black">Duration</dt>
                      <dd className="text-black">{route.estimatedDurationMinutes} min</dd>
                    </div>
                  )}
                  {route.tollChargesInr !== undefined && (
                    <div>
                      <dt className="text-black">Tolls</dt>
                      <dd className="text-black">₹{route.tollChargesInr.toFixed(2)}</dd>
                    </div>
                  )}
                  {route.pricingModifier !== undefined && (
                    <div>
                      <dt className="text-black">Pricing modifier</dt>
                      <dd className="text-black">×{route.pricingModifier.toFixed(2)}</dd>
                    </div>
                  )}
                </dl>
                {route.notes && <p className="text-xs text-slate-400">{route.notes}</p>}
                <footer className="flex gap-2 pt-2">
                  <button
                    onClick={() => beginEdit(route)}
                    className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-black transition hover:border-emerald-400 hover:text-emerald-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(route.id)}
                    className="rounded-full border border-red-500/60 px-4 py-2 text-xs font-semibold text-red-400 transition hover:border-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
