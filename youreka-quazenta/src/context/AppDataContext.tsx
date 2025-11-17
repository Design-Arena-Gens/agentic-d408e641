/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  AppDataContextShape,
  AppSettings,
  AppState,
  Invoice,
  InvoiceStatus,
  JournalEntry,
  JournalLine,
  Party,
  Account,
  InventoryItem,
  Warehouse,
  AppStateKey,
} from "@/lib/types";
import { createDefaultState } from "@/lib/defaultData";
import { clearAppState, loadAppState, saveAppState } from "@/lib/db";
import { createId, isoNow, sum } from "@/lib/utils";

type Updater<T> = (prev: T) => T;

const AppDataContext = createContext<AppDataContextShape | undefined>(undefined);

const findAccountByName = (accounts: Account[], name: string) =>
  accounts.find(
    (account) => account.name.toLowerCase() === name.toLowerCase(),
  );

const deepClone = <T,>(value: T): T => {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
};

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(createDefaultState);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    loadAppState()
      .then((persisted) => {
        if (!active || !persisted) return;
        setState(persisted);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    void saveAppState(state);
  }, [state, loading]);

  const updateState = useCallback((updater: Updater<AppState>) => {
    setState((previous) => updater(deepClone(previous)));
  }, []);

  const modifyCollection = useCallback(
    <K extends AppStateKey>(
      key: K,
      modifier: (collection: AppState[K]) => AppState[K],
    ) => {
      updateState((previous) => {
        previous[key] = modifier(deepClone(previous[key]));
        return previous;
      });
    },
    [updateState],
  );

  const addAccount = useCallback(
    (account: Omit<Account, "id">) => {
      modifyCollection("accounts", (accounts) => [
        ...accounts,
        { ...account, id: createId(), createdAt: isoNow() } as Account,
      ]);
    },
    [modifyCollection],
  );

  const updateAccount = useCallback(
    (accountId: string, patch: Partial<Account>) => {
      modifyCollection("accounts", (accounts) =>
        accounts.map((account) =>
          account.id === accountId ? { ...account, ...patch } : account,
        ),
      );
    },
    [modifyCollection],
  );

  const removeAccount = useCallback(
    (accountId: string) => {
      modifyCollection("accounts", (accounts) =>
        accounts.filter(
          (account) => account.id !== accountId || account.isDefault,
        ),
      );
    },
    [modifyCollection],
  );

  const ensureBalancedEntry = (lines: JournalLine[]) => {
    const totalDebit = sum(lines.map((line) => line.debit));
    const totalCredit = sum(lines.map((line) => line.credit));

    if (Math.abs(totalDebit - totalCredit) > 0.001) {
      throw new Error(
        `Unbalanced journal entry. Debit ${totalDebit.toFixed(2)} does not equal credit ${totalCredit.toFixed(2)}.`,
      );
    }
  };

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "createdAt">) => {
      ensureBalancedEntry(entry.lines);
      modifyCollection("journalEntries", (journal) => [
        {
          ...entry,
          id: createId(),
          createdAt: isoNow(),
        },
        ...journal,
      ]);
    },
    [modifyCollection],
  );

  const addParty = useCallback(
    (party: Omit<Party, "id" | "createdAt" | "updatedAt">) => {
      const timestamp = isoNow();
      modifyCollection("parties", (parties) => [
        {
          ...party,
          id: createId(),
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        ...parties,
      ]);
    },
    [modifyCollection],
  );

  const updateParty = useCallback(
    (partyId: string, patch: Partial<Party>) => {
      modifyCollection("parties", (parties) =>
        parties.map((party) =>
          party.id === partyId
            ? { ...party, ...patch, updatedAt: isoNow() }
            : party,
        ),
      );
    },
    [modifyCollection],
  );

  const removeParty = useCallback(
    (partyId: string) => {
      modifyCollection("parties", (parties) =>
        parties.filter((party) => party.id !== partyId),
      );
    },
    [modifyCollection],
  );

  const addWarehouse = useCallback(
    (warehouse: Omit<Warehouse, "id" | "createdAt" | "updatedAt">) => {
      const timestamp = isoNow();
      modifyCollection("warehouses", (warehouses) => [
        {
          ...warehouse,
          id: createId(),
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        ...warehouses,
      ]);
    },
    [modifyCollection],
  );

  const updateWarehouse = useCallback(
    (warehouseId: string, patch: Partial<Warehouse>) => {
      modifyCollection("warehouses", (warehouses) =>
        warehouses.map((warehouse) =>
          warehouse.id === warehouseId
            ? { ...warehouse, ...patch, updatedAt: isoNow() }
            : warehouse,
        ),
      );
    },
    [modifyCollection],
  );

  const removeWarehouse = useCallback(
    (warehouseId: string) => {
      modifyCollection("warehouses", (warehouses) =>
        warehouses.filter((warehouse) => warehouse.id !== warehouseId),
      );
    },
    [modifyCollection],
  );

  const addInventoryItem = useCallback(
    (item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) => {
      const timestamp = isoNow();
      modifyCollection("inventoryItems", (items) => [
        {
          ...item,
          id: createId(),
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        ...items,
      ]);
    },
    [modifyCollection],
  );

  const updateInventoryItem = useCallback(
    (itemId: string, patch: Partial<InventoryItem>) => {
      modifyCollection("inventoryItems", (items) =>
        items.map((item) =>
          item.id === itemId
            ? { ...item, ...patch, updatedAt: isoNow() }
            : item,
        ),
      );
    },
    [modifyCollection],
  );

  const removeInventoryItem = useCallback(
    (itemId: string) => {
      modifyCollection("inventoryItems", (items) =>
        items.filter((item) => item.id !== itemId),
      );
    },
    [modifyCollection],
  );

  const generateJournalForInvoice = (
    invoice: Invoice,
    currentState: AppState,
  ): JournalEntry | undefined => {
    const accounts = currentState.accounts;
    const receivable = findAccountByName(accounts, "Accounts Receivable");
    const sales = findAccountByName(accounts, "Sales Revenue");
    const gst = findAccountByName(accounts, "GST Payable");
    const inventory = findAccountByName(accounts, "Inventory");
    const cogs = findAccountByName(accounts, "Cost of Goods Sold");

    if (!receivable || !sales || !inventory || !cogs || !gst) {
      return undefined;
    }

    const costTotal = invoice.lines.reduce((total, line) => {
      const item = currentState.inventoryItems.find(
        (inventoryItem) => inventoryItem.id === line.itemId,
      );
      if (!item) return total;
      return total + line.quantity * item.costPrice;
    }, 0);

    const lines: JournalLine[] = [
      {
        id: createId(),
        accountId: receivable.id,
        debit: invoice.totals.grandTotal,
        credit: 0,
        description: `Invoice ${invoice.invoiceNumber} receivable`,
      },
      {
        id: createId(),
        accountId: sales.id,
        debit: 0,
        credit: invoice.totals.subTotal - invoice.totals.discountTotal,
        description: `Sales for invoice ${invoice.invoiceNumber}`,
      },
      {
        id: createId(),
        accountId: gst.id,
        debit: 0,
        credit: invoice.totals.taxTotal,
        description: `GST collected on invoice ${invoice.invoiceNumber}`,
      },
      {
        id: createId(),
        accountId: cogs.id,
        debit: costTotal,
        credit: 0,
        description: `COGS for invoice ${invoice.invoiceNumber}`,
      },
      {
        id: createId(),
        accountId: inventory.id,
        debit: 0,
        credit: costTotal,
        description: `Inventory reduction for invoice ${invoice.invoiceNumber}`,
      },
    ];

    ensureBalancedEntry(lines);

    return {
      id: createId(),
      reference: invoice.invoiceNumber,
      date: invoice.date,
      narration: invoice.notes,
      lines,
      createdAt: isoNow(),
      linkedInvoiceId: invoice.id,
    };
  };

  const addInvoice = useCallback(
    (input: Omit<Invoice, "id" | "createdAt" | "updatedAt">) => {
      updateState((draft) => {
        const timestamp = isoNow();
        const invoice: Invoice = {
          ...input,
          id: createId(),
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        const updatedInventory = draft.inventoryItems.map((item) => {
          const line = invoice.lines.find(
            (invoiceLine) => invoiceLine.itemId === item.id,
          );
          if (!line) return item;

          const currentStock = item.stock.map((quantity) => ({ ...quantity }));
          const warehouseStock = currentStock.find(
            (stock) => stock.warehouseId === line.warehouseId,
          );
          const totalAvailable = currentStock.reduce(
            (total, stock) => total + stock.quantity,
            0,
          );
          if (totalAvailable < line.quantity) {
            throw new Error(
              `Insufficient stock for ${item.name}. Requested ${line.quantity}, available ${totalAvailable}.`,
            );
          }
          if (warehouseStock) {
            warehouseStock.quantity = Math.max(
              0,
              warehouseStock.quantity - line.quantity,
            );
          } else {
            currentStock.push({
              warehouseId: line.warehouseId,
              quantity: 0,
            });
          }

          return {
            ...item,
            stock: currentStock,
            updatedAt: timestamp,
          };
        });

        draft.inventoryItems = updatedInventory;
        draft.invoices = [invoice, ...draft.invoices];

        const journalEntry = generateJournalForInvoice(invoice, draft);
        if (journalEntry) {
          draft.journalEntries = [journalEntry, ...draft.journalEntries];
        }

        return draft;
      });
    },
    [updateState],
  );

  const updateInvoiceStatus = useCallback(
    (invoiceId: string, status: InvoiceStatus) => {
      modifyCollection("invoices", (invoices) =>
        invoices.map((invoice) =>
          invoice.id === invoiceId
            ? { ...invoice, status, updatedAt: isoNow() }
            : invoice,
        ),
      );
    },
    [modifyCollection],
  );

  const updateSettings = useCallback(
    (partialSettings: Partial<AppSettings>) => {
      setState((previous) => ({
        ...previous,
        settings: {
          ...previous.settings,
          ...partialSettings,
          firm: {
            ...previous.settings.firm,
            ...(partialSettings.firm ?? {}),
          },
          auth: {
            ...previous.settings.auth,
            ...(partialSettings.auth ?? {}),
          },
        },
      }));
    },
    [],
  );

  const contextValue = useMemo<AppDataContextShape>(
    () => ({
      state,
      loading,
      addAccount,
      updateAccount,
      removeAccount,
      addJournalEntry,
      addParty,
      updateParty,
      removeParty,
      addWarehouse,
      updateWarehouse,
      removeWarehouse,
      addInventoryItem,
      updateInventoryItem,
      removeInventoryItem,
      addInvoice,
      updateInvoiceStatus,
      updateSettings,
    }),
    [
      state,
      loading,
      addAccount,
      updateAccount,
      removeAccount,
      addJournalEntry,
      addParty,
      updateParty,
      removeParty,
      addWarehouse,
      updateWarehouse,
      removeWarehouse,
      addInventoryItem,
      updateInventoryItem,
      removeInventoryItem,
      addInvoice,
      updateInvoiceStatus,
      updateSettings,
    ],
  );

  return (
    <AppDataContext.Provider value={contextValue}>
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
};

export const useResetAppData = () => clearAppState;
