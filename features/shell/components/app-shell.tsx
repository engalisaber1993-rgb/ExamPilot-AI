"use client";

import { useSidebarState } from "@/hooks/use-sidebar-state";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

/** Main learner app chrome: sidebar, header, and content area. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { collapsed, mobileOpen, toggleCollapse, openMobile, closeMobile } =
    useSidebarState();

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      </div>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onMobileClose={closeMobile}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${collapsed ? "lg:ml-[72px]" : "lg:ml-64"}`}
      >
        <Header onMenuClick={openMobile} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
