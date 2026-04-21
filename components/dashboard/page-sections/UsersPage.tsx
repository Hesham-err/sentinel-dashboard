"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, ShieldCheck, Users } from "lucide-react";
import type {
  DashboardUser,
  ToastTone,
  UserRole,
  UserStatus,
} from "@/lib/dashboard/types";
import { matchesQuery } from "@/lib/dashboard/utils";
import {
  EmptyState,
  Panel,
  SelectField,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/shared";

type UsersPageProps = {
  role: UserRole;
  users: DashboardUser[];
  globalQuery: string;
  onCreateUser: (user: Omit<DashboardUser, "id">) => void;
  onUpdateUser: (id: string, user: Omit<DashboardUser, "id">) => void;
  onDeleteUser: (id: string) => void;
  onToggleUserStatus: (id: string) => void;
  onToast: (tone: ToastTone, text: string) => void;
};

export function UsersPage({
  role,
  users,
  globalQuery,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onToggleUserStatus,
  onToast,
}: UsersPageProps) {
  const query = useDeferredValue(globalQuery);
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const emptyForm = {
    name: "",
    nationalId: "",
    username: "",
    role: "Traffic Authority" as UserRole,
    status: "Active" as UserStatus,
  };
  const [form, setForm] = useState(emptyForm);

  const filteredUsers = useMemo(
    () =>
      users
        .filter((user) => matchesQuery([user.name, user.username, user.nationalId, user.role, user.status], query))
        .filter((user) => (roleFilter === "all" ? true : user.role === roleFilter))
        .filter((user) => (statusFilter === "all" ? true : user.status === statusFilter)),
    [query, roleFilter, statusFilter, users]
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingUserId(null);
    setShowForm(false);
  };

  const handleEdit = (user: DashboardUser) => {
    setEditingUserId(user.id);
    setForm({
      name: user.name,
      nationalId: user.nationalId,
      username: user.username,
      role: user.role,
      status: user.status,
    });
    setShowForm(true);
  };

  const handleSubmit = () => {
    const trimmed = {
      name: form.name.trim(),
      nationalId: form.nationalId.trim(),
      username: form.username.trim(),
      role: form.role,
      status: form.status,
    };

    if (!trimmed.name || !trimmed.nationalId || !trimmed.username) {
      onToast("error", "Fill in full name, username, and national ID before saving.");
      return;
    }

    const duplicateUser = users.find(
      (user) =>
        user.id !== editingUserId &&
        (user.username.toLowerCase() === trimmed.username.toLowerCase() || user.nationalId === trimmed.nationalId)
    );

    if (duplicateUser) {
      onToast("error", "Username or national ID already exists.");
      return;
    }

    if (editingUserId) {
      onUpdateUser(editingUserId, trimmed);
      onToast("success", "User account updated.");
    } else {
      onCreateUser(trimmed);
      onToast("success", "New user account created.");
    }

    resetForm();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Accounts" value={`${filteredUsers.length}`} helper="Visible under current filter" icon={<Users size={20} />} />
        <StatCard title="Admins" value={`${filteredUsers.filter((item) => item.role === "Admin").length}`} helper="System management roles" icon={<ShieldCheck size={20} />} />
        <StatCard title="Traffic Officers" value={`${filteredUsers.filter((item) => item.role === "Traffic Authority").length}`} helper="Command-capable accounts" icon={<BadgeCheck size={20} />} />
        <StatCard title="Suspended" value={`${filteredUsers.filter((item) => item.status === "Suspended").length}`} helper="Inactive credentials" icon={<AlertTriangle size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="System User Directory" subtitle="Admin control center for access, status, and account management">
          <div className="grid gap-3 lg:grid-cols-[1fr_0.8fr_0.8fr]">
            <SelectField
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "all", label: "All roles" },
                { value: "Admin", label: "Admin" },
                { value: "Traffic Authority", label: "Traffic Authority" },
                { value: "EMS", label: "EMS" },
                { value: "Insurance", label: "Insurance" },
              ]}
            />
            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "Active", label: "Active" },
                { value: "Suspended", label: "Suspended" },
              ]}
            />
            {role === "Admin" ? (
              <button
                type="button"
                onClick={() => {
                  setShowForm(true);
                  setEditingUserId(null);
                  setForm(emptyForm);
                }}
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950"
              >
                Add User
              </button>
            ) : null}
          </div>

          <div className="mt-5 space-y-3">
            {filteredUsers.length ? (
              filteredUsers.map((user) => (
                <div key={user.id} className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-extrabold text-white">{user.name}</p>
                      <p className="mt-2 text-sm text-white/50">
                        {user.username} - {user.nationalId}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                        {user.role}
                      </span>
                      <StatusBadge value={user.status} />
                    </div>
                  </div>

                  {role === "Admin" ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(user)}
                        className="rounded-2xl border border-cyan-400/15 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-cyan-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onToggleUserStatus(user.id);
                          onToast("success", `${user.name} status updated.`);
                        }}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white/75"
                      >
                        {user.status === "Active" ? "Suspend" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteUser(user.id);
                          onToast("success", `${user.name} account deleted.`);
                        }}
                        className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-200"
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <EmptyState title="No users match this view" body="Try clearing a role or status filter, or broaden the search query." />
            )}
          </div>
        </Panel>

        <Panel title={editingUserId ? "Edit User" : "Create User"} subtitle="Admins can create new accounts, update roles, and control account status">
          {role !== "Admin" ? (
            <EmptyState title="Admin access required" body="Only admin accounts can create, update, suspend, or delete users." />
          ) : showForm ? (
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Full Name</label>
                <input
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 text-white outline-none placeholder:text-white/25"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Username</label>
                <input
                  value={form.username}
                  onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                  className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 text-white outline-none placeholder:text-white/25"
                  placeholder="Enter username"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">National ID</label>
                <input
                  value={form.nationalId}
                  onChange={(event) => setForm((current) => ({ ...current, nationalId: event.target.value }))}
                  className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 text-white outline-none placeholder:text-white/25"
                  placeholder="Enter national ID"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Role</label>
                  <SelectField
                    value={form.role}
                    onChange={(value) => setForm((current) => ({ ...current, role: value as UserRole }))}
                    options={[
                      { value: "Admin", label: "Admin" },
                      { value: "Traffic Authority", label: "Traffic Authority" },
                      { value: "EMS", label: "EMS" },
                      { value: "Insurance", label: "Insurance" },
                    ]}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Status</label>
                  <SelectField
                    value={form.status}
                    onChange={(value) => setForm((current) => ({ ...current, status: value as UserStatus }))}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Suspended", label: "Suspended" },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950"
                >
                  {editingUserId ? "Save Changes" : "Create User"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-white/80"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-6 text-center">
              <ShieldCheck className="mx-auto mb-3 text-cyan-300" size={28} />
              <p className="font-bold text-white">Admin controls are enabled</p>
              <p className="mt-2 text-sm text-white/45">
                Use <span className="font-semibold text-white/70">Add User</span> to create an account or select an existing user to edit, suspend, or delete.
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
