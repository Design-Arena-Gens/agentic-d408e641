"use client";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ReactNode } from "react";
import clsx from "clsx";

export const AppShell = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        <main
          className={clsx(
            "flex-1",
            "p-6",
            "xl:p-10",
            "bg-[var(--background)]",
            "text-[var(--foreground)]",
          )}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
