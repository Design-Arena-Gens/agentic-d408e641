"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Textarea, Select, ErrorText } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { useState } from "react";

export const InventoryForm = () => {
  const {
    state: { warehouses },
    addInventoryItem,
  } = useAppData();

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [reorderPoint, setReorderPoint] = useState(10);
  const [taxRate, setTaxRate] = useState(18);
  const [preferredWarehouse, setPreferredWarehouse] = useState<string>("");
  const [stock, setStock] = useState<Record<string, number>>({});
  const [error, setError] = useState<string>();

  const reset = () => {
    setSku("");
    setName("");
    setDescription("");
    setUnitPrice(0);
    setCostPrice(0);
    setReorderPoint(10);
    setTaxRate(18);
    setPreferredWarehouse("");
    setStock({});
    setError(undefined);
  };

  const handleStockChange = (warehouseId: string, value: string) => {
    const numeric = Number(value);
    setStock((prev) => ({
      ...prev,
      [warehouseId]: Number.isFinite(numeric) ? Math.max(0, numeric) : 0,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!sku.trim() || !name.trim()) {
      setError("SKU and name are mandatory.");
      return;
    }
    if (costPrice > unitPrice) {
      setError("Unit price should be greater than or equal to cost price.");
      return;
    }

    const stockArray = Object.entries(stock)
      .filter(([_, quantity]) => quantity > 0)
      .map(([warehouseId, quantity]) => ({
        warehouseId,
        quantity,
      }));

    addInventoryItem({
      sku,
      name,
      description,
      unitPrice,
      costPrice,
      reorderPoint,
      preferredWarehouseId: preferredWarehouse || undefined,
      stock: stockArray,
      taxRate,
    });
    reset();
  };

  return (
    <Card
      title="Add Inventory Item"
      subtitle="Track stock across warehouses, define tax and reorder policies."
    >
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-sku" label="SKU" />
          <Input
            id="inventory-sku"
            value={sku}
            onChange={(event) => setSku(event.target.value.toUpperCase())}
            placeholder="Unique identifier"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-name" label="Item name" />
          <Input
            id="inventory-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Descriptive product name"
            required
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <FieldLabel
            htmlFor="inventory-description"
            label="Description"
          />
          <Textarea
            id="inventory-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Narrative about the product, specification, configuration."
            rows={2}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-unit-price" label="Unit price" />
          <Input
            id="inventory-unit-price"
            type="number"
            min="0"
            step="0.01"
            value={unitPrice}
            onChange={(event) => setUnitPrice(Number(event.target.value))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-cost-price" label="Cost price" />
          <Input
            id="inventory-cost-price"
            type="number"
            min="0"
            step="0.01"
            value={costPrice}
            onChange={(event) => setCostPrice(Number(event.target.value))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-reorder" label="Reorder point" />
          <Input
            id="inventory-reorder"
            type="number"
            min="0"
            value={reorderPoint}
            onChange={(event) => setReorderPoint(Number(event.target.value))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="inventory-tax" label="Tax %" />
          <Input
            id="inventory-tax"
            type="number"
            min="0"
            step="0.01"
            value={taxRate}
            onChange={(event) => setTaxRate(Number(event.target.value))}
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <FieldLabel
            htmlFor="inventory-preferred"
            label="Preferred warehouse"
          />
          <Select
            id="inventory-preferred"
            value={preferredWarehouse}
            onChange={(event) => setPreferredWarehouse(event.target.value)}
          >
            <option value="">Auto-assign based on stock</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="md:col-span-2">
          <h4 className="text-sm font-semibold text-slate-600">
            Opening stock allocation
          </h4>
          <div className="mt-2 grid gap-3 md:grid-cols-3">
            {warehouses.map((warehouse) => (
              <div
                key={warehouse.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-white/70 p-3"
              >
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {warehouse.name}
                </p>
                <Input
                  type="number"
                  min="0"
                  value={stock[warehouse.id] ?? 0}
                  onChange={(event) =>
                    handleStockChange(warehouse.id, event.target.value)
                  }
                />
              </div>
            ))}
            {warehouses.length === 0 && (
              <p className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white/60 p-4 text-sm text-slate-500">
                Add warehouses to start recording location-wise stock.
              </p>
            )}
          </div>
        </div>
        <ErrorText message={error} />
        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" className="whitespace-nowrap">
            Create Inventory Item
          </Button>
        </div>
      </form>
    </Card>
  );
};
