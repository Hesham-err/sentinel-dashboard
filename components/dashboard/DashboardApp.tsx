"use client";

import React, { startTransition, useMemo, useState } from "react";
import type {
  DashboardUser,
  IncidentStatus,
  PageKey,
  RenewalStatus,
  ToastItem,
  ToastTone,
  UserRole,
  ViolationRecord,
} from "@/lib/dashboard/types";
import { dashboardUsers, initialIncidents, initialRenewals } from "@/lib/dashboard/data";
import { ToastStack } from "@/components/dashboard/shared";
import { AuthCard } from "@/components/dashboard/AuthCard";
import { Sidebar, Topbar, navItems } from "@/components/dashboard/shell";
import {
  AnalyticsPage,
  IncidentReportsPage,
  OverviewPage,
  RecordsPage,
  RenewalsPage,
  UsersPage,
} from "@/components/dashboard/pages";

export function DashboardApp() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeRole, setActiveRole] = useState<UserRole>("Traffic Authority");
  const [page, setPage] = useState<PageKey>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pageQuery, setPageQuery] = useState("");
  const [incidents, setIncidents] = useState(initialIncidents);
  const [renewals, setRenewals] = useState(initialRenewals);
  const [users, setUsers] = useState(dashboardUsers);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = (tone: ToastTone, text: string) => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, tone, text }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3500);
  };

  const dismissToast = (id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const allowedNavItems = useMemo(() => {
    if (activeRole === "Admin") return navItems;
    if (activeRole === "Traffic Authority") return navItems.filter((item) => item.key !== "users");
    if (activeRole === "EMS") return navItems.filter((item) => ["overview", "incidents", "analytics"].includes(item.key));
    return navItems.filter((item) => ["overview", "incidents", "analytics"].includes(item.key));
  }, [activeRole]);

  const activePage = allowedNavItems.some((item) => item.key === page) ? page : allowedNavItems[0].key;
  const title = allowedNavItems.find((item) => item.key === activePage)?.label ?? "Overview";

  const updateIncidentStatus = (id: string, status: IncidentStatus) => {
    startTransition(() => {
      setIncidents((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    });
  };

  const updateIncidentNotes = (id: string, notes: string) => {
    setIncidents((current) => current.map((item) => (item.id === id ? { ...item, officerNotes: notes } : item)));
  };

  const addViolation = (incidentId: string, violation: Omit<ViolationRecord, "id" | "confirmedAt">) => {
    startTransition(() => {
      setIncidents((current) =>
        current.map((item) =>
          item.id === incidentId
            ? {
                ...item,
                violations: [
                  {
                    id: `VIO-${item.id}-${item.violations.length + 1}`,
                    confirmedAt: "22 Apr 2026, 09:25 PM",
                    ...violation,
                  },
                  ...item.violations,
                ],
              }
            : item
        )
      );
    });
  };

  const updateRenewalStatus = (id: string, status: RenewalStatus) => {
    startTransition(() => {
      setRenewals((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    });
  };

  const updateRenewalNotes = (id: string, notes: string) => {
    setRenewals((current) => current.map((item) => (item.id === id ? { ...item, officerNotes: notes } : item)));
  };

  const createUser = (user: Omit<DashboardUser, "id">) => {
    startTransition(() => {
      setUsers((current) => [...current, { id: `USR-${String(current.length + 1).padStart(3, "0")}`, ...user }]);
    });
  };

  const updateUser = (id: string, user: Omit<DashboardUser, "id">) => {
    startTransition(() => {
      setUsers((current) => current.map((item) => (item.id === id ? { ...item, ...user } : item)));
    });
  };

  const deleteUser = (id: string) => {
    startTransition(() => {
      setUsers((current) => current.filter((item) => item.id !== id));
    });
  };

  const toggleUserStatus = (id: string) => {
    startTransition(() => {
      setUsers((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status: item.status === "Active" ? "Suspended" : "Active" }
            : item
        )
      );
    });
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#060A0F] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.08),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(20,184,166,0.08),transparent_28%)]" />
        <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
          <AuthCard onLogin={() => setLoggedIn(true)} onRoleChange={setActiveRole} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060A0F] text-white">
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <div className="flex min-h-screen">
        <Sidebar
          active={activePage}
          setActive={(nextPage) => {
            setPage(nextPage);
            setPageQuery("");
          }}
          open={mobileOpen}
          setOpen={setMobileOpen}
          items={allowedNavItems}
          role={activeRole}
          onLogout={() => setLoggedIn(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            title={title}
            role={activeRole}
            page={activePage}
            query={pageQuery}
            onQueryChange={setPageQuery}
            onMenu={() => setMobileOpen(true)}
          />

          <main className="flex-1 space-y-6 px-4 py-6 md:px-6 xl:px-8">
            {activePage === "overview" ? <OverviewPage role={activeRole} incidents={incidents} renewals={renewals} /> : null}
            {activePage === "incidents" ? (
              <IncidentReportsPage
                role={activeRole}
                incidents={incidents}
                globalQuery={pageQuery}
                onQueryChange={setPageQuery}
                onUpdateIncidentStatus={updateIncidentStatus}
                onUpdateIncidentNotes={updateIncidentNotes}
                onAddViolation={addViolation}
                onToast={notify}
              />
            ) : null}
            {activePage === "renewals" ? (
              <RenewalsPage
                renewals={renewals}
                globalQuery={pageQuery}
                onQueryChange={setPageQuery}
                onUpdateRenewalStatus={updateRenewalStatus}
                onUpdateRenewalNotes={updateRenewalNotes}
                onToast={notify}
              />
            ) : null}
            {activePage === "records" ? <RecordsPage role={activeRole} globalQuery={pageQuery} /> : null}
            {activePage === "analytics" ? <AnalyticsPage globalQuery={pageQuery} /> : null}
            {activePage === "users" ? (
              <UsersPage
                role={activeRole}
                users={users}
                globalQuery={pageQuery}
                onCreateUser={createUser}
                onUpdateUser={updateUser}
                onDeleteUser={deleteUser}
                onToggleUserStatus={toggleUserStatus}
                onToast={notify}
              />
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
