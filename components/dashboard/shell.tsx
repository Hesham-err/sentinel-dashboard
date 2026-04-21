"use client";

import React from "react";
import {
  BarChart3,
  Bell,
  FileBadge,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Siren,
  Users,
  X,
} from "lucide-react";
import type { NavItem, PageKey, UserRole } from "@/lib/dashboard/types";
import { searchPlaceholders } from "@/lib/dashboard/data";
import { cn } from "@/lib/dashboard/utils";
import { LogoMark, SearchField } from "@/components/dashboard/shared";

export const navItems: NavItem[] = [
  { key: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { key: "incidents", label: "Incident Command", icon: <Siren size={18} /> },
  { key: "renewals", label: "Renewal Review", icon: <FileBadge size={18} /> },
  { key: "records", label: "Driver Records", icon: <Users size={18} /> },
  { key: "analytics", label: "Field Analytics", icon: <BarChart3 size={18} /> },
  { key: "users", label: "System Users", icon: <ShieldCheck size={18} /> },
];

export function Sidebar({
  active,
  setActive,
  open,
  setOpen,
  items,
  role,
  onLogout,
}: {
  active: PageKey;
  setActive: (value: PageKey) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
  items: NavItem[];
  role: UserRole;
  onLogout: () => void;
}) {
  return (
    <>
      <div
        className={cn("fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden", open ? "block" : "hidden")}
        onClick={() => setOpen(false)}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[290px] border-r border-cyan-400/10 bg-[#060A0F] px-5 py-6 transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/5 ring-1 ring-cyan-400/10">
              <LogoMark />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-300/80">Sentinel</p>
              <p className="text-sm font-black text-white">Traffic Command</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-xl border border-white/10 p-2 text-white/65 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-6 rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Signed In Role</p>
          <p className="mt-2 text-sm font-bold text-white">{role}</p>
          <p className="mt-1 text-sm text-white/45">
            {role === "Traffic Authority"
              ? "Full case review, violations, and renewal decisions enabled."
              : "Role-specific view with filtered command surfaces."}
          </p>
        </div>

        <nav className="mt-6 space-y-2">
          {items.map((item) => {
            const activeItem = item.key === active;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActive(item.key);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-xs font-semibold transition",
                  activeItem
                    ? "bg-cyan-400/12 text-cyan-100"
                    : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <span className={cn("text-cyan-300", activeItem && "text-cyan-200")}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onLogout}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-white/80"
        >
          <LogOut size={16} />
          Log Out
        </button>
      </aside>
    </>
  );
}

export function Topbar({
  title,
  role,
  page,
  query,
  onQueryChange,
  onMenu,
}: {
  title: string;
  role: UserRole;
  page: PageKey;
  query: string;
  onQueryChange: (value: string) => void;
  onMenu: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-cyan-400/10 bg-[#060A0F]/90 px-4 py-4 backdrop-blur-xl md:px-6 xl:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-white/70 lg:hidden"
          >
            <Menu size={18} />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-300/80">{role}</p>
            <h2 className="mt-1 text-lg font-black text-white">{title}</h2>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:w-[540px] lg:flex-row lg:items-center">
          <SearchField value={query} onChange={onQueryChange} placeholder={searchPlaceholders[page]} />
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-semibold text-white/70"
          >
            <Bell size={16} />
            Alerts
          </button>
        </div>
      </div>
    </header>
  );
}
