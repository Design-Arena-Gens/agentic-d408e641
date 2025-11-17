"use client";

import { Button } from "@/components/ui/Button";
import {
  FieldLabel,
  Input,
  Textarea,
  Select,
  ErrorText,
} from "@/components/ui/Form";
import { useAppData } from "@/context/AppDataContext";
import { PartyType } from "@/lib/types";
import { useMemo, useState } from "react";

interface PartyFormProps {
  type: PartyType;
}

const creditTermsOptions = [
  "Due on receipt",
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
];

export const PartyForm = ({ type }: PartyFormProps) => {
  const { addParty } = useAppData();
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gstin, setGstin] = useState("");
  const [creditTerms, setCreditTerms] = useState(creditTermsOptions[3]);
  const [error, setError] = useState<string>();

  const title = useMemo(
    () => (type === "customer" ? "Customer" : "Vendor"),
    [type],
  );

  const reset = () => {
    setName("");
    setContactPerson("");
    setEmail("");
    setPhone("");
    setAddress("");
    setGstin("");
    setCreditTerms(creditTermsOptions[3]);
    setError(undefined);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) {
      setError("GSTIN must be 15 characters alphanumeric.");
      return;
    }
    addParty({
      type,
      name,
      contactPerson,
      email,
      phone,
      address,
      gstin,
      creditTerms,
    });
    reset();
  };

  return (
    <form
      className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-white/80 p-4"
      onSubmit={handleSubmit}
      noValidate
    >
      <h3 className="font-heading text-lg font-semibold text-[var(--foreground)]">
        {title} profile
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={`${type}-name`} label={`${title} name`} />
          <Input
            id={`${type}-name`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={`Enter ${title.toLowerCase()} name`}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel
            htmlFor={`${type}-contact`}
            label="Primary contact person"
          />
          <Input
            id={`${type}-contact`}
            value={contactPerson}
            onChange={(event) => setContactPerson(event.target.value)}
            placeholder="Contact person"
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={`${type}-email`} label="Email" />
          <Input
            id={`${type}-email`}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={`${type}-phone`} label="Phone" />
          <Input
            id={`${type}-phone`}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 43210"
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <FieldLabel htmlFor={`${type}-address`} label="Billing address" />
          <Textarea
            id={`${type}-address`}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Complete billing address including state for GST compliance"
            rows={2}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={`${type}-gstin`} label="GSTIN" />
          <Input
            id={`${type}-gstin`}
            value={gstin}
            onChange={(event) => setGstin(event.target.value.toUpperCase())}
            placeholder="15-character GSTIN"
            maxLength={15}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={`${type}-terms`} label="Credit terms" />
          <Select
            id={`${type}-terms`}
            value={creditTerms}
            onChange={(event) => setCreditTerms(event.target.value)}
          >
            {creditTermsOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <ErrorText message={error} />
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          All profiles include support for GST, credit cycles, and contact
          coordination.
        </p>
        <Button type="submit" className="whitespace-nowrap">
          Save {title}
        </Button>
      </div>
    </form>
  );
};
