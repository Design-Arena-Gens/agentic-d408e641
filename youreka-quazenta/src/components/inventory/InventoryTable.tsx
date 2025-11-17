"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorText, FieldLabel, Input, Select } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { InventoryItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useMemo, useState } from "react";

interface EditingItem {
  id: string;
  unitPrice: number;
  costPrice: number;
  reorderPoint: number;
  taxRate?: number;
}

export const InventoryTable = () => {
  const {
    state: { inventoryItems, warehouses, settings },
    updateInventoryItem,
    removeInventoryItem,
  } = useAppData();
  const [warehouseFilter, setWarehouseFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<EditingItem | null>(null);
  const [error, setError] = useState<string>();

  const currency = settings.firm.currency;

  const filtered = useMemo(() => {
    return inventoryItems.filter((item) => {
      if (!search.trim() && warehouseFilter === "all") return true;
      const text = `${item.name} ${item.sku} ${item.description ?? ""}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (warehouseFilter === "all") return true;
      return item.stock.some((stock) => stock.warehouseId === warehouseFilter);
    });
  }, [inventoryItems, search, warehouseFilter]);

  const beginEdit = (item: InventoryItem) => {
    setEditing({
      id: item.id,
      unitPrice: item.unitPrice,
      costPrice: item.costPrice,
      reorderPoint: item.reorderPoint,
      taxRate: item.taxRate,
    });
    setError(undefined);
  };

  const cancelEdit = () => setEditing(null);

  const commitEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    if (editing.costPrice > editing.unitPrice) {
      setError("Unit price should be greater than cost price.");
      return;
    }
    updateInventoryItem(editing.id, editing);
    setEditing(null);
  };

  const handleDelete = (item: InventoryItem) => {
    if (
      confirm(
        `Delete ${item.name}? This will remove inventory history from this device.`,
      )
    ) {
      removeInventoryItem(item.id);
    }
  };

  return (
    <Card
      title="Inventory Register"
      subtitle="Monitor stock levels across warehouses, identify reorder risks, and adjust pricing."
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            placeholder="Search SKU or product name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-56"
          />
          <Select
            value={warehouseFilter}
            onChange={(event) => setWarehouseFilter(event.target.value)}
          >
            <option value="all">All warehouses</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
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
                Item
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Unit price
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Cost price
              </th>
              <th scope="col" className="px-4 py-3">
                Stock distribution
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Reorder point
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Tax %
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-400">
                  No inventory items found.
                </td>
              </tr>
            ) : (
              filtered.map((item) =>
                editing?.id === item.id ? (
                  <tr key={item.id} className="bg-white/80">
                    <td className="px-4 py-3 align-top">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">
                          {item.name}
                        </p>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          SKU {item.sku}
                        </p>
                      </div>
                    </td>
                    <td colSpan={6} className="px-4 py-3">
                      <form
                        className="grid gap-3 md:grid-cols-4"
                        onSubmit={commitEdit}
                        noValidate
                      >
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-unit-price" label="Unit price" />
                          <Input
                            id="edit-unit-price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={editing.unitPrice}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      unitPrice: Number(event.target.value),
                                    }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-cost-price" label="Cost price" />
                          <Input
                            id="edit-cost-price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={editing.costPrice}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      costPrice: Number(event.target.value),
                                    }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-reorder" label="Reorder point" />
                          <Input
                            id="edit-reorder"
                            type="number"
                            min="0"
                            value={editing.reorderPoint}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      reorderPoint: Number(event.target.value),
                                    }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-tax" label="Tax %" />
                          <Input
                            id="edit-tax"
                            type="number"
                            min="0"
                            step="0.01"
                            value={editing.taxRate ?? 0}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      taxRate: Number(event.target.value),
                                    }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="md:col-span-4 flex items-center justify-between gap-3">
                          <ErrorText message={error} />
                          <div className="flex gap-2">
                            <Button type="button" variant="ghost" onClick={cancelEdit}>
                              Cancel
                            </Button>
                            <Button type="submit">Update</Button>
                          </div>
                        </div>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id} className="bg-white/70">
                    <td className="px-4 py-3 align-top">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">
                          {item.name}
                        </p>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          SKU {item.sku}
                        </p>
                        {item.description && (
                          <p className="mt-1 text-xs text-slate-500">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--foreground)]">
                      {formatCurrency(item.unitPrice, currency)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatCurrency(item.costPrice, currency)}
                    </td>
                    <td className="px-4 py-3">
                      <ul className="flex flex-wrap gap-2">
                        {item.stock.map((stock) => {
                          const warehouse = warehouses.find(
                            (candidate) => candidate.id === stock.warehouseId,
                          );
                          return (
                            <li
                              key={stock.warehouseId}
                              className="rounded-full bg-[var(--primary-100)] px-3 py-1 text-xs font-semibold text-[var(--primary-600)]"
                            >
                              {warehouse?.name ?? "Unknown"} · {stock.quantity}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {item.reorderPoint}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {item.taxRate ?? 0}%
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => beginEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => handleDelete(item)}
                        >
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
