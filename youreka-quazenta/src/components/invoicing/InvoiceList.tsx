"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { exportInvoicePdf } from "@/lib/pdf";
import { formatCurrency } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";

export const InvoiceList = () => {
  const {
    state: { invoices, parties, inventoryItems, settings },
    updateInvoiceStatus,
  } = useAppData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "issued" | "paid" | "overdue">("all");
  const [customerFilter, setCustomerFilter] = useState<string>("all");

  const customers = useMemo(
    () => parties.filter((party) => party.type === "customer"),
    [parties],
  );

  const filtered = useMemo(() => {
    return invoices.filter((invoice) => {
      if (statusFilter !== "all" && invoice.status !== statusFilter) return false;
      if (customerFilter !== "all" && invoice.partyId !== customerFilter) return false;
      if (!search.trim()) return true;
      const customer = customers.find((party) => party.id === invoice.partyId);
      const haystack = `${invoice.invoiceNumber} ${invoice.notes ?? ""} ${customer?.name ?? ""}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
  }, [invoices, statusFilter, customerFilter, search, customers]);

  const handlePdf = (invoiceId: string) => {
    const invoice = invoices.find((candidate) => candidate.id === invoiceId);
    if (!invoice) return;
    const customer = customers.find((party) => party.id === invoice.partyId);
    exportInvoicePdf({
      invoice,
      customer,
      items: inventoryItems,
      settings,
    });
  };

  const currency = settings.firm.currency;

  return (
    <Card
      title="Invoices"
      subtitle="Track status, download legally compliant PDFs, and update payments."
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            placeholder="Search invoice number or customer"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-56"
          />
          <Select
            aria-label="Filter invoice by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as typeof statusFilter)
            }
          >
            <option value="all">All status</option>
            <option value="draft">Draft</option>
            <option value="issued">Issued</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </Select>
          <Select
            aria-label="Filter invoice by customer"
            value={customerFilter}
            onChange={(event) => setCustomerFilter(event.target.value)}
          >
            <option value="all">All customers</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </Select>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed border-collapse text-left text-sm">
          <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                Invoice
              </th>
              <th scope="col" className="px-4 py-3">
                Customer
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Total
              </th>
              <th scope="col" className="px-4 py-3">
                Due
              </th>
              <th scope="col" className="px-4 py-3 text-center">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  No invoices found for the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((invoice) => {
                const customer = customers.find(
                  (party) => party.id === invoice.partyId,
                );
                const statusColors: Record<string, string> = {
                  draft: "bg-slate-200 text-slate-600",
                  issued: "bg-[var(--primary-100)] text-[var(--primary-600)]",
                  paid: "bg-[var(--accent-500)]/20 text-[var(--accent-600)]",
                  overdue: "bg-[var(--danger-500)]/10 text-[var(--danger-500)]",
                };
                return (
                  <tr key={invoice.id} className="bg-white/70">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-xs text-slate-500">
                          {format(
                            parseISO(invoice.date),
                            settings.firm.dateFormat || "dd/MM/yyyy",
                          )}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <p>{customer?.name ?? "Unknown"}</p>
                      <p className="text-xs text-slate-500">
                        GSTIN: {customer?.gstin ?? "NA"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[var(--foreground)]">
                      {formatCurrency(invoice.totals.grandTotal, currency)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {format(
                        parseISO(invoice.dueDate),
                        settings.firm.dateFormat || "dd/MM/yyyy",
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusColors[invoice.status]}`}
                      >
                        {invoice.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Select
                          value={invoice.status}
                          onChange={(event) =>
                            updateInvoiceStatus(
                              invoice.id,
                              event.target.value as typeof invoice.status,
                            )
                          }
                          className="w-28"
                        >
                          <option value="draft">Draft</option>
                          <option value="issued">Issued</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </Select>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handlePdf(invoice.id)}
                        >
                          PDF
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
