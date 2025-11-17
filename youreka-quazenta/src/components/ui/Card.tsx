"use client";

import { ReactNode } from "react";
import clsx from "clsx";

interface CardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export const Card = ({
  title,
  subtitle,
  action,
  children,
  className,
}: CardProps) => (
  <section
    className={clsx(
      "rounded-3xl border border-[var(--border-subtle)] bg-[var(--background-card)] p-6 shadow-sm shadow-[var(--shadow-card)]/50",
      className,
    )}
  >
    {(title || subtitle || action) && (
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="font-heading text-lg font-semibold text-[var(--foreground)]">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </header>
    )}
    <div>{children}</div>
  </section>
);
