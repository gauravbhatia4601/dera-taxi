import Link from "next/link";
import { MainNav } from "@/components/main-nav";
import { LogoutButton } from "@/components/logout-button";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/dashboard" className="text-xl font-semibold text-emerald-300">
            Dera Taxi
          </Link>
          <p className="text-sm text-slate-400">
            Manage fleet operations, bookings, and customer relationships from one workspace.
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <MainNav />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
