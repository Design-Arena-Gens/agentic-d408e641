'use client';

import { InvoiceForm } from "@/components/invoicing/InvoiceForm";
import { InvoiceList } from "@/components/invoicing/InvoiceList";

export default function InvoicingPage() {
  return (
    <div className="flex flex-col gap-6">
      <InvoiceForm />
      <InvoiceList />
    </div>
  );
}
