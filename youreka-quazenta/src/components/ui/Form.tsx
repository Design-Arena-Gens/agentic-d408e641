"use client";

import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import clsx from "clsx";

export const Input = ({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className={clsx(
      "w-full rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-slate-400 focus:border-[var(--primary-400)] focus:ring-2 focus:ring-[var(--primary-100)] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
  />
);

export const Select = ({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className={clsx(
      "w-full rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--primary-400)] focus:ring-2 focus:ring-[var(--primary-100)] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
  >
    {children}
  </select>
);

export const Textarea = ({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    {...props}
    className={clsx(
      "w-full min-h-[120px] rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--primary-400)] focus:ring-2 focus:ring-[var(--primary-100)] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
  />
);

export const FieldLabel = ({
  htmlFor,
  label,
  hint,
}: {
  htmlFor: string;
  label: string;
  hint?: string;
}) => (
  <label
    htmlFor={htmlFor}
    className="flex flex-col gap-1 text-sm font-semibold text-slate-600"
  >
    <span>{label}</span>
    {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
  </label>
);

export const ErrorText = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="text-sm font-medium text-[var(--danger-500)]">
      {message}
    </p>
  ) : null;
