"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Factory,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import clsx from "clsx";

const navigation = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/journal",
    label: "Journal",
    icon: BookOpen,
  },
  {
    href: "/parties",
    label: "Party Management",
    icon: Users,
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Factory,
  },
  {
    href: "/invoicing",
    label: "Invoicing",
    icon: FileText,
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
];

export const Sidebar = () => {
  const pathname = usePathname();
  return (
    <aside className="hidden w-72 shrink-0 border-r border-[var(--border-subtle)] bg-white/80 backdrop-blur lg:flex lg:flex-col">
      <div className="flex items-center gap-3 px-6 py-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-500)] text-white shadow-lg shadow-[var(--primary-500)]/20">
          <span className="text-xl font-bold tracking-tighter">YQ</span>
        </div>
        <div>
          <p className="text-sm uppercase tracking-widest text-[var(--primary-600)]">
            YOUREKA
          </p>
          <p className="font-heading text-lg font-semibold text-[var(--foreground)]">
            by QUAZENTA
          </p>
        </div>
      </div>
      <nav aria-label="Primary navigation" className="flex-1 px-4">
        <ul className="flex flex-col gap-1">
          {navigation.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.href === "/"
                ? pathname === link.href
                : pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={clsx(
                    "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-500)]",
                    isActive
                      ? "bg-[var(--primary-100)] text-[var(--primary-600)] shadow-inner shadow-[var(--primary-500)]/10"
                      : "text-slate-500 hover:bg-slate-100 hover:text-[var(--primary-600)]",
                  )}
                >
                  <Icon
                    className={clsx(
                      "h-5 w-5",
                      isActive
                        ? "text-[var(--primary-600)]"
                        : "text-slate-400 group-hover:text-[var(--primary-500)]",
                    )}
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-[var(--border-subtle)] p-6 text-xs text-slate-500">
        <p className="font-semibold text-slate-600">Need assistance?</p>
        <p className="mt-2">
          Access guided workflows, contextual help, and compliance updates from
          the QUAZENTA knowledge base.
        </p>
      </div>
    </aside>
  );
};
