"use client";

import { Search, Bell, ShieldCheck } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { format } from "date-fns";
import { useMemo, useState } from "react";

export const Topbar = () => {
  const {
    state: { settings, invoices, journalEntries },
  } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const insights = useMemo(() => {
    const today = format(new Date(), settings.firm.dateFormat || "dd/MM/yyyy");
    const outstanding = invoices
      .filter((invoice) => ["issued", "overdue"].includes(invoice.status))
      .reduce((total, invoice) => total + invoice.totals.grandTotal, 0);
    const todaysEntries = journalEntries.filter(
      (entry) => entry.date === format(new Date(), "yyyy-MM-dd"),
    );
    return {
      outstanding,
      today,
      entryCount: todaysEntries.length,
    };
  }, [invoices, journalEntries, settings.firm.dateFormat]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <div>
          <p className="font-heading text-xs uppercase tracking-widest text-[var(--primary-600)]">
            {settings.firm.companyName}
          </p>
          <p className="font-semibold text-lg text-[var(--foreground)]">
            Intelligent accounting cockpit
          </p>
          <p className="text-xs text-slate-500">
            {insights.today} • {insights.entryCount} entries posted today
          </p>
        </div>

        <div className="flex items-center gap-4">
          <label className="relative hidden items-center lg:flex">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Quick search (Ctrl + K)"
              className="w-64 rounded-full border border-[var(--border-subtle)] bg-white/90 py-2 pl-9 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--primary-400)] focus:ring-2 focus:ring-[var(--primary-100)]"
            />
          </label>
          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white text-[var(--foreground)] transition hover:border-[var(--primary-400)] hover:text-[var(--primary-500)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-500)]"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[var(--danger-500)]" />
          </button>
          <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-white px-3 py-2 shadow-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-500)] text-sm font-semibold text-white">
              {settings.firm.companyName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Admin
              </p>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <ShieldCheck className="h-3 w-3 text-[var(--accent-500)]" />
                2FA secured
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
