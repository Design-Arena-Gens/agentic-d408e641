"use client";

import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const Button = ({
  className,
  variant = "primary",
  ...props
}: ButtonProps) => {
  const variants: Record<Variant, string> = {
    primary:
      "bg-[var(--primary-500)] text-white shadow-lg shadow-[var(--primary-500)]/20 hover:bg-[var(--primary-600)] focus-visible:outline-[var(--primary-600)]",
    secondary:
      "border border-[var(--border-subtle)] bg-white text-[var(--primary-600)] hover:border-[var(--primary-500)] hover:text-[var(--primary-600)] focus-visible:outline-[var(--primary-500)]",
    ghost:
      "bg-transparent text-[var(--primary-600)] hover:bg-[var(--primary-100)] focus-visible:outline-[var(--primary-500)]",
    danger:
      "bg-[var(--danger-500)] text-white shadow-lg shadow-[var(--danger-500)]/30 hover:brightness-90 focus-visible:outline-[var(--danger-500)]",
  };

  return (
    <button
      {...props}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
    />
  );
};
