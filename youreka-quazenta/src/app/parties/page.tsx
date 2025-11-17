'use client';

import { Card } from "@/components/ui/Card";
import { PartyForm } from "@/components/parties/PartyForm";
import { PartyTable } from "@/components/parties/PartyTable";

export default function PartyManagementPage() {
  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Party Management"
        subtitle="Separate onboarding flows for customers and vendors with GST compliance."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <PartyForm type="customer" />
          <PartyForm type="vendor" />
        </div>
      </Card>

      <PartyTable />
    </div>
  );
}
