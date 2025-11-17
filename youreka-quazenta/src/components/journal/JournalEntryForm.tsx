"use client";

import { useAppData } from "@/context/AppDataContext";
import { createId, formatCurrency } from "@/lib/utils";
import { JournalLine } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea, FieldLabel, ErrorText } from "@/components/ui/Form";
import { useMemo, useState } from "react";
import { format } from "date-fns";

interface JournalEntryFormProps {
  onCreated?: () => void;
}

type EditableLine = Omit<JournalLine, "id"> & { id: string };

const createEmptyLine = (accountId: string | undefined): EditableLine => ({
  id: createId(),
  accountId: accountId ?? "",
  description: "",
  debit: 0,
  credit: 0,
});

export const JournalEntryForm = ({ onCreated }: JournalEntryFormProps) => {
  const {
    state: { accounts, settings },
    addJournalEntry,
  } = useAppData();

  const currency = settings.firm.currency;

  const [date, setDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [reference, setReference] = useState<string>("");
  const [narration, setNarration] = useState<string>("");
  const [lines, setLines] = useState<EditableLine[]>([
    createEmptyLine(accounts[0]?.id),
    createEmptyLine(accounts[1]?.id),
  ]);
  const [error, setError] = useState<string>();

  const totals = useMemo(() => {
    return {
      debit: lines.reduce((total, line) => total + (line.debit || 0), 0),
      credit: lines.reduce((total, line) => total + (line.credit || 0), 0),
    };
  }, [lines]);

  const resetForm = () => {
    setReference("");
    setNarration("");
    setLines([
      createEmptyLine(accounts[0]?.id),
      createEmptyLine(accounts[1]?.id),
    ]);
    setError(undefined);
  };

  const updateLine = (id: string, patch: Partial<EditableLine>) => {
    setLines((current) =>
      current.map((line) =>
        line.id === id ? { ...line, ...patch } : line,
      ),
    );
  };

  const handleDebitChange = (id: string, value: string) => {
    const numeric = Number(value);
    updateLine(id, {
      debit: Number.isFinite(numeric) ? numeric : 0,
      credit: 0,
    });
  };

  const handleCreditChange = (id: string, value: string) => {
    const numeric = Number(value);
    updateLine(id, {
      credit: Number.isFinite(numeric) ? numeric : 0,
      debit: 0,
    });
  };

  const addLine = () => {
    setLines((current) => [
      ...current,
      createEmptyLine(accounts[0]?.id),
    ]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 2) return;
    setLines((current) => current.filter((line) => line.id !== id));
  };

  const validate = () => {
    if (!reference.trim()) {
      return "Reference is required.";
    }
    if (lines.some((line) => !line.accountId)) {
      return "All lines must have an account selected.";
    }
    if (totals.debit === 0 || totals.credit === 0) {
      return "Enter at least one debit and one credit line.";
    }
    if (Math.abs(totals.debit - totals.credit) > 0.001) {
      return "Entry is out of balance. Debits must equal credits.";
    }
    return undefined;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }

    try {
      addJournalEntry({
        date,
        reference,
        narration,
        lines: lines.map((line) => ({
          ...line,
          id: createId(),
          debit: Number(line.debit) || 0,
          credit: Number(line.credit) || 0,
        })),
      });
      resetForm();
      onCreated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create entry.");
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="journal-date" label="Entry Date" />
          <Input
            id="journal-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel
            htmlFor="journal-reference"
            label="Reference"
            hint="Invoice number, voucher id or custom code"
          />
          <Input
            id="journal-reference"
            placeholder="e.g. JV-00045"
            value={reference}
            onChange={(event) => setReference(event.target.value.toUpperCase())}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel
            htmlFor="journal-narration"
            label="Narration"
            hint="Visible on ledger and reports"
          />
          <Textarea
            id="journal-narration"
            placeholder="Narration for this journal entry"
            value={narration}
            onChange={(event) => setNarration(event.target.value)}
            rows={1}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-white/60">
        <table className="min-w-full border-collapse text-sm">
          <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">
                Account
              </th>
              <th scope="col" className="px-4 py-3 text-left">
                Description
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Debit
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Credit
              </th>
              <th scope="col" className="px-4 py-3 text-center">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {lines.map((line, index) => (
              <tr key={line.id} className="bg-white/70">
                <td className="px-4 py-2">
                  <Select
                    aria-label={`Account line ${index + 1}`}
                    value={line.accountId}
                    onChange={(event) =>
                      updateLine(line.id, { accountId: event.target.value })
                    }
                    required
                  >
                    <option value="">Select account</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.code} · {account.name}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="px-4 py-2">
                  <Input
                    placeholder="Line description"
                    value={line.description}
                    onChange={(event) =>
                      updateLine(line.id, { description: event.target.value })
                    }
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={line.debit}
                    onChange={(event) =>
                      handleDebitChange(line.id, event.target.value)
                    }
                    className="text-right"
                    aria-label={`Debit amount line ${index + 1}`}
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={line.credit}
                    onChange={(event) =>
                      handleCreditChange(line.id, event.target.value)
                    }
                    className="text-right"
                    aria-label={`Credit amount line ${index + 1}`}
                  />
                </td>
                <td className="px-4 py-2 text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-xs"
                    onClick={() => removeLine(line.id)}
                    disabled={lines.length <= 2}
                  >
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-white">
            <tr>
              <td />
              <td className="px-4 py-3 text-right text-xs uppercase tracking-wide text-slate-500">
                Totals
              </td>
              <td className="px-4 py-3 text-right font-medium text-emerald-600">
                {formatCurrency(totals.debit, currency)}
              </td>
              <td className="px-4 py-3 text-right font-medium text-[var(--danger-500)]">
                {formatCurrency(totals.credit, currency)}
              </td>
              <td className="px-4 py-3 text-center">
                <Button
                  type="button"
                  variant="secondary"
                  className="text-xs"
                  onClick={addLine}
                >
                  Add Line
                </Button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <ErrorText message={error} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Balancing enforced automatically. Debits must equal credits before you
          can post.
        </p>
        <Button type="submit" disabled={totals.debit === 0}>
          Post Journal Entry
        </Button>
      </div>
    </form>
  );
};
