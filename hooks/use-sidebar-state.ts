"use client";

import * as React from "react";

/**
 * Sidebar layout state shared between AppShell and future mobile drawer patterns.
 */
export function useSidebarState() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const toggleCollapse = React.useCallback(() => {
    setCollapsed((current) => !current);
  }, []);

  const openMobile = React.useCallback(() => {
    setMobileOpen(true);
  }, []);

  const closeMobile = React.useCallback(() => {
    setMobileOpen(false);
  }, []);

  return {
    collapsed,
    mobileOpen,
    toggleCollapse,
    openMobile,
    closeMobile,
  };
}
