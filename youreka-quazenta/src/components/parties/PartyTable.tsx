"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorText, FieldLabel, Input, Select, Textarea } from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { Party } from "@/lib/types";
import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";

interface EditableParty extends Party {}

export const PartyTable = () => {
  const {
    state: { parties },
    updateParty,
    removeParty,
  } = useAppData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "customer" | "vendor">("all");
  const [editing, setEditing] = useState<EditableParty | null>(null);
  const [error, setError] = useState<string>();

  const filtered = useMemo(() => {
    return parties.filter((party) => {
      if (filter !== "all" && party.type !== filter) return false;
      if (!search.trim()) return true;
      const haystack = `${party.name} ${party.contactPerson ?? ""} ${
        party.email ?? ""
      } ${party.gstin ?? ""}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
  }, [parties, search, filter]);

  const beginEdit = (party: Party) => {
    setEditing({ ...party });
    setError(undefined);
  };

  const cancelEdit = () => {
    setEditing(null);
    setError(undefined);
  };

  const persistEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (editing.gstin && !/^[0-9A-Z]{15}$/.test(editing.gstin)) {
      setError("GSTIN must be 15 characters alphanumeric.");
      return;
    }
    updateParty(editing.id, editing);
    setEditing(null);
  };

  const handleDelete = (party: Party) => {
    if (
      confirm(
        `Do you want to permanently remove ${party.name}? This cannot be undone.`,
      )
    ) {
      removeParty(party.id);
    }
  };

  return (
    <Card
      title="Party directory"
      subtitle="Search, filter, and maintain complete records for customers and vendors."
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            placeholder="Search name, GSTIN, email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-60"
          />
          <Select
            value={filter}
            onChange={(event) => setFilter(event.target.value as typeof filter)}
          >
            <option value="all">All parties</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
          </Select>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed border-collapse text-left text-sm">
          <thead className="bg-[var(--primary-100)] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="px-4 py-3">
                Contact
              </th>
              <th scope="col" className="px-4 py-3">
                GSTIN
              </th>
              <th scope="col" className="px-4 py-3">
                Credit terms
              </th>
              <th scope="col" className="px-4 py-3">
                Updated
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  No parties match the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((party) =>
                editing?.id === party.id ? (
                  <tr key={party.id} className="bg-white/80">
                    <td colSpan={6} className="px-4 py-4 align-top">
                      <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={persistEdit}
                        noValidate
                      >
                        <div className="flex flex-col gap-2">
                          <FieldLabel
                            htmlFor="edit-name"
                            label="Name"
                          />
                          <Input
                            id="edit-name"
                            value={editing.name}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, name: event.target.value }
                                  : prev,
                              )
                            }
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel
                            htmlFor="edit-contact"
                            label="Contact person"
                          />
                          <Input
                            id="edit-contact"
                            value={editing.contactPerson ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, contactPerson: event.target.value }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-email" label="Email" />
                          <Input
                            id="edit-email"
                            type="email"
                            value={editing.email ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, email: event.target.value }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-phone" label="Phone" />
                          <Input
                            id="edit-phone"
                            value={editing.phone ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, phone: event.target.value }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-2 md:col-span-2">
                          <FieldLabel htmlFor="edit-address" label="Address" />
                          <Textarea
                            id="edit-address"
                            value={editing.address ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, address: event.target.value }
                                  : prev,
                              )
                            }
                            rows={2}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel htmlFor="edit-gstin" label="GSTIN" />
                          <Input
                            id="edit-gstin"
                            value={editing.gstin ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      gstin: event.target.value.toUpperCase(),
                                    }
                                  : prev,
                              )
                            }
                            maxLength={15}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <FieldLabel
                            htmlFor="edit-terms"
                            label="Credit terms"
                          />
                          <Input
                            id="edit-terms"
                            value={editing.creditTerms ?? ""}
                            onChange={(event) =>
                              setEditing((prev) =>
                                prev
                                  ? { ...prev, creditTerms: event.target.value }
                                  : prev,
                              )
                            }
                          />
                        </div>
                        <div className="md:col-span-2 flex items-center justify-between gap-3">
                          <ErrorText message={error} />
                          <div className="flex gap-2">
                            <Button type="button" variant="ghost" onClick={cancelEdit}>
                              Cancel
                            </Button>
                            <Button type="submit">Update</Button>
                          </div>
                        </div>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={party.id} className="bg-white/70">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">
                          {party.name}
                        </p>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          {party.type === "customer" ? "Customer" : "Vendor"}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <p>{party.contactPerson ?? "—"}</p>
                      <p className="text-xs text-slate-500">
                        {party.email ?? ""} {party.phone ? `• ${party.phone}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {party.gstin ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {party.creditTerms ?? "Custom"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {format(parseISO(party.updatedAt), "dd MMM yyyy")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => beginEdit(party)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => handleDelete(party)}
                        >
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
