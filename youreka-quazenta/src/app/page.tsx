'use client';

import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAppData } from "@/context/AppDataContext";
import { formatCurrency } from "@/lib/utils";
import { MoveRight, PlusCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { format, parseISO } from "date-fns";

const metricGradients = [
  "from-[#0d8aa4] to-[#17b3d2]",
  "from-[#3fbf80] to-[#2e9d67]",
  "from-[#df3e46] to-[#f06c74]",
];

export default function DashboardPage() {
  const { state } = useAppData();
  const { invoices, inventoryItems, parties, journalEntries, settings } = state;
  const currency = settings.firm.currency;

  const outstandingInvoices = invoices.filter((invoice) =>
    ["issued", "overdue"].includes(invoice.status),
  );
  const outstandingTotal = outstandingInvoices.reduce(
    (total, invoice) => total + invoice.totals.grandTotal,
    0,
  );
  const revenueThisMonth = invoices
    .filter(
      (invoice) =>
        parseISO(invoice.date).getMonth() === new Date().getMonth() &&
        parseISO(invoice.date).getFullYear() === new Date().getFullYear(),
    )
    .reduce((total, invoice) => total + invoice.totals.grandTotal, 0);

  const criticalStock = inventoryItems.filter((item) => {
    const total = item.stock.reduce((sum, stock) => sum + stock.quantity, 0);
    return total <= item.reorderPoint;
  });

  const journalSlice = journalEntries.slice(0, 5);

  const metrics = [
    {
      label: "Outstanding Receivables",
      value: formatCurrency(outstandingTotal, currency),
      detail: `${outstandingInvoices.length} open invoices`,
    },
    {
      label: "Revenue This Month",
      value: formatCurrency(revenueThisMonth, currency),
      detail: `${invoices.length} invoices issued`,
    },
    {
      label: "Low Stock Alerts",
      value: criticalStock.length.toString(),
      detail: "Across monitored warehouses",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-6 md:grid-cols-3">
        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-md shadow-[var(--shadow-card)]/40"
          >
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-b-[120px] bg-gradient-to-br ${metricGradients[index]} opacity-70`}
              aria-hidden="true"
            />
            <div className="relative">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">
                {metric.label}
              </p>
              <h3 className="mt-6 text-3xl font-semibold text-[var(--foreground)]">
                {metric.value}
              </h3>
              <p className="mt-3 text-sm text-slate-600">{metric.detail}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-white to-[var(--primary-100)] p-6 shadow-sm shadow-[var(--shadow-card)]/30 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--primary-600)]">
            Command Console
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
            Welcome back. Let&apos;s orchestrate your finances.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            YOUREKA adapts Tally Prime grade workflows into a modern, responsive
            control center. Jump straight into journals, manage parties, or
            generate professional invoices backed by automated entries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/invoicing">
            <Button className="whitespace-nowrap">
              <PlusCircle className="h-4 w-4" />
              Raise Invoice
            </Button>
          </Link>
          <Link href="/journal">
            <Button variant="secondary" className="whitespace-nowrap">
              <MoveRight className="h-4 w-4" />
              Post Journal
            </Button>
          </Link>
        </div>
      </section>

      <DashboardCharts />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card
          title="Recent Journal Entries"
          subtitle="Double-entry ledger postings with real-time balancing checks"
          action={
            <Link href="/journal">
              <Button variant="ghost" className="text-sm">
                <RefreshCw className="h-4 w-4" />
                Manage Journal
              </Button>
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th scope="col" className="pb-3 pr-4">
                    Date
                  </th>
                  <th scope="col" className="pb-3 pr-4">
                    Reference
                  </th>
                  <th scope="col" className="pb-3 pr-4">
                    Narration
                  </th>
                  <th scope="col" className="pb-3 pr-4 text-right">
                    Debit
                  </th>
                  <th scope="col" className="pb-3 text-right">
                    Credit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {journalSlice.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No journal entries posted yet.
                    </td>
                  </tr>
                ) : (
                  journalSlice.map((entry) => {
                    const debit = entry.lines.reduce(
                      (total, line) => total + line.debit,
                      0,
                    );
                    const credit = entry.lines.reduce(
                      (total, line) => total + line.credit,
                      0,
                    );
                    return (
                      <tr key={entry.id} className="align-top">
                        <td className="py-3 pr-4 text-sm text-slate-600">
                          {format(
                            parseISO(entry.date),
                            settings.firm.dateFormat || "dd/MM/yyyy",
                          )}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[var(--foreground)]">
                          {entry.reference}
                        </td>
                        <td className="py-3 pr-4 text-slate-500">
                          {entry.narration ?? "—"}
                        </td>
                        <td className="py-3 pr-4 text-right font-medium text-emerald-600">
                          {formatCurrency(debit, currency)}
                        </td>
                        <td className="py-3 text-right font-medium text-[var(--danger-500)]">
                          {formatCurrency(credit, currency)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Relationship Snapshot"
          subtitle="Customers, vendors, and active credit positions at a glance"
          action={
            <Link href="/parties">
              <Button variant="ghost" className="text-sm">
                <MoveRight className="h-4 w-4" />
                Manage Parties
              </Button>
            </Link>
          }
        >
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/70 p-4 shadow-inner shadow-[var(--shadow-card)]/20">
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Customers
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                {parties.filter((party) => party.type === "customer").length}
              </dd>
              <p className="text-xs text-slate-500">
                GST compliant with credit control
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/70 p-4 shadow-inner shadow-[var(--shadow-card)]/20">
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Vendors
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                {parties.filter((party) => party.type === "vendor").length}
              </dd>
              <p className="text-xs text-slate-500">
                Track payables &amp; input credits
              </p>
            </div>
          </dl>
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-600">
              Inventory Alerts
            </h3>
            <ul className="mt-3 space-y-2">
              {criticalStock.length === 0 ? (
                <li className="text-sm text-slate-400">
                  All monitored SKUs are within healthy thresholds.
                </li>
              ) : (
                criticalStock.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between rounded-2xl bg-[var(--danger-500)]/10 px-3 py-2 text-sm text-[var(--foreground)]"
                  >
                    <div>
                      <p className="font-semibold text-[var(--danger-500)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        SKU {item.sku} • Reorder at {item.reorderPoint}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--danger-500)] shadow">
                      {item.stock.reduce(
                        (total, stock) => total + stock.quantity,
                        0,
                      )}{" "}
                      in stock
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
