"use client";

import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Form";
import { JournalEntry, Account } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { format, parseISO, isWithinInterval } from "date-fns";
import { useMemo, useState } from "react";

interface JournalTableProps {
  entries: JournalEntry[];
  accounts: Account[];
  currency: string;
  dateFormat: string;
}

type DateFilter = "all" | "30" | "quarter" | "year";

export const JournalTable = ({
  entries,
  accounts,
  currency,
  dateFormat,
}: JournalTableProps) => {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("30");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const now = new Date();
    let rangeStart: Date | undefined;
    if (dateFilter === "30") {
      rangeStart = new Date(now);
      rangeStart.setDate(now.getDate() - 30);
    } else if (dateFilter === "quarter") {
      rangeStart = new Date(now);
      rangeStart.setMonth(now.getMonth() - 3);
    } else if (dateFilter === "year") {
      rangeStart = new Date(now);
      rangeStart.setFullYear(now.getFullYear() - 1);
    }

    return entries
      .filter((entry) => {
        const entryDate = parseISO(entry.date);
        if (
          rangeStart &&
          !isWithinInterval(entryDate, { start: rangeStart, end: now })
        ) {
          return false;
        }
        if (!search.trim()) return true;
        const haystack =
          `${entry.reference} ${entry.narration ?? ""} ${entry.lines
            .map((line) => {
              const account = accounts.find(
                (candidate) => candidate.id === line.accountId,
              );
              return `${account?.name ?? ""} ${line.description ?? ""}`;
            })
            .join(" ")}`.toLowerCase();
        return haystack.includes(search.toLowerCase());
      })
      .sort((a, b) => {
        const result =
          parseISO(a.date).getTime() - parseISO(b.date).getTime();
        return sortOrder === "asc" ? result : -result;
      });
  }, [entries, search, accounts, dateFilter, sortOrder]);

  return (
    <Card
      title="Journal Register"
      subtitle="Chronological listing of all vouchers with account impact"
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            placeholder="Search reference, narration, account"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-52"
            aria-label="Search journal entries"
          />
          <Select
            aria-label="Filter journal by date range"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value as DateFilter)
            }
          >
            <option value="all">All time</option>
            <option value="30">Last 30 days</option>
            <option value="quarter">Last quarter</option>
            <option value="year">Last year</option>
          </Select>
          <Select
            aria-label="Sort order"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as "asc" | "desc")
            }
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </Select>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed border-collapse text-left text-sm">
          <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                Date
              </th>
              <th scope="col" className="px-4 py-3">
                Reference
              </th>
              <th scope="col" className="px-4 py-3">
                Ledger impact
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Debit
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Credit
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">
                  No journal entries found for the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((entry) => {
                const debitTotal = entry.lines.reduce(
                  (sum, line) => sum + line.debit,
                  0,
                );
                const creditTotal = entry.lines.reduce(
                  (sum, line) => sum + line.credit,
                  0,
                );

                return (
                  <tr key={entry.id} className="align-top">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {format(parseISO(entry.date), dateFormat)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[var(--foreground)]">
                      {entry.reference}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <ul className="space-y-1">
                        {entry.lines.map((line) => {
                          const account = accounts.find(
                            (candidate) => candidate.id === line.accountId,
                          );
                          return (
                            <li key={line.id}>
                              <span className="font-medium text-[var(--foreground)]">
                                {account?.name ?? "Unknown account"}
                              </span>
                              {line.description && (
                                <span className="text-xs text-slate-500">
                                  {" "}
                                  — {line.description}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-emerald-600">
                      {formatCurrency(debitTotal, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--danger-500)]">
                      {formatCurrency(creditTotal, currency)}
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
