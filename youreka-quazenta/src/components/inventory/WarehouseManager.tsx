"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { Warehouse } from "@/lib/types";
import { useState } from "react";

export const WarehouseManager = () => {
  const {
    state: { warehouses },
    addWarehouse,
    updateWarehouse,
    removeWarehouse,
  } = useAppData();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");

  const [editing, setEditing] = useState<Warehouse | null>(null);

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    addWarehouse({
      name,
      location,
      contact,
    });
    setName("");
    setLocation("");
    setContact("");
  };

  const beginEdit = (warehouse: Warehouse) => {
    setEditing({ ...warehouse });
  };

  const saveEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    updateWarehouse(editing.id, editing);
    setEditing(null);
  };

  const cancelEdit = () => setEditing(null);

  return (
    <Card
      title="Warehouse Directory"
      subtitle="Track multiple locations, contacts, and assign inventory for precise fulfilment."
    >
      <form
        className="grid gap-4 md:grid-cols-3"
        onSubmit={handleCreate}
        noValidate
      >
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="warehouse-name" label="Warehouse name" />
          <Input
            id="warehouse-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Chennai Distribution Hub"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="warehouse-location" label="Location" />
          <Input
            id="warehouse-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City, State"
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="warehouse-contact" label="Contact" />
          <Input
            id="warehouse-contact"
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="+91 90000 00000"
          />
        </div>
        <div className="md:col-span-3 flex justify-end">
          <Button type="submit" className="whitespace-nowrap">
            Add Warehouse
          </Button>
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {warehouses.map((warehouse) =>
          editing?.id === warehouse.id ? (
            <form
              key={warehouse.id}
              onSubmit={saveEdit}
              className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white/70 p-4 md:grid-cols-3"
            >
              <Input
                value={editing.name}
                onChange={(event) =>
                  setEditing((prev) =>
                    prev ? { ...prev, name: event.target.value } : prev,
                  )
                }
                required
              />
              <Input
                value={editing.location ?? ""}
                onChange={(event) =>
                  setEditing((prev) =>
                    prev ? { ...prev, location: event.target.value } : prev,
                  )
                }
              />
              <Input
                value={editing.contact ?? ""}
                onChange={(event) =>
                  setEditing((prev) =>
                    prev ? { ...prev, contact: event.target.value } : prev,
                  )
                }
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  Cancel
                </Button>
                <Button type="submit">Update</Button>
              </div>
            </form>
          ) : (
            <div
              key={warehouse.id}
              className="flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white/70 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h4 className="font-semibold text-[var(--foreground)]">
                  {warehouse.name}
                </h4>
                <p className="text-sm text-slate-500">
                  {warehouse.location ?? "Location not specified"}
                </p>
                <p className="text-xs text-slate-400">
                  Updated {new Date(warehouse.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => beginEdit(warehouse)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeWarehouse(warehouse.id)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ),
        )}
      </div>
    </Card>
  );
};
