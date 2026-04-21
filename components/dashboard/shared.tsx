"use client";

import Image from "next/image";
import React, { useRef, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, Search, X } from "lucide-react";
import type {
  IncidentStatus,
  RenewalStatus,
  SelectOption,
  Severity,
  ToastItem,
  UserStatus,
} from "@/lib/dashboard/types";
import { cn, getSeverityTone, getStatusTone } from "@/lib/dashboard/utils";

export function LogoMark() {
  return (
    <Image src="/logo.svg" alt="Sentinel logo" width={34} height={34} className="h-[34px] w-[34px] object-contain" />
  );
}

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-extrabold text-white">{title}</h3>
      {subtitle ? <p className="mt-1 text-sm text-white/45">{subtitle}</p> : null}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5", className)}>
      <SectionHeader title={title} subtitle={subtitle} />
      {children}
    </div>
  );
}

export function StatCard({
  title,
  value,
  helper,
  icon,
}: {
  title: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/35">{title}</p>
          <p className="mt-3 text-[1.35rem] font-black text-white">{value}</p>
          <p className="mt-2 text-sm text-white/45">{helper}</p>
        </div>
        <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300">{icon}</div>
      </div>
    </div>
  );
}

export function MetricChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/30">{label}</p>
      <p className="mt-2 text-sm text-white/75">{value}</p>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 py-3 text-white/45">
      <Search size={16} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
        placeholder={placeholder}
      />
    </div>
  );
}

export function DropdownField({
  value,
  onChange,
  options,
  icon,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  icon: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value) ?? options[0];
  const containerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full items-center gap-2 rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 py-3 text-sm transition",
          open ? "border-cyan-400/25 bg-cyan-400/[0.06] text-cyan-100" : "text-white/70"
        )}
      >
        <span className="text-cyan-300">{icon}</span>
        <span className="min-w-0 flex-1 truncate text-left">{selected.label}</span>
        <ChevronDown size={16} className={cn("text-white/45 transition", open && "rotate-180 text-cyan-300")} />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#09111A] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.42)] backdrop-blur-xl">
          {options.map((option) => {
            const active = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm transition",
                  active ? "bg-cyan-400/12 text-cyan-100" : "text-white/72 hover:bg-white/[0.05] hover:text-white"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function SelectField(props: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}) {
  return <DropdownField {...props} icon={<Filter size={15} />} />;
}

export function SortField(props: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}) {
  return <DropdownField {...props} icon={<ArrowDownUp size={15} />} />;
}

export function StatusBadge({ value }: { value: IncidentStatus | RenewalStatus | UserStatus | Severity }) {
  const tone =
    value === "Critical" || value === "High" || value === "Medium" || value === "Low"
      ? getSeverityTone(value as Severity)
      : getStatusTone(value as IncidentStatus | RenewalStatus | UserStatus);

  return (
    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", tone)}>
      {value}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-cyan-400/15 bg-white/[0.02] p-8 text-center">
      <Search className="mx-auto mb-3 text-cyan-300" size={26} />
      <p className="font-bold text-white">{title}</p>
      <p className="mt-2 text-sm text-white/45">{body}</p>
    </div>
  );
}

export function DetailList({ items }: { items: Array<{ label: string; value: string }> }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/30">{item.label}</p>
          <p className="mt-2 text-sm leading-6 text-white/80">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed right-5 top-5 z-[70] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto rounded-2xl border px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl",
            toast.tone === "success"
              ? "border-emerald-400/25 bg-[rgba(12,37,31,0.94)] text-emerald-100"
              : "border-rose-400/25 bg-[rgba(46,18,23,0.94)] text-rose-100"
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "mt-0.5 h-2.5 w-2.5 rounded-full",
                toast.tone === "success" ? "bg-emerald-300" : "bg-rose-300"
              )}
            />
            <p className="flex-1 text-sm leading-6">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-white/45 transition hover:bg-white/5 hover:text-white/80"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MiniLineChart({
  points,
  color,
}: {
  points: number[];
  color: string;
}) {
  const width = 320;
  const height = 140;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coordinates = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((point - min) / Math.max(max - min, 1)) * (height - 18) - 9;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline fill="none" stroke={color} strokeWidth="4" points={coordinates} strokeLinecap="round" strokeLinejoin="round" />
      <polygon fill={`url(#gradient-${color})`} points={`0,${height} ${coordinates} ${width},${height}`} />
      {points.map((point, index) => {
        const x = (index / (points.length - 1)) * width;
        const y = height - ((point - min) / Math.max(max - min, 1)) * (height - 18) - 9;
        return <circle key={`${point}-${index}`} cx={x} cy={y} r="5" fill={color} />;
      })}
    </svg>
  );
}
