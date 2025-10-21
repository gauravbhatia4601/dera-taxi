"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";

interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  notes?: string;
  lastRideAt?: string;
  totalSpendInr?: number;
  bookingCount: number;
  lastStatus?: string;
}

interface CustomerResponse {
  data: Customer[];
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [minBookings, setMinBookings] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useMemo(
    () =>
      async function load() {
        setLoading(true);
        try {
          const query = minBookings ? `?minBookings=${minBookings}` : "";
          const response = await apiFetch<CustomerResponse>(`/api/customers${query}`);
          setCustomers(response.data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError("Failed to load customers");
        } finally {
          setLoading(false);
        }
      },
    [minBookings],
  );

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return (
    <section className="space-y-8">
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <h1 className="text-4xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Customers</h1>
        <p className="text-black text-lg" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif', fontWeight: 'normal' }}>
          Automatically generated from completed bookings to drive retention, loyalty, and corporate sales.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full max-w-sm space-y-4 rounded-2xl border p-6" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <h2 className="text-lg font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Filters</h2>
          <label className="flex flex-col gap-2 text-sm text-black">
            Minimum bookings
            <input
              type="number"
              min={0}
              value={minBookings}
              onChange={(event) => setMinBookings(Number(event.target.value))}
              className="rounded-lg border px-3 py-2 text-black"
              style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
            />
          </label>
          <button
            onClick={fetchCustomers}
            className="w-full rounded-full border px-4 py-2 text-sm font-semibold text-black transition hover:bg-black hover:text-white"
            style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
          >
            Refresh list
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </aside>

        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>Customer directory</h2>
            <span className="text-xs uppercase tracking-[0.3em] text-black">
              Total: {customers.length}
            </span>
          </div>
          {loading ? (
            <p className="text-sm text-black">Loading customers...</p>
          ) : customers.length === 0 ? (
            <p className="text-sm text-black">No customers found. Create bookings to build history.</p>
          ) : (
            <div className="space-y-4">
              {customers.map((customer) => (
                <article
                  key={customer.id}
                  className="rounded-2xl border p-5"
                  style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}
                >
                  <header className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>{customer.name}</h3>
                      <p className="text-xs text-black">
                        {[customer.phone, customer.email].filter(Boolean).join(" · ") || "Contact info missing"}
                      </p>
                    </div>
                    <span className="rounded-full px-3 py-1 text-xs uppercase text-white" style={{ backgroundColor: '#000' }}>
                      {customer.bookingCount} trips
                    </span>
                  </header>
                  <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-4 sm:text-sm">
                    <div>
                      <dt className="text-black">Total spend</dt>
                      <dd className="text-black">₹{customer.totalSpendInr?.toFixed(2) ?? "0.00"}</dd>
                    </div>
                    <div>
                      <dt className="text-black">Last ride</dt>
                      <dd className="text-black">
                        {customer.lastRideAt
                          ? new Date(customer.lastRideAt).toLocaleString('en-US')
                          : "No rides"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-black">Segment</dt>
                      <dd className="text-black">{customer.company ? "Corporate" : "Retail"}</dd>
                    </div>
                    <div>
                      <dt className="text-black">Last status</dt>
                      <dd className="text-black">{customer.lastStatus ?? "N/A"}</dd>
                    </div>
                  </dl>
                  {customer.notes && <p className="mt-3 text-xs text-black">{customer.notes}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
