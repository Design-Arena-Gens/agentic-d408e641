"use client";

import { Card } from "@/components/ui/Card";
import { useAppData } from "@/context/AppDataContext";
import { ensureChartRegistration } from "@/lib/chart";
import { formatCurrency } from "@/lib/utils";
import { Bar, Line, Pie } from "react-chartjs-2";
import { useMemo } from "react";
import { format, parseISO } from "date-fns";

ensureChartRegistration();

const monthKey = (date: string) => format(parseISO(date), "MMM yyyy");

export const DashboardCharts = () => {
  const {
    state: { invoices, journalEntries, settings },
  } = useAppData();

  const charts = useMemo(() => {
    const currency = settings.firm.currency;
    const revenueByMonth: Record<string, number> = {};
    const expenseByMonth: Record<string, number> = {};

    invoices.forEach((invoice) => {
      const key = monthKey(invoice.date);
      revenueByMonth[key] =
        (revenueByMonth[key] ?? 0) + invoice.totals.grandTotal;
    });

    journalEntries.forEach((entry) => {
      const key = monthKey(entry.date);
      const totalDebits = entry.lines.reduce(
        (total, line) => total + line.debit,
        0,
      );
      expenseByMonth[key] = (expenseByMonth[key] ?? 0) + totalDebits;
    });

    const months = Array.from(
      new Set([...Object.keys(revenueByMonth), ...Object.keys(expenseByMonth)]),
    ).slice(-6);

    const revenueData = months.map((month) => revenueByMonth[month] ?? 0);
    const expenseData = months.map((month) => expenseByMonth[month] ?? 0);

    const income = revenueData.reduce((acc, val) => acc + val, 0);
    const expenses = expenseData.reduce((acc, val) => acc + val, 0);
    const profit = income - expenses;

    const profitability = [
      {
        label: "Revenue",
        value: income,
        color: "#0d8aa4",
      },
      {
        label: "Expenses",
        value: expenses,
        color: "#df3e46",
      },
      {
        label: "Net Profit",
        value: profit,
        color: "#3fbf80",
      },
    ];

    return {
      currency,
      months,
      revenueData,
      expenseData,
      profitability,
    };
  }, [invoices, journalEntries, settings.firm.currency]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card
        title="Revenue vs Expenses"
        subtitle="Last 6 months trendline for issued invoices vs booked expenses"
      >
        <div style={{ height: 280 }}>
          <Line
            aria-label="Revenue versus expenses line chart"
            data={{
              labels: charts.months,
              datasets: [
                {
                  label: "Revenue",
                  data: charts.revenueData,
                  tension: 0.4,
                  borderColor: "#0d8aa4",
                  backgroundColor: "rgba(13, 138, 164, 0.16)",
                  fill: true,
                },
                {
                  label: "Expenses",
                  data: charts.expenseData,
                  tension: 0.4,
                  borderColor: "#df3e46",
                  backgroundColor: "rgba(223, 62, 70, 0.16)",
                  fill: true,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
                tooltip: {
                  callbacks: {
                    label: (context) => {
                      const value =
                        typeof context.parsed.y === "number"
                          ? context.parsed.y
                          : 0;
                      return `${context.dataset.label}: ${formatCurrency(value, charts.currency)}`;
                    },
                  },
                },
              },
              scales: {
                y: {
                  ticks: {
                    callback: (value) =>
                      formatCurrency(Number(value), charts.currency),
                  },
                },
              },
            }}
          />
        </div>
      </Card>

      <Card
        title="Performance Pulse"
        subtitle="Net profitability distribution across revenue, expenses, and margins"
      >
        <div style={{ height: 280 }}>
          <Pie
            aria-label="Profitability distribution pie chart"
            data={{
              labels: charts.profitability.map((item) => item.label),
              datasets: [
                {
                  data: charts.profitability.map((item) => item.value),
                  backgroundColor: charts.profitability.map(
                    (item) => item.color,
                  ),
                },
              ],
            }}
            options={{
              maintainAspectRatio: false,
              plugins: {
                tooltip: {
                  callbacks: {
                    label: (context) => {
                      const value =
                        typeof context.parsed === "number"
                          ? context.parsed
                          : 0;
                      return `${context.label}: ${formatCurrency(value, charts.currency)}`;
                    },
                  },
                },
              },
            }}
          />
        </div>
        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {charts.profitability.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-white/60 p-4 text-center shadow-inner shadow-[var(--shadow-card)]/20"
            >
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                {item.label}
              </dt>
              <dd className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                {formatCurrency(item.value, charts.currency)}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card
        title="Invoice Momentum"
        subtitle="Issued invoices tracked against month-over-month targets"
        className="lg:col-span-2"
      >
        <div style={{ height: 320 }}>
          <Bar
            aria-label="Invoice totals bar chart"
            data={{
              labels: charts.months,
              datasets: [
                {
                  label: "Invoices",
                  data: charts.revenueData,
                  backgroundColor: "#0d8aa4",
                  borderRadius: 12,
                  barThickness: 32,
                },
              ],
            }}
            options={{
              indexAxis: "x",
              maintainAspectRatio: false,
              plugins: {
                tooltip: {
                  callbacks: {
                    label: (context) => {
                      const value =
                        typeof context.parsed.y === "number"
                          ? context.parsed.y
                          : 0;
                      return `${context.dataset.label}: ${formatCurrency(value, charts.currency)}`;
                    },
                  },
                },
              },
              scales: {
                y: {
                  ticks: {
                    callback: (value) =>
                      formatCurrency(Number(value), charts.currency),
                  },
                },
              },
            }}
          />
        </div>
      </Card>
    </div>
  );
};
