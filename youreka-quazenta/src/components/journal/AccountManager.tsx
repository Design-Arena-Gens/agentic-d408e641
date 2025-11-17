"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { Account, AccountCategory } from "@/lib/types";
import { useState } from "react";

const categories: AccountCategory[] = [
  "Asset",
  "Liability",
  "Equity",
  "Income",
  "Expense",
];

export const AccountManager = () => {
  const { addAccount, updateAccount, removeAccount, state } = useAppData();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState<AccountCategory>("Asset");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState<Account | null>(null);

  const reset = () => {
    setName("");
    setCode("");
    setCategory("Asset");
    setDescription("");
  };

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !code.trim()) return;
    addAccount({
      name,
      code,
      category,
      description,
    });
    reset();
  };

  return (
    <Card
      title="Chart of Accounts"
      subtitle="Add granular ledgers with mapped groups to keep your statements compliant."
    >
      <form
        className="grid gap-4 md:grid-cols-2"
        onSubmit={handleCreate}
        noValidate
      >
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="account-name" label="Account name" />
          <Input
            id="account-name"
            placeholder="e.g. Office Expenses"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel
            htmlFor="account-code"
            label="Account code"
            hint="Use a logical numbering sequence"
          />
          <Input
            id="account-code"
            placeholder="e.g. 5401"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="account-category" label="Category" />
          <Select
            id="account-category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as AccountCategory)
            }
          >
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel
            htmlFor="account-description"
            label="Description"
            hint="Optional guidance for posting teams"
          />
          <Input
            id="account-description"
            placeholder="Enter description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div className="md:col-span-2 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {state.accounts.length} accounts currently configured.
          </p>
          <Button type="submit" className="whitespace-nowrap">
            Create Account
          </Button>
        </div>
      </form>
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full table-fixed border-collapse text-left text-sm">
          <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                Code
              </th>
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="px-4 py-3">
                Category
              </th>
              <th scope="col" className="px-4 py-3">
                Description
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {state.accounts.map((account) =>
              editing?.id === account.id ? (
                <tr key={account.id} className="bg-white/80">
                  <td className="px-4 py-3">
                    <Input
                      value={editing.code}
                      onChange={(event) =>
                        setEditing((prev) =>
                          prev ? { ...prev, code: event.target.value } : prev,
                        )
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      value={editing.name}
                      onChange={(event) =>
                        setEditing((prev) =>
                          prev ? { ...prev, name: event.target.value } : prev,
                        )
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      value={editing.category}
                      onChange={(event) =>
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                category: event.target
                                  .value as AccountCategory,
                              }
                            : prev,
                        )
                      }
                    >
                      {categories.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      value={editing.description ?? ""}
                      onChange={(event) =>
                        setEditing((prev) =>
                          prev
                            ? { ...prev, description: event.target.value }
                            : prev,
                        )
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setEditing(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          if (editing) {
                            updateAccount(editing.id, editing);
                            setEditing(null);
                          }
                        }}
                      >
                        Save
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={account.id} className="bg-white/70">
                  <td className="px-4 py-3 font-semibold text-[var(--foreground)]">
                    {account.code}
                  </td>
                  <td className="px-4 py-3">{account.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {account.category}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {account.description ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setEditing(account)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        onClick={() => removeAccount(account.id)}
                        disabled={account.isDefault}
                      >
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
