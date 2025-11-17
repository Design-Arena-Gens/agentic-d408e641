'use client';

import { JournalEntryForm } from "@/components/journal/JournalEntryForm";
import { JournalTable } from "@/components/journal/JournalTable";
import { AccountManager } from "@/components/journal/AccountManager";
import { Card } from "@/components/ui/Card";
import { useAppData } from "@/context/AppDataContext";

export default function JournalPage() {
  const {
    state: { journalEntries, accounts, settings },
  } = useAppData();

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Journal Voucher"
        subtitle="Craft balanced double-entry postings with assisted account suggestions and validation."
      >
        <JournalEntryForm />
      </Card>

      <JournalTable
        entries={journalEntries}
        accounts={accounts}
        currency={settings.firm.currency}
        dateFormat={settings.firm.dateFormat || "dd/MM/yyyy"}
      />

      <AccountManager />
    </div>
  );
}
