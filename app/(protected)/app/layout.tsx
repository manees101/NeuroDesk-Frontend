"use client";

import { Sidebar } from "@/components/sidebar/Sidebar";
import { useState } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid h-screen grid-cols-1 md:grid-cols-[280px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden md:block border-r bg-background">
        <Sidebar />
      </aside>

      {/* Content */}
      <main className="relative bg-background flex flex-col overflow-y-auto">
        {/* Mobile top bar */}
        <div className="md:hidden sticky top-0 z-20 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="h-12 px-3 flex items-center justify-between">
            <button
              aria-label="Open menu"
              className="inline-flex items-center justify-center h-8 w-8 rounded-md border hover:bg-muted"
              onClick={() => setOpen(true)}
            >
              <span className="block h-3 w-3 border-t-2 border-b-2 border-current" />
            </button>
            <span className="text-sm opacity-70">NeuroDesk</span>
            <span className="w-8" />
          </div>
        </div>

        {/* Mobile drawer */}
        {open && (
          <div className="md:hidden fixed inset-0 z-30">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-[80%] max-w-[300px] bg-background border-r">
              <Sidebar />
            </div>
          </div>
        )}

        <div className="h-full">{children}</div>
      </main>
    </div>
  );
}
