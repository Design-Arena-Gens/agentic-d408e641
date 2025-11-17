"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  ErrorText,
  FieldLabel,
  Input,
  Select,
  Textarea,
} from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { InvoiceLine, Party } from "@/lib/types";
import { computeInvoiceTotals } from "@/lib/invoice";
import { createId } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";

interface EditableInvoiceLine extends InvoiceLine {}

const createEmptyLine = (
  itemId: string | undefined,
  warehouseId: string | undefined,
): EditableInvoiceLine => ({
  id: createId(),
  itemId: itemId ?? "",
  description: "",
  quantity: 1,
  unitPrice: 0,
  discountPercent: 0,
  taxPercent: 18,
  warehouseId: warehouseId ?? "",
});

export const InvoiceForm = () => {
  const {
    state: { parties, inventoryItems, warehouses, settings, invoices },
    addInvoice,
  } = useAppData();

  const customers = useMemo(
    () => parties.filter((party) => party.type === "customer"),
    [parties],
  );

  const nextSequence = useMemo(() => {
    const prefix = settings.firm.defaultInvoicePrefix ?? "INV";
    const numbers = invoices
      .map((invoice) => {
        const [, numberPart] = invoice.invoiceNumber.split("-");
        return Number(numberPart);
      })
      .filter(Number.isFinite);
    const currentMax = numbers.length > 0 ? Math.max(...numbers) : 0;
    return `${prefix}-${(currentMax + 1).toString().padStart(4, "0")}`;
  }, [invoices, settings.firm.defaultInvoicePrefix]);

  const [invoiceNumber, setInvoiceNumber] = useState(nextSequence);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dueDate, setDueDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [partyId, setPartyId] = useState<string>(customers[0]?.id ?? "");
  const [billingAddress, setBillingAddress] = useState(
    customers[0]?.address ?? "",
  );
  const [shippingAddress, setShippingAddress] = useState(
    customers[0]?.address ?? "",
  );
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"draft" | "issued">("issued");
  const [lines, setLines] = useState<EditableInvoiceLine[]>([
    createEmptyLine(inventoryItems[0]?.id, warehouses[0]?.id),
  ]);
  const [error, setError] = useState<string>();

  const currency = settings.firm.currency;

  useEffect(() => {
    const selectedParty = customers.find((party) => party.id === partyId);
    if (selectedParty) {
      setBillingAddress(selectedParty.address ?? "");
      setShippingAddress(selectedParty.address ?? "");
    }
  }, [partyId, customers]);

  const totals = useMemo(() => computeInvoiceTotals(lines), [lines]);

  const updateLine = (id: string, patch: Partial<EditableInvoiceLine>) => {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  const handleItemChange = (id: string, itemId: string) => {
    const item = inventoryItems.find((candidate) => candidate.id === itemId);
    updateLine(id, {
      itemId,
      description: item?.description ?? "",
      unitPrice: item?.unitPrice ?? 0,
      taxPercent: item?.taxRate ?? 18,
      warehouseId:
        item?.preferredWarehouseId ??
        item?.stock[0]?.warehouseId ??
        warehouses[0]?.id ??
        "",
    });
  };

  const addLine = () => {
    setLines((current) => [
      ...current,
      createEmptyLine(inventoryItems[0]?.id, warehouses[0]?.id),
    ]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 1) return;
    setLines((current) => current.filter((line) => line.id !== id));
  };

  const selectedParty: Party | undefined = customers.find(
    (party) => party.id === partyId,
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!partyId) {
      setError("Select a customer to raise an invoice.");
      return;
    }
    if (lines.some((line) => !line.itemId || !line.warehouseId)) {
      setError("Every line needs both an item and a warehouse.");
      return;
    }

    try {
      addInvoice({
        invoiceNumber,
        date,
        dueDate,
        partyId,
        billingAddress,
        shippingAddress,
        notes,
        status,
        lines: lines.map((line) => ({
          ...line,
          quantity: Number(line.quantity),
          unitPrice: Number(line.unitPrice),
          discountPercent: Number(line.discountPercent),
          taxPercent: Number(line.taxPercent),
        })),
        totals,
      });
      setInvoiceNumber((prev) => {
        const [prefix, number] = prev.split("-");
        const next = (parseInt(number ?? "0", 10) + 1)
          .toString()
          .padStart(4, "0");
        return `${prefix}-${next}`;
      });
      setLines([createEmptyLine(inventoryItems[0]?.id, warehouses[0]?.id)]);
      setNotes("");
      setError(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create invoice.");
    }
  };

  return (
    <Card
      title="Raise Invoice"
      subtitle="Auto-post journal entries and update stock in real-time as you issue sales invoices."
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-4">
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-number" label="Invoice number" />
            <Input
              id="invoice-number"
              value={invoiceNumber}
              onChange={(event) => setInvoiceNumber(event.target.value.toUpperCase())}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-date" label="Invoice date" />
            <Input
              id="invoice-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-due" label="Due date" />
            <Input
              id="invoice-due"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-status" label="Status" />
            <Select
              id="invoice-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as typeof status)
              }
            >
              <option value="draft">Draft</option>
              <option value="issued">Issued</option>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <FieldLabel
              htmlFor="invoice-customer"
              label="Customer"
              hint="Autocomplete suggestions based on party master"
            />
            <Select
              id="invoice-customer"
              value={partyId}
              onChange={(event) => setPartyId(event.target.value)}
              required
            >
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel
              htmlFor="invoice-terms"
              label="Credit terms"
              hint="Derived from customer setup"
            />
            <Input
              id="invoice-terms"
              value={selectedParty?.creditTerms ?? ""}
              readOnly
              aria-readonly="true"
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-billing" label="Billing address" />
            <Textarea
              id="invoice-billing"
              value={billingAddress}
              onChange={(event) => setBillingAddress(event.target.value)}
              rows={2}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="invoice-shipping" label="Shipping address" />
            <Textarea
              id="invoice-shipping"
              value={shippingAddress}
              onChange={(event) => setShippingAddress(event.target.value)}
              rows={2}
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white/70">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 text-left">
                  Item
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Description
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Qty
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Unit price
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Discount %
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Tax %
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Warehouse
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Line total
                </th>
                <th scope="col" className="px-4 py-3 text-center">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {lines.map((line, index) => {
                const item = inventoryItems.find(
                  (candidate) => candidate.id === line.itemId,
                );
                const lineTotal =
                  line.quantity * line.unitPrice -
                  (line.discountPercent / 100) * line.quantity * line.unitPrice +
                  ((line.quantity * line.unitPrice -
                    (line.discountPercent / 100) * line.quantity * line.unitPrice) *
                    line.taxPercent) /
                    100;
                const available = item
                  ? item.stock.find(
                      (stock) => stock.warehouseId === line.warehouseId,
                    )?.quantity ?? 0
                  : 0;
                return (
                  <tr key={line.id} className="bg-white/80">
                    <td className="px-4 py-3">
                      <Select
                        aria-label={`Invoice line ${index + 1} item`}
                        value={line.itemId}
                        onChange={(event) =>
                          handleItemChange(line.id, event.target.value)
                        }
                      >
                        <option value="">Select item</option>
                        {inventoryItems.map((inventoryItem) => (
                          <option key={inventoryItem.id} value={inventoryItem.id}>
                            {inventoryItem.sku} · {inventoryItem.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        value={line.description}
                        onChange={(event) =>
                          updateLine(line.id, { description: event.target.value })
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min="1"
                        value={line.quantity}
                        onChange={(event) =>
                          updateLine(line.id, {
                            quantity: Number(event.target.value),
                          })
                        }
                        className="text-right"
                      />
                      <p className="text-xs text-slate-400">
                        Available: {available}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={line.unitPrice}
                        onChange={(event) =>
                          updateLine(line.id, {
                            unitPrice: Number(event.target.value),
                          })
                        }
                        className="text-right"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={line.discountPercent}
                        onChange={(event) =>
                          updateLine(line.id, {
                            discountPercent: Number(event.target.value),
                          })
                        }
                        className="text-right"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={line.taxPercent}
                        onChange={(event) =>
                          updateLine(line.id, {
                            taxPercent: Number(event.target.value),
                          })
                        }
                        className="text-right"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        value={line.warehouseId}
                        onChange={(event) =>
                          updateLine(line.id, {
                            warehouseId: event.target.value,
                          })
                        }
                      >
                        <option value="">Select warehouse</option>
                        {warehouses.map((warehouse) => (
                          <option key={warehouse.id} value={warehouse.id}>
                            {warehouse.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--foreground)]">
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency,
                      }).format(lineTotal)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => removeLine(line.id)}
                        disabled={lines.length <= 1}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-white">
              <tr>
                <td colSpan={7} className="px-4 py-3 text-right text-xs uppercase tracking-wide text-slate-500">
                  Subtotal
                </td>
                <td className="px-4 py-3 text-right font-medium text-[var(--foreground)]">
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency,
                  }).format(totals.subTotal)}
                </td>
                <td />
              </tr>
              <tr>
                <td colSpan={7} className="px-4 py-3 text-right text-xs uppercase tracking-wide text-slate-500">
                  Discounts
                </td>
                <td className="px-4 py-3 text-right font-medium text-[var(--danger-500)]">
                  -{" "}
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency,
                  }).format(totals.discountTotal)}
                </td>
                <td />
              </tr>
              <tr>
                <td colSpan={7} className="px-4 py-3 text-right text-xs uppercase tracking-wide text-slate-500">
                  Taxes
                </td>
                <td className="px-4 py-3 text-right font-medium text-[var(--foreground)]">
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency,
                  }).format(totals.taxTotal)}
                </td>
                <td />
              </tr>
              <tr>
                <td colSpan={7} className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Total
                </td>
                <td className="px-4 py-3 text-right text-lg font-bold text-[var(--primary-600)]">
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency,
                  }).format(totals.grandTotal)}
                </td>
                <td className="px-4 py-3 text-center">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={addLine}
                  >
                    Add Line Item
                  </Button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="invoice-notes" label="Invoice notes" />
          <Textarea
            id="invoice-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Legal terms, bank details, or personalised message."
            rows={3}
          />
        </div>

        <ErrorText message={error} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Inventory levels will be reserved immediately. Journal entry posts
            to Accounts Receivable, Sales, COGS, and GST ledgers.
          </p>
          <Button type="submit">Generate Invoice</Button>
        </div>
      </form>
    </Card>
  );
};
