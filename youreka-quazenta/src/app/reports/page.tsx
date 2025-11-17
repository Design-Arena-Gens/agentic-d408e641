'use client';

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import {
  calculateBalanceSheet,
  calculateProfitAndLoss,
  calculateTrialBalance,
  buildLedger,
} from "@/lib/reports";
import {
  exportBalanceSheetPdf,
  exportLedgerPdf,
  exportProfitAndLossPdf,
} from "@/lib/pdf";
import { formatCurrency } from "@/lib/utils";
import { format, isAfter, isBefore, parseISO } from "date-fns";
import { useMemo, useState } from "react";

const downloadCsv = (filename: string, headers: string[], rows: string[][]) => {
  const content = [headers.join(","), ...rows.map((row) => row.join(","))].join(
    "\n",
  );
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export default function ReportsPage() {
  const {
    state: { journalEntries, accounts, settings },
  } = useAppData();
  const [startDate, setStartDate] = useState(
    format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), "yyyy-MM-dd"),
  );
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [ledgerAccountId, setLedgerAccountId] = useState(accounts[0]?.id ?? "");

  const filteredEntries = useMemo(() => {
    return journalEntries.filter((entry) => {
      const entryDate = parseISO(entry.date);
      if (startDate && isBefore(entryDate, parseISO(startDate))) return false;
      if (endDate && isAfter(entryDate, parseISO(endDate))) return false;
      return true;
    });
  }, [journalEntries, startDate, endDate]);

  const trialBalance = useMemo(
    () => calculateTrialBalance(accounts, filteredEntries),
    [accounts, filteredEntries],
  );
  const profitAndLoss = useMemo(
    () => calculateProfitAndLoss(accounts, filteredEntries),
    [accounts, filteredEntries],
  );
  const balanceSheet = useMemo(
    () => calculateBalanceSheet(accounts, filteredEntries),
    [accounts, filteredEntries],
  );
  const ledger = useMemo(
    () => buildLedger(ledgerAccountId, filteredEntries),
    [ledgerAccountId, filteredEntries],
  );
  const ledgerAccount = accounts.find(
    (account) => account.id === ledgerAccountId,
  );

  const currency = settings.firm.currency;
  const periodLabel = `${startDate || "Beginning"} to ${endDate || "Today"}`;

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Report Parameters"
        subtitle="Tune your financial reporting windows and ledger focus."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="reports-start" label="Start date" />
            <Input
              id="reports-start"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="reports-end" label="End date" />
            <Input
              id="reports-end"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="reports-ledger" label="Ledger focus" />
            <Select
              id="reports-ledger"
              value={ledgerAccountId}
              onChange={(event) => setLedgerAccountId(event.target.value)}
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.code} · {account.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Card
        title="Profit & Loss Statement"
        subtitle={`${periodLabel} • Income vs expenditure summary`}
        action={
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  "profit-and-loss",
                  ["Account", "Amount"],
                  [
                    ...profitAndLoss.income.map((row) => [
                      row.account.name,
                      row.amount.toString(),
                    ]),
                    ...profitAndLoss.expenses.map((row) => [
                      row.account.name,
                      row.amount.toString(),
                    ]),
                  ],
                )
              }
            >
              Export CSV
            </Button>
            <Button
              type="button"
              onClick={() =>
                exportProfitAndLossPdf(profitAndLoss, settings, periodLabel)
              }
            >
              Export PDF
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-600">Income</h3>
            <ul className="mt-2 space-y-2">
              {profitAndLoss.income.map((row) => (
                <li
                  key={row.account.id}
                  className="flex items-center justify-between rounded-xl bg-white/70 px-4 py-2 text-sm"
                >
                  <span>{row.account.name}</span>
                  <span className="font-medium text-[var(--primary-600)]">
                    {formatCurrency(row.amount, currency)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              Total income: {formatCurrency(profitAndLoss.totalIncome, currency)}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-600">Expenses</h3>
            <ul className="mt-2 space-y-2">
              {profitAndLoss.expenses.map((row) => (
                <li
                  key={row.account.id}
                  className="flex items-center justify-between rounded-xl bg-white/70 px-4 py-2 text-sm"
                >
                  <span>{row.account.name}</span>
                  <span className="font-medium text-[var(--danger-500)]">
                    {formatCurrency(row.amount, currency)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              Total expense:{" "}
              {formatCurrency(profitAndLoss.totalExpense, currency)}
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-[var(--accent-500)]/10 px-4 py-3 text-sm font-semibold text-[var(--accent-600)]">
          Net {profitAndLoss.netProfit >= 0 ? "Profit" : "Loss"}:{" "}
          {formatCurrency(profitAndLoss.netProfit, currency)}
        </div>
      </Card>

      <Card
        title="Balance Sheet"
        subtitle="Assets, liabilities, and equity snapshot"
        action={
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  "balance-sheet",
                  ["Type", "Account", "Amount"],
                  [
                    ...balanceSheet.assets.accounts.map((row) => [
                      "Asset",
                      row.account.name,
                      row.amount.toString(),
                    ]),
                    ...balanceSheet.liabilities.accounts.map((row) => [
                      "Liability",
                      row.account.name,
                      row.amount.toString(),
                    ]),
                    ...balanceSheet.equity.accounts.map((row) => [
                      "Equity",
                      row.account.name,
                      row.amount.toString(),
                    ]),
                  ],
                )
              }
            >
              Export CSV
            </Button>
            <Button
              type="button"
              onClick={() =>
                exportBalanceSheetPdf(
                  balanceSheet,
                  settings,
                  format(parseISO(endDate), settings.firm.dateFormat || "dd/MM/yyyy"),
                )
              }
            >
              Export PDF
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-3">
          {[balanceSheet.assets, balanceSheet.liabilities, balanceSheet.equity].map(
            (section) => (
              <div key={section.label} className="rounded-2xl bg-white/70 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-600">
                  {section.label}
                </h3>
                <ul className="mt-2 space-y-2 text-sm">
                  {section.accounts.map((row) => (
                    <li
                      key={row.account.id}
                      className="flex items-center justify-between"
                    >
                      <span>{row.account.name}</span>
                      <span>{formatCurrency(row.amount, currency)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                  Total {section.label.toLowerCase()}:{" "}
                  {formatCurrency(section.total, currency)}
                </p>
              </div>
            ),
          )}
        </div>
      </Card>

      <Card
        title="Trial Balance"
        subtitle="Debits and credits should align across the selected period."
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              downloadCsv(
                "trial-balance",
                ["Account", "Debit", "Credit"],
                trialBalance.map((row) => [
                  row.account.name,
                  row.debit.toString(),
                  row.credit.toString(),
                ]),
              )
            }
          >
            Export CSV
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-full table-fixed border-collapse text-left text-sm">
            <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Account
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
              {trialBalance.map((row) => (
                <tr key={row.account.id} className="bg-white/70">
                  <td className="px-4 py-3">{row.account.name}</td>
                  <td className="px-4 py-3 text-right text-emerald-600">
                    {formatCurrency(row.debit, currency)}
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--danger-500)]">
                    {formatCurrency(row.credit, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="Ledger"
        subtitle={`Detailed ledger for ${ledgerAccount?.name ?? ""}`}
        action={
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  `ledger-${ledgerAccount?.code ?? ""}`,
                  ["Date", "Reference", "Narration", "Debit", "Credit", "Balance"],
                  ledger.map((row) => [
                    row.date,
                    row.reference,
                    row.narration ?? "",
                    row.debit.toString(),
                    row.credit.toString(),
                    row.balance.toString(),
                  ]),
                )
              }
            >
              Export CSV
            </Button>
            {ledgerAccount && (
              <Button
                type="button"
                onClick={() => exportLedgerPdf(ledgerAccount, ledger, settings)}
              >
                Export PDF
              </Button>
            )}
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
                  Narration
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Debit
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Credit
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {ledger.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No activity recorded for this ledger in the selected range.
                  </td>
                </tr>
              ) : (
                ledger.map((row, index) => (
                  <tr key={`${row.reference}-${index}`} className="bg-white/70">
                    <td className="px-4 py-3">
                      {format(
                        parseISO(row.date),
                        settings.firm.dateFormat || "dd/MM/yyyy",
                      )}
                    </td>
                    <td className="px-4 py-3">{row.reference}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.narration ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-600">
                      {formatCurrency(row.debit, currency)}
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--danger-500)]">
                      {formatCurrency(row.credit, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[var(--foreground)]">
                      {formatCurrency(row.balance, currency)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
