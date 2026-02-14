"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Menu, X } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative w-64 border-r border-border bg-card flex flex-col shrink-0 h-screen md:h-auto z-40 md:z-auto transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <Sidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto min-h-0 w-full">
        {/* Mobile Header with Menu */}
        <div className="md:hidden sticky top-0 z-20 bg-background border-b border-border px-4 py-3 flex items-center justify-between">
          <h1 className="text-sm font-semibold text-foreground">Dashboard</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
        <div className="px-4 md:px-6 lg:px-10 lg:px-16 py-6 md:py-10">
          <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
