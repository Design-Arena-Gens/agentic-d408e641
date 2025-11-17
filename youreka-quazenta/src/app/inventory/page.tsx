'use client';

import { InventoryForm } from "@/components/inventory/InventoryForm";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { WarehouseManager } from "@/components/inventory/WarehouseManager";

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-6">
      <InventoryForm />
      <InventoryTable />
      <WarehouseManager />
    </div>
  );
}
