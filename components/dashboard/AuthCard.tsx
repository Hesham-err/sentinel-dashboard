"use client";

import React, { useState } from "react";
import { Shield, ShieldCheck } from "lucide-react";
import type { UserRole } from "@/lib/dashboard/types";
import { cn } from "@/lib/dashboard/utils";
import { LogoMark } from "@/components/dashboard/shared";

export function AuthCard({
  onLogin,
  onRoleChange,
}: {
  onLogin: () => void;
  onRoleChange: (role: UserRole) => void;
}) {
  const [role, setRole] = useState<UserRole>("Traffic Authority");
  const [method, setMethod] = useState<"Username" | "National ID">("Username");

  return (
    <div className="w-full max-w-md rounded-[32px] border border-cyan-400/12 bg-[linear-gradient(180deg,rgba(8,14,21,0.98),rgba(6,11,17,0.96))] p-4 shadow-[0_30px_90px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:p-6">
      <div className="absolute inset-0 rounded-[32px] bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.08),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.05),transparent_24%)]" />
      <div className="relative flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/5 ring-1 ring-cyan-400/10">
          <LogoMark />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.42em] text-white/35">Sentinel AI</p>
          <h1 className="mt-1 text-[2rem] font-black leading-none text-white">Authority Access</h1>
        </div>
      </div>

      <div className="relative mt-8 space-y-6">
        <div>
          <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.34em] text-white/35">Login As</label>
          <div className="grid grid-cols-2 gap-3">
            {(["Admin", "Traffic Authority", "EMS", "Insurance"] as UserRole[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setRole(item);
                  onRoleChange(item);
                }}
                className={cn(
                  "rounded-[18px] border px-3 py-4 text-sm font-medium transition",
                  role === item
                    ? "border-cyan-400/40 bg-[rgba(9,58,71,0.92)] text-cyan-100 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.1)]"
                    : "border-cyan-400/12 bg-[#121D28] text-white/65 hover:text-white"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.34em] text-white/35">Sign In Method</label>
          <div className="grid grid-cols-2 gap-3">
            {(["Username", "National ID"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMethod(item)}
                className={cn(
                  "rounded-[18px] border px-3 py-4 text-sm font-medium transition",
                  method === item
                    ? "border-cyan-400/40 bg-[rgba(9,58,71,0.92)] text-cyan-100 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.1)]"
                    : "border-cyan-400/12 bg-[#121D28] text-white/65 hover:text-white"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.34em] text-white/35">
              {method === "Username" ? "Username" : "National ID"}
            </label>
            <input
              className="h-[52px] w-full rounded-[18px] border border-cyan-400/12 bg-[#121D28] px-4 text-white outline-none placeholder:text-white/25"
              placeholder={method === "Username" ? "Enter username" : "Enter national ID"}
            />
          </div>

          <div>
            <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.34em] text-white/35">Password</label>
            <input
              type="password"
              className="h-[52px] w-full rounded-[18px] border border-cyan-400/12 bg-[#121D28] px-4 text-white outline-none placeholder:text-white/25"
              placeholder="Enter password"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onLogin}
          className="mt-2 flex h-[52px] w-full items-center justify-center rounded-[18px] bg-gradient-to-r from-cyan-400 via-[#2ad6d3] to-teal-400 px-4 text-sm font-medium text-slate-950"
        >
          <Shield size={16} className="mr-2" />
          Access Dashboard
        </button>

        <div className="flex items-center justify-between rounded-[18px] border border-emerald-400/20 bg-[rgba(7,38,33,0.55)] px-4 py-3">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck size={14} />
            <span className="text-[12px] font-bold uppercase tracking-[0.28em]">Secure Authority Login</span>
          </div>
          <span className="text-xs text-white/35">UI only</span>
        </div>
      </div>
    </div>
  );
}
