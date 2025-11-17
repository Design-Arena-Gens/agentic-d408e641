"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  ErrorText,
  FieldLabel,
  Input,
  Select,
  Textarea,
} from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { hashPassword } from "@/lib/utils";
import { useState } from "react";

const currencyOptions = ["INR", "USD", "EUR", "GBP", "AED"];
const dateFormats = ["dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd"];

export default function SettingsPage() {
  const {
    state: { settings },
    updateSettings,
  } = useAppData();

  const [firm, setFirm] = useState({ ...settings.firm });
  const [auth, setAuth] = useState({ ...settings.auth });
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string>();
  const [profileSaved, setProfileSaved] = useState(false);
  const [securitySaved, setSecuritySaved] = useState(false);

  const handleFirmSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSettings({
      firm,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleSecuritySubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (newPassword) {
      if (newPassword.length < 8) {
        setPasswordError("Password must be at least 8 characters long.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setPasswordError("Passwords do not match.");
        return;
      }
      const hashed = await hashPassword(newPassword);
      updateSettings({
        auth: {
          ...auth,
          passwordHash: hashed,
          passwordLastUpdated: new Date().toISOString(),
        },
      });
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError(undefined);
    } else {
      updateSettings({
        auth,
      });
    }
    setSecuritySaved(true);
    setTimeout(() => setSecuritySaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Firm & Compliance Profile"
        subtitle="Centralise statutory information, GST identifiers, and registered addresses."
      >
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleFirmSubmit}>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-company" label="Company name" />
            <Input
              id="firm-company"
              value={firm.companyName}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, companyName: event.target.value }))
              }
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-legal" label="Legal name" />
            <Input
              id="firm-legal"
              value={firm.legalName ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, legalName: event.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-gstin" label="GSTIN" />
            <Input
              id="firm-gstin"
              value={firm.gstin ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({
                  ...prev,
                  gstin: event.target.value.toUpperCase(),
                }))
              }
              maxLength={15}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-pan" label="PAN" />
            <Input
              id="firm-pan"
              value={firm.pan ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({
                  ...prev,
                  pan: event.target.value.toUpperCase(),
                }))
              }
              maxLength={10}
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <FieldLabel htmlFor="firm-address" label="Registered address" />
            <Textarea
              id="firm-address"
              value={firm.address ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, address: event.target.value }))
              }
              rows={2}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-email" label="Contact email" />
            <Input
              id="firm-email"
              type="email"
              value={firm.contactEmail ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, contactEmail: event.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-phone" label="Contact phone" />
            <Input
              id="firm-phone"
              value={firm.contactPhone ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, contactPhone: event.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-bank-name" label="Bank name" />
            <Input
              id="firm-bank-name"
              value={firm.bankName ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, bankName: event.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-bank-account" label="Account number" />
            <Input
              id="firm-bank-account"
              value={firm.bankAccountNumber ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({
                  ...prev,
                  bankAccountNumber: event.target.value,
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-bank-ifsc" label="IFSC" />
            <Input
              id="firm-bank-ifsc"
              value={firm.bankIfsc ?? ""}
              onChange={(event) =>
                setFirm((prev) => ({
                  ...prev,
                  bankIfsc: event.target.value.toUpperCase(),
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-invoice-prefix" label="Invoice prefix" />
            <Input
              id="firm-invoice-prefix"
              value={firm.defaultInvoicePrefix}
              onChange={(event) =>
                setFirm((prev) => ({
                  ...prev,
                  defaultInvoicePrefix: event.target.value.toUpperCase(),
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-currency" label="Currency" />
            <Select
              id="firm-currency"
              value={firm.currency}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, currency: event.target.value }))
              }
            >
              {currencyOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="firm-date-format" label="Date format" />
            <Select
              id="firm-date-format"
              value={firm.dateFormat}
              onChange={(event) =>
                setFirm((prev) => ({ ...prev, dateFormat: event.target.value }))
              }
            >
              {dateFormats.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            {profileSaved && (
              <p className="text-sm text-[var(--accent-600)]">
                Profile saved successfully.
              </p>
            )}
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>

      <Card
        title="Security & Access"
        subtitle="Manage authentication, password policies, and two-factor controls."
      >
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSecuritySubmit}>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="security-password" label="New password" />
            <Input
              id="security-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Leave empty to keep current password"
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel
              htmlFor="security-confirm-password"
              label="Confirm password"
            />
            <Input
              id="security-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
          <div className="flex items-center gap-3 md:col-span-2">
            <input
              id="security-2fa"
              type="checkbox"
              checked={auth.twoFactorEnabled}
              onChange={(event) =>
                setAuth((prev) => ({
                  ...prev,
                  twoFactorEnabled: event.target.checked,
                }))
              }
              className="h-5 w-5 rounded border-[var(--border-subtle)]"
            />
            <label htmlFor="security-2fa" className="text-sm text-slate-600">
              Enable two-factor authentication
            </label>
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="security-method" label="Two-factor method" />
            <Select
              id="security-method"
              value={auth.twoFactorMethod}
              onChange={(event) =>
                setAuth((prev) => ({
                  ...prev,
                  twoFactorMethod: event.target.value as typeof prev.twoFactorMethod,
                }))
              }
            >
              <option value="authenticator">Authenticator App</option>
              <option value="sms">SMS</option>
              <option value="email">Email OTP</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <ErrorText message={passwordError} />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            {securitySaved && (
              <p className="text-sm text-[var(--accent-600)]">
                Security preferences updated.
              </p>
            )}
            <Button type="submit">Update Security</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
