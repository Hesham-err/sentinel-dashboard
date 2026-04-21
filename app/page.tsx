"use client";

import React, {
  startTransition,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  BadgeCheck,
  BarChart3,
  Bell,
  CalendarClock,
  ChevronDown,
  Clock3,
  Pencil,
  FileBadge,
  Filter,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Search,
  Shield,
  ShieldCheck,
  Siren,
  Trash2,
  TrendingUp,
  UserCircle2,
  UserPlus,
  X,
  Users,
} from "lucide-react";

type PageKey =
  | "overview"
  | "incidents"
  | "approvals"
  | "records"
  | "analytics"
  | "users";
type UserRole = "Admin" | "Traffic Authority" | "EMS" | "Insurance";
type Severity = "Low" | "Medium" | "High" | "Critical";
type IncidentStatus = "Under Review" | "Resolved" | "Appealed" | "Redirected";
type ApprovalStatus = "Pending" | "Approved" | "Rejected";

type Incident = {
  id: string;
  driver: string;
  nid: string;
  location: string;
  zone: string;
  timeLabel: string;
  sortTime: number;
  severity: Severity;
  status: IncidentStatus;
  fine: number;
  vehicles: number;
  responseMinutes: number;
  summary: string;
};

type Approval = {
  id: string;
  applicant: string;
  nid: string;
  type: "Personal License" | "Vehicle Registration";
  submittedLabel: string;
  sortTime: number;
  status: ApprovalStatus;
  priority: "Standard" | "Urgent";
  vehicle?: string;
};

type DriverRecord = {
  id: string;
  name: string;
  nid: string;
  plate: string;
  city: string;
  riskScore: number;
  violations: number;
  licenseStatus: "Valid" | "Needs Review";
  registrationDueInDays: number;
  lastIncidentId: string;
};

type DashboardUser = {
  id: string;
  name: string;
  nid: string;
  username: string;
  role: UserRole;
  status: "Active" | "Suspended";
};

type Notification = {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
};

type Hotspot = {
  id: string;
  name: string;
  incidents: number;
  criticalShare: number;
  avgResponse: number;
  trend: "Rising" | "Stable" | "Improving";
  x: number;
  y: number;
  intensity: number;
  note: string;
};

type SelectOption = { value: string; label: string };
type ToastTone = "success" | "error";
type ToastItem = { id: number; tone: ToastTone; text: string };

const incidentData: Incident[] = [
  {
    id: "INC-24018",
    driver: "Hesham Ashraf",
    nid: "29804120103451",
    location: "Cairo Ring Road",
    zone: "East Ring",
    timeLabel: "Today 08:42 PM",
    sortTime: 6,
    severity: "Critical",
    status: "Under Review",
    fine: 3500,
    vehicles: 2,
    responseMinutes: 8,
    summary:
      "High-impact collision detected from dashcam footage and telemetry. Immediate officer review is required.",
  },
  {
    id: "INC-24012",
    driver: "Mariam Ahmad",
    nid: "30109081247833",
    location: "Nasr City",
    zone: "Nasr City",
    timeLabel: "Today 05:16 PM",
    sortTime: 5,
    severity: "High",
    status: "Redirected",
    fine: 2000,
    vehicles: 3,
    responseMinutes: 12,
    summary:
      "Multi-vehicle incident with moderate blockage. Case redirected for insurance processing after field review.",
  },
  {
    id: "INC-23997",
    driver: "Omar Hassan",
    nid: "29611240188370",
    location: "6th of October",
    zone: "West Gate",
    timeLabel: "Yesterday 11:29 AM",
    sortTime: 4,
    severity: "Medium",
    status: "Resolved",
    fine: 1200,
    vehicles: 1,
    responseMinutes: 18,
    summary:
      "Minor side collision validated against footage. Fine issued and case closed after review.",
  },
  {
    id: "INC-23981",
    driver: "Nada Samy",
    nid: "30201050111924",
    location: "Alex Desert Road",
    zone: "North Corridor",
    timeLabel: "Yesterday 07:55 AM",
    sortTime: 3,
    severity: "Low",
    status: "Appealed",
    fine: 650,
    vehicles: 1,
    responseMinutes: 22,
    summary:
      "Single-car incident with low injury risk. Driver submitted an appeal after review.",
  },
  {
    id: "INC-23976",
    driver: "Salma Hossam",
    nid: "30004172354029",
    location: "Heliopolis",
    zone: "Heliopolis",
    timeLabel: "Yesterday 06:40 AM",
    sortTime: 2,
    severity: "High",
    status: "Under Review",
    fine: 2500,
    vehicles: 2,
    responseMinutes: 10,
    summary:
      "Intersection collision flagged by AI lane-change model. Waiting for final evidence confirmation.",
  },
  {
    id: "INC-23963",
    driver: "Karim Nabil",
    nid: "29706081112341",
    location: "Maadi Corniche",
    zone: "Corniche",
    timeLabel: "2 days ago 09:14 PM",
    sortTime: 1,
    severity: "Medium",
    status: "Resolved",
    fine: 900,
    vehicles: 2,
    responseMinutes: 14,
    summary:
      "Rear-end collision with quick EMS response and full closure within the hour.",
  },
];

const approvalData: Approval[] = [
  {
    id: "REQ-1021",
    applicant: "Youssef Mohamed",
    nid: "29907031055642",
    type: "Personal License",
    submittedLabel: "Today 02:10 PM",
    sortTime: 5,
    status: "Pending",
    priority: "Urgent",
  },
  {
    id: "REQ-1015",
    applicant: "Sara Khaled",
    nid: "30012182251089",
    type: "Vehicle Registration",
    submittedLabel: "Today 11:35 AM",
    sortTime: 4,
    status: "Pending",
    priority: "Standard",
    vehicle: "Toyota Corolla 2021",
  },
  {
    id: "REQ-1008",
    applicant: "Mostafa Ali",
    nid: "29706110237701",
    type: "Personal License",
    submittedLabel: "Yesterday 03:21 PM",
    sortTime: 3,
    status: "Approved",
    priority: "Standard",
  },
  {
    id: "REQ-1002",
    applicant: "Salma Mohammed",
    nid: "30103021177451",
    type: "Vehicle Registration",
    submittedLabel: "Yesterday 10:02 AM",
    sortTime: 2,
    status: "Rejected",
    priority: "Urgent",
    vehicle: "Hyundai Elantra 2019",
  },
  {
    id: "REQ-0996",
    applicant: "Ahmed Farouk",
    nid: "29509231122087",
    type: "Vehicle Registration",
    submittedLabel: "2 days ago 05:48 PM",
    sortTime: 1,
    status: "Approved",
    priority: "Standard",
    vehicle: "Nissan Sunny 2020",
  },
];

const driverRecords: DriverRecord[] = [
  {
    id: "DRV-201",
    name: "Ahmed Tarek",
    nid: "29804120103451",
    plate: "CJR-2814",
    city: "Cairo",
    riskScore: 82,
    violations: 3,
    licenseStatus: "Valid",
    registrationDueInDays: 3,
    lastIncidentId: "INC-24018",
  },
  {
    id: "DRV-188",
    name: "Mona Hossam",
    nid: "29908091145821",
    plate: "NSR-5129",
    city: "Nasr City",
    riskScore: 68,
    violations: 2,
    licenseStatus: "Needs Review",
    registrationDueInDays: 5,
    lastIncidentId: "INC-23976",
  },
  {
    id: "DRV-174",
    name: "Ali Samir",
    nid: "29610221277454",
    plate: "MDI-7732",
    city: "Maadi",
    riskScore: 44,
    violations: 1,
    licenseStatus: "Valid",
    registrationDueInDays: 7,
    lastIncidentId: "INC-23963",
  },
  {
    id: "DRV-166",
    name: "Nour Salah",
    nid: "30002271164218",
    plate: "HLP-3011",
    city: "Heliopolis",
    riskScore: 27,
    violations: 0,
    licenseStatus: "Valid",
    registrationDueInDays: 12,
    lastIncidentId: "INC-23981",
  },
];

const dashboardUsers: DashboardUser[] = [
  {
    id: "USR-001",
    name: "Hesham Ashraf",
    nid: "28604011234567",
    username: "hesham.ashraf",
    role: "Admin",
    status: "Active",
  },
  {
    id: "USR-002",
    name: "Mohammed Hany",
    nid: "29512251233456",
    username: "mohammed.hany",
    role: "Traffic Authority",
    status: "Active",
  },
  {
    id: "USR-003",
    name: "Ahmed Tarek",
    nid: "29907191234098",
    username: "ahmed.tarek",
    role: "EMS",
    status: "Active",
  },
  {
    id: "USR-004",
    name: "Maged Helal",
    nid: "29010111234521",
    username: "maged.helal",
    role: "Insurance",
    status: "Suspended",
  },
];

const notificationData: Notification[] = [
  {
    id: "N1",
    title: "Critical Incident",
    body: "INC-24018 flagged for immediate review.",
    time: "2 min ago",
    read: false,
  },
  {
    id: "N2",
    title: "Approval Pending",
    body: "REQ-1021 awaiting officer decision.",
    time: "14 min ago",
    read: false,
  },
  {
    id: "N3",
    title: "Registration Expiring",
    body: "Ahmed Tarek registration expires in 3 days.",
    time: "1 hr ago",
    read: true,
  },
];

const hotspotData: Hotspot[] = [
  {
    id: "HS-1",
    name: "East Ring",
    incidents: 42,
    criticalShare: 24,
    avgResponse: 8,
    trend: "Rising",
    x: 71,
    y: 34,
    intensity: 0.95,
    note: "Heavy evening congestion and repeated high-speed braking events.",
  },
  {
    id: "HS-2",
    name: "Nasr City",
    incidents: 31,
    criticalShare: 15,
    avgResponse: 11,
    trend: "Stable",
    x: 62,
    y: 42,
    intensity: 0.72,
    note: "Dense intersections with recurrent side-impact collisions.",
  },
  {
    id: "HS-3",
    name: "Corniche",
    incidents: 19,
    criticalShare: 9,
    avgResponse: 13,
    trend: "Improving",
    x: 52,
    y: 58,
    intensity: 0.45,
    note: "Recent patrol changes lowered average incident volume.",
  },
  {
    id: "HS-4",
    name: "West Gate",
    incidents: 23,
    criticalShare: 12,
    avgResponse: 16,
    trend: "Stable",
    x: 29,
    y: 46,
    intensity: 0.58,
    note: "Moderate incident density around entry and exit ramps.",
  },
];

const weeklyTrend = [
  { day: "Mon", incidents: 22, severe: 7, response: 14 },
  { day: "Tue", incidents: 26, severe: 8, response: 13 },
  { day: "Wed", incidents: 30, severe: 10, response: 12 },
  { day: "Thu", incidents: 35, severe: 12, response: 11 },
  { day: "Fri", incidents: 41, severe: 15, response: 10 },
  { day: "Sat", incidents: 32, severe: 11, response: 12 },
  { day: "Sun", incidents: 24, severe: 6, response: 13 },
];

const navItems: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { key: "incidents", label: "Incident Reports", icon: <Siren size={18} /> },
  { key: "approvals", label: "License Approvals", icon: <FileBadge size={18} /> },
  { key: "records", label: "Driver Records", icon: <Users size={18} /> },
  { key: "users", label: "User Management", icon: <ShieldCheck size={18} /> },
  { key: "analytics", label: "Analytics", icon: <BarChart3 size={18} /> },
];

const searchPlaceholders: Record<PageKey, string> = {
  overview: "Search key IDs, drivers, and hotspots...",
  incidents: "Search by incident ID, NID, driver, or location...",
  approvals: "Search by request ID, applicant, or vehicle...",
  records: "Search by driver name, NID, or plate...",
  analytics: "Search hotspot name or zone insight...",
  users: "Search by name, username, or NID...",
};

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatCurrency(value: number) {
  return `EGP ${value.toLocaleString("en-US")}`;
}

function getSeverityTone(severity: Severity) {
  switch (severity) {
    case "Critical":
      return "border-rose-500/30 bg-rose-500/10 text-rose-300";
    case "High":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "Medium":
      return "border-amber-500/30 bg-amber-500/10 text-amber-200";
    default:
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }
}

function getStatusTone(status: IncidentStatus | ApprovalStatus | "Active" | "Suspended") {
  switch (status) {
    case "Resolved":
    case "Approved":
    case "Active":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "Rejected":
    case "Suspended":
      return "border-rose-500/30 bg-rose-500/10 text-rose-300";
    case "Appealed":
      return "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300";
    case "Redirected":
      return "border-sky-500/30 bg-sky-500/10 text-sky-300";
    default:
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
  }
}

function getRiskBand(score: number) {
  if (score >= 75) return "High";
  if (score >= 45) return "Medium";
  return "Low";
}

function getTrendTone(trend: Hotspot["trend"]) {
  switch (trend) {
    case "Rising":
      return "text-rose-300";
    case "Improving":
      return "text-emerald-300";
    default:
      return "text-cyan-300";
  }
}

function matchesQuery(values: Array<string | number | undefined>, query: string) {
  if (!query.trim()) return true;
  const normalized = query.trim().toLowerCase();
  return values.some((value) => String(value ?? "").toLowerCase().includes(normalized));
}

function LogoMark() {
  return (
    <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 shadow-[0_0_40px_rgba(34,211,238,0.12)]">
      <div className="absolute inset-1 rounded-[14px] border border-cyan-300/10" />
      <span className="bg-gradient-to-br from-cyan-300 to-teal-500 bg-clip-text text-2xl font-black text-transparent">
        S
      </span>
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-lg font-extrabold text-white">{title}</h3>
      {subtitle ? <p className="mt-1 text-sm text-white/45">{subtitle}</p> : null}
    </div>
  );
}

function StatCard({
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
          <p className="mt-3 text-3xl font-black text-white">{value}</p>
          <p className="mt-2 text-sm text-white/45">{helper}</p>
        </div>
        <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300">{icon}</div>
      </div>
    </div>
  );
}

function SearchField({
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

function DropdownField({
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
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
        <span className="min-w-0 flex-1 truncate text-left">{selectedOption?.label}</span>
        <ChevronDown size={16} className={cn("text-white/45 transition", open && "rotate-180 text-cyan-300")} />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#09111A] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.42)] backdrop-blur-xl">
          {options.map((option) => {
            const selected = option.value === value;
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
                  selected
                    ? "bg-cyan-400/12 text-cyan-100"
                    : "text-white/72 hover:bg-white/[0.05] hover:text-white"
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

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}) {
  return <DropdownField value={value} onChange={onChange} options={options} icon={<Filter size={15} />} />;
}

function SortField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}) {
  return <DropdownField value={value} onChange={onChange} options={options} icon={<ArrowDownUp size={15} />} />;
}

function EmptyState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-cyan-400/15 bg-white/[0.02] p-8 text-center">
      <Search className="mx-auto mb-3 text-cyan-300" size={26} />
      <p className="font-bold text-white">{title}</p>
      <p className="mt-2 text-sm text-white/45">{body}</p>
    </div>
  );
}

function ToastStack({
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

function AuthCard({
  onLogin,
  onRoleChange,
}: {
  onLogin: () => void;
  onRoleChange: (role: UserRole) => void;
}) {
  const [role, setRole] = useState<UserRole>("Traffic Authority");
  const [method, setMethod] = useState<"username" | "nid">("username");

  return (
    <div className="w-full max-w-md rounded-[28px] border border-cyan-400/10 bg-[rgba(10,18,30,0.86)] p-6 shadow-[0_0_80px_rgba(0,180,200,0.08)] backdrop-blur-xl">
      <div className="mb-8 flex items-center gap-4">
        <LogoMark />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/35">Sentinel AI</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Authority Access</h1>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
            Login as
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["Admin", "Traffic Authority", "EMS", "Insurance"] as UserRole[]).map((item) => (
              <button
                key={item}
                onClick={() => {
                  setRole(item);
                  onRoleChange(item);
                }}
                className={cn(
                  "rounded-2xl border px-3 py-3 text-xs font-bold transition",
                  role === item
                    ? "border-cyan-400/30 bg-cyan-400/15 text-cyan-200"
                    : "border-cyan-400/10 bg-white/[0.03] text-white/60 hover:text-white"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
            Sign in method
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: "username", label: "Username" },
              { key: "nid", label: "National ID" },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setMethod(item.key as "username" | "nid")}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-sm font-semibold transition",
                  method === item.key
                    ? "border-cyan-400/30 bg-cyan-400/15 text-cyan-200"
                    : "border-cyan-400/10 bg-white/[0.03] text-white/60"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
            {method === "username" ? "Username" : "National ID"}
          </label>
          <input
            placeholder={method === "username" ? "Enter username" : "Enter national ID"}
            className="h-14 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
            Password
          </label>
          <input
            type="password"
            placeholder="Enter password"
            className="h-14 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
          />
        </div>

        <button
          onClick={onLogin}
          className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-5 py-4 text-sm font-extrabold text-slate-950 transition hover:opacity-95"
        >
          Access Dashboard
        </button>

        <div className="flex items-center justify-between rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck size={16} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">Secure Authority Login</span>
          </div>
          <span className="text-xs text-white/45">Demo UI</span>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  active,
  setActive,
  open,
  setOpen,
  items,
  role,
  onLogout,
}: {
  active: PageKey;
  setActive: (key: PageKey) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
  items: { key: PageKey; label: string; icon: React.ReactNode }[];
  role: UserRole;
  onLogout: () => void;
}) {
  return (
    <>
      <div
        className={cn("fixed inset-0 z-40 bg-black/50 backdrop-blur-sm xl:hidden", open ? "block" : "hidden")}
        onClick={() => setOpen(false)}
      />
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full w-[290px] flex-col border-r border-cyan-400/10 bg-[#09111A]/95 backdrop-blur-xl transition-transform xl:static xl:z-auto xl:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-3 border-b border-cyan-400/10 px-5 py-5">
          <LogoMark />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/35">Sentinel AI</p>
            <h2 className="mt-1 text-lg font-extrabold text-white">Dashboard</h2>
          </div>
        </div>

        <div className="px-4 py-5">
          <div className="rounded-2xl border border-cyan-400/10 bg-white/[0.03] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">Logged in as</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-300">
                <Shield size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {role === "Admin"
                    ? "System Administrator"
                    : role === "Traffic Authority"
                      ? "Traffic Officer"
                      : role === "EMS"
                        ? "EMS Operator"
                        : "Insurance Reviewer"}
                </p>
                <p className="text-xs text-white/50">{role}</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) => {
            const isActive = item.key === active;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActive(item.key);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition",
                  isActive
                    ? "bg-gradient-to-r from-cyan-400/20 to-teal-500/15 text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,0.08)]"
                    : "text-white/65 hover:bg-white/[0.04] hover:text-white"
                )}
              >
                {item.icon}
                <span className="text-sm font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-cyan-400/10 p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-white/60 transition hover:bg-white/[0.04] hover:text-white"
          >
            <LogOut size={18} />
            <span className="text-sm font-semibold">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({
  title,
  onMenu,
  role,
  query,
  onQueryChange,
  page,
}: {
  title: string;
  onMenu: () => void;
  role: UserRole;
  query: string;
  onQueryChange: (value: string) => void;
  page: PageKey;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(notificationData);
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <div className="sticky top-0 z-30 border-b border-cyan-400/10 bg-[#060A0F]/80 px-4 py-4 backdrop-blur md:px-6 xl:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenu}
            className="rounded-xl border border-cyan-400/15 bg-white/[0.03] p-2 text-white/80 xl:hidden"
          >
            <Menu size={18} />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/35">Traffic Operations</p>
            <h1 className="mt-1 text-xl font-extrabold text-white md:text-2xl">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden w-[380px] lg:block">
            <SearchField
              value={query}
              onChange={(value) => {
                startTransition(() => onQueryChange(value));
              }}
              placeholder={searchPlaceholders[page]}
            />
          </div>
          <div className="hidden items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300 lg:flex">
            <BadgeCheck size={14} />
            {role}
          </div>
          <div className="relative">
            <button
              onClick={() => setNotifOpen((value) => !value)}
              className="relative rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-3 text-white/70 transition hover:text-white"
            >
              <Bell size={18} />
              {unread > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white">
                  {unread}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="absolute right-0 top-14 z-50 w-80 rounded-3xl border border-cyan-400/10 bg-[#09111A] shadow-[0_0_60px_rgba(0,0,0,0.6)]">
                <div className="flex items-center justify-between border-b border-cyan-400/10 px-5 py-4">
                  <p className="text-sm font-extrabold text-white">Notifications</p>
                  <button
                    onClick={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))}
                    className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="divide-y divide-cyan-400/10">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      onClick={() =>
                        setNotifications((items) =>
                          items.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry))
                        )
                      }
                      className={cn("w-full px-5 py-4 text-left transition hover:bg-white/[0.03]", !item.read && "bg-cyan-400/[0.04]")}
                    >
                      <p className="text-sm font-bold text-white">{item.title}</p>
                      <p className="mt-1 text-xs text-white/50">{item.body}</p>
                      <p className="mt-1.5 text-[10px] text-white/30">{item.time}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewPage({
  role,
  globalQuery,
  setActive,
}: {
  role: UserRole;
  globalQuery: string;
  setActive: (key: PageKey) => void;
}) {
  const query = useDeferredValue(globalQuery);
  const matchingIncidents = incidentData.filter((item) =>
    matchesQuery([item.id, item.driver, item.location, item.zone], query)
  );
  const matchingRecords = driverRecords.filter((item) =>
    matchesQuery([item.id, item.name, item.nid, item.plate], query)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Active Incidents" value={`${incidentData.length}`} helper="Tracked in the live queue" icon={<Siren size={20} />} />
        <StatCard title="Pending Approvals" value={`${approvalData.filter((item) => item.status === "Pending").length}`} helper="Awaiting authority action" icon={<CalendarClock size={20} />} />
        <StatCard title="High Risk Drivers" value={`${driverRecords.filter((item) => item.riskScore >= 75).length}`} helper="Risk score above 75" icon={<AlertTriangle size={20} />} />
        <StatCard title="Avg Response" value="11 min" helper="Based on last 7 days" icon={<Clock3 size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
          <SectionHeader title="Operational Feed" subtitle="Fast access to the most important queues" />
          <div className="space-y-3">
            {matchingIncidents.slice(0, 4).map((item) => (
              <button
                key={item.id}
                onClick={() => setActive("incidents")}
                className="w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] p-4 text-left transition hover:border-cyan-400/25 hover:bg-white/[0.05]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-white">{item.id}</p>
                    <p className="mt-1 text-sm text-white/50">
                      {item.driver} in {item.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getSeverityTone(item.severity))}>
                      {item.severity}
                    </span>
                    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getStatusTone(item.status))}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-white/60">{item.summary}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader title="Search Snapshot" subtitle="Results adapt to the top search field" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-cyan-400/10 bg-white/[0.03] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/35">Matching incidents</p>
                <p className="mt-3 text-3xl font-black text-white">{matchingIncidents.length}</p>
              </div>
              <div className="rounded-2xl border border-cyan-400/10 bg-white/[0.03] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/35">Matching records</p>
                <p className="mt-3 text-3xl font-black text-white">{matchingRecords.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader title="Role Focus" subtitle="Current dashboard permissions and emphasis" />
            <p className="text-sm leading-6 text-white/60">
              {role === "EMS"
                ? "EMS sees response-driven analytics and critical incident triage first."
                : role === "Insurance"
                  ? "Insurance stays focused on redirected cases, evidence summaries, and risk review."
                  : role === "Admin"
                    ? "Admins have full access to all operational queues, analytics, and access control."
                    : "Traffic Authority focuses on incident validation, approvals, and driver record lookup."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function IncidentReportsPage({
  role,
  globalQuery,
  onQueryChange,
}: {
  role: UserRole;
  globalQuery: string;
  onQueryChange: (value: string) => void;
}) {
  const query = useDeferredValue(globalQuery);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const filteredIncidents = useMemo(() => {
    const items = incidentData
      .filter((item) => matchesQuery([item.id, item.driver, item.nid, item.location, item.zone], query))
      .filter((item) => (severityFilter === "all" ? true : item.severity === severityFilter))
      .filter((item) => (statusFilter === "all" ? true : item.status === statusFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "severity") {
        const order: Record<Severity, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        return order[right.severity] - order[left.severity];
      }
      if (sortBy === "fine") return right.fine - left.fine;
      if (sortBy === "response") return left.responseMinutes - right.responseMinutes;
      return right.sortTime - left.sortTime;
    });
  }, [query, severityFilter, statusFilter, sortBy]);

  const visibleIncidents =
    role === "Insurance" ? filteredIncidents.filter((item) => item.status === "Redirected") : filteredIncidents;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Filtered Results" value={`${visibleIncidents.length}`} helper="Current incident matches" icon={<Search size={20} />} />
        <StatCard title="Critical Cases" value={`${visibleIncidents.filter((item) => item.severity === "Critical").length}`} helper="Need immediate review" icon={<AlertTriangle size={20} />} />
        <StatCard title="Fastest Response" value={`${visibleIncidents.length ? Math.min(...visibleIncidents.map((item) => item.responseMinutes)) : 0} min`} helper="Within the current result set" icon={<Activity size={20} />} />
      </div>

      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
        <SectionHeader title="Incident Reports" subtitle="Search, filter, and sort the live incident queue" />
        <div className="grid gap-3 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr]">
          <SearchField value={globalQuery} onChange={onQueryChange} placeholder={searchPlaceholders.incidents} />
          <SelectField
            value={severityFilter}
            onChange={setSeverityFilter}
            options={[
              { value: "all", label: "All severities" },
              { value: "Critical", label: "Critical" },
              { value: "High", label: "High" },
              { value: "Medium", label: "Medium" },
              { value: "Low", label: "Low" },
            ]}
          />
          <SelectField
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All statuses" },
              { value: "Under Review", label: "Under Review" },
              { value: "Resolved", label: "Resolved" },
              { value: "Appealed", label: "Appealed" },
              { value: "Redirected", label: "Redirected" },
            ]}
          />
          <SortField
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "newest", label: "Newest first" },
              { value: "severity", label: "Severity" },
              { value: "fine", label: "Highest fine" },
              { value: "response", label: "Fastest response" },
            ]}
          />
        </div>

        <div className="mt-5 space-y-3">
          {visibleIncidents.length ? (
            visibleIncidents.map((item) => (
              <div key={item.id} className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-extrabold text-white">{item.id}</p>
                      <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getSeverityTone(item.severity))}>
                        {item.severity}
                      </span>
                      <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getStatusTone(item.status))}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-white/50">
                      {item.driver} • {item.location} • {item.timeLabel}
                    </p>
                  </div>
                  <div className="grid min-w-[210px] grid-cols-2 gap-3 text-sm">
                    <MetricChip label="Fine" value={formatCurrency(item.fine)} />
                    <MetricChip label="Response" value={`${item.responseMinutes} min`} />
                    <MetricChip label="Vehicles" value={`${item.vehicles}`} />
                    <MetricChip label="Zone" value={item.zone} />
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/65">{item.summary}</p>
              </div>
            ))
          ) : (
            <EmptyState title="No incidents match these filters" body="Try removing a status or severity filter, or broaden the search query." />
          )}
        </div>
      </div>
    </div>
  );
}

function ApprovalsPage({
  globalQuery,
  onQueryChange,
}: {
  globalQuery: string;
  onQueryChange: (value: string) => void;
}) {
  const query = useDeferredValue(globalQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const filteredApprovals = useMemo(() => {
    const items = approvalData
      .filter((item) => matchesQuery([item.id, item.applicant, item.nid, item.vehicle, item.type], query))
      .filter((item) => (statusFilter === "all" ? true : item.status === statusFilter))
      .filter((item) => (typeFilter === "all" ? true : item.type === typeFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "priority") return Number(right.priority === "Urgent") - Number(left.priority === "Urgent");
      if (sortBy === "status") return left.status.localeCompare(right.status);
      return right.sortTime - left.sortTime;
    });
  }, [query, statusFilter, typeFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
        <SectionHeader title="License Approvals" subtitle="Real filtering and sorting across approval queues" />
        <div className="grid gap-3 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr]">
          <SearchField value={globalQuery} onChange={onQueryChange} placeholder={searchPlaceholders.approvals} />
          <SelectField
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All statuses" },
              { value: "Pending", label: "Pending" },
              { value: "Approved", label: "Approved" },
              { value: "Rejected", label: "Rejected" },
            ]}
          />
          <SelectField
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: "All types" },
              { value: "Personal License", label: "Personal License" },
              { value: "Vehicle Registration", label: "Vehicle Registration" },
            ]}
          />
          <SortField
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "newest", label: "Newest first" },
              { value: "priority", label: "Urgent first" },
              { value: "status", label: "Status" },
            ]}
          />
        </div>

        <div className="mt-5 overflow-hidden rounded-3xl border border-cyan-400/10">
          <div className="grid grid-cols-[1.1fr_0.9fr_1fr_0.7fr_0.7fr] gap-3 bg-white/[0.04] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/35">
            <span>Applicant</span>
            <span>Request</span>
            <span>Type</span>
            <span>Priority</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-cyan-400/10">
            {filteredApprovals.length ? (
              filteredApprovals.map((item) => (
                <div key={item.id} className="grid grid-cols-[1.1fr_0.9fr_1fr_0.7fr_0.7fr] gap-3 px-4 py-4">
                  <div>
                    <p className="font-bold text-white">{item.applicant}</p>
                    <p className="mt-1 text-xs text-white/45">{item.nid}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/75">{item.id}</p>
                    <p className="mt-1 text-xs text-white/45">{item.submittedLabel}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/75">{item.type}</p>
                    {item.vehicle ? <p className="mt-1 text-xs text-white/45">{item.vehicle}</p> : null}
                  </div>
                  <div className="text-sm text-white/75">{item.priority}</div>
                  <div>
                    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getStatusTone(item.status))}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-5">
                <EmptyState title="No approval requests found" body="Adjust the filters or search for another applicant, request ID, or vehicle." />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RecordsPage({
  role,
  globalQuery,
  onQueryChange,
}: {
  role: UserRole;
  globalQuery: string;
  onQueryChange: (value: string) => void;
}) {
  const query = useDeferredValue(globalQuery);
  const [riskFilter, setRiskFilter] = useState("all");
  const [sortBy, setSortBy] = useState("risk");

  const filteredRecords = useMemo(() => {
    const items = driverRecords
      .filter((item) => matchesQuery([item.id, item.name, item.nid, item.plate, item.city], query))
      .filter((item) => (riskFilter === "all" ? true : getRiskBand(item.riskScore) === riskFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "due") return left.registrationDueInDays - right.registrationDueInDays;
      if (sortBy === "violations") return right.violations - left.violations;
      return right.riskScore - left.riskScore;
    });
  }, [query, riskFilter, sortBy]);

  if (role === "Insurance") {
    return (
      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-8 text-center">
        <ShieldCheck className="mx-auto mb-4 text-cyan-300" size={32} />
        <h3 className="text-xl font-extrabold text-white">Restricted Section</h3>
        <p className="mt-2 text-white/45">
          Insurance users can only access redirected incident cases and related evidence summaries.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
        <SectionHeader title="Driver Records" subtitle="Search and sort by risk, plate, ID, and expiring registrations" />
        <div className="grid gap-3 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <SearchField value={globalQuery} onChange={onQueryChange} placeholder={searchPlaceholders.records} />
          <SelectField
            value={riskFilter}
            onChange={setRiskFilter}
            options={[
              { value: "all", label: "All risk bands" },
              { value: "High", label: "High" },
              { value: "Medium", label: "Medium" },
              { value: "Low", label: "Low" },
            ]}
          />
          <SortField
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "risk", label: "Highest risk" },
              { value: "due", label: "Registration due soon" },
              { value: "violations", label: "Most violations" },
            ]}
          />
        </div>

        <div className="mt-5 space-y-3">
          {filteredRecords.length ? (
            filteredRecords.map((item) => (
              <div key={item.id} className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-300">
                      <UserCircle2 size={28} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white">{item.name}</h4>
                      <p className="font-mono text-xs text-white/45">NID {item.nid}</p>
                    </div>
                  </div>
                  <div className={cn("rounded-2xl border px-4 py-3 text-center", item.riskScore >= 75 ? "border-rose-500/25 bg-rose-500/10" : item.riskScore >= 45 ? "border-amber-500/25 bg-amber-500/10" : "border-emerald-500/25 bg-emerald-500/10")}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Risk Score</p>
                    <p className="mt-1 text-2xl font-black text-white">{item.riskScore}</p>
                    <p className="text-[10px] font-bold text-white/65">{getRiskBand(item.riskScore)} Risk</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <MetricChip label="Plate" value={item.plate} />
                  <MetricChip label="City" value={item.city} />
                  <MetricChip label="Violations" value={`${item.violations}`} />
                  <MetricChip label="Last Incident" value={item.lastIncidentId} />
                  <MetricChip label="License Status" value={item.licenseStatus} />
                  <MetricChip label="Registration Due" value={`${item.registrationDueInDays} days`} />
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No driver records found" body="Try another driver name, national ID, or risk filter." />
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
        <SectionHeader title="Expiring Documents" subtitle="Automatically sorted by nearest due date" />
        <div className="space-y-3">
          {[...driverRecords]
            .sort((left, right) => left.registrationDueInDays - right.registrationDueInDays)
            .map((item) => (
              <div
                key={item.id}
                className={cn(
                  "rounded-2xl border p-4",
                  item.registrationDueInDays <= 3
                    ? "border-rose-500/25 bg-rose-500/[0.06]"
                    : item.registrationDueInDays <= 7
                      ? "border-amber-500/25 bg-amber-500/[0.06]"
                      : "border-cyan-400/10 bg-white/[0.03]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-white">{item.name}</p>
                    <p className="mt-1 text-sm text-white/50">{item.plate}</p>
                  </div>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                    {item.registrationDueInDays} days
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

function UserManagementPage({
  role,
  globalQuery,
  onQueryChange,
}: {
  role: UserRole;
  globalQuery: string;
  onQueryChange: (value: string) => void;
}) {
  const query = useDeferredValue(globalQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [users, setUsers] = useState<DashboardUser[]>(dashboardUsers);
  const [showForm, setShowForm] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [form, setForm] = useState<{
    name: string;
    username: string;
    nid: string;
    password: string;
    role: UserRole;
  }>({
    name: "",
    username: "",
    nid: "",
    password: "",
    role: "Traffic Authority",
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const filteredUsers = useMemo(() => {
    const items = users
      .filter((item) => matchesQuery([item.id, item.name, item.username, item.nid], query))
      .filter((item) => (statusFilter === "all" ? true : item.status === statusFilter))
      .filter((item) => (roleFilter === "all" ? true : item.role === roleFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "role") return left.role.localeCompare(right.role);
      if (sortBy === "status") return left.status.localeCompare(right.status);
      return left.name.localeCompare(right.name);
    });
  }, [query, roleFilter, sortBy, statusFilter, users]);

  if (role !== "Admin") {
    return (
      <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-8 text-center">
        <ShieldCheck className="mx-auto mb-4 text-cyan-300" size={32} />
        <h3 className="text-xl font-extrabold text-white">Admin Only</h3>
        <p className="mt-2 text-white/45">User access management is available only to system administrators.</p>
      </div>
    );
  }

  function toggleStatus(userId: string) {
    setUsers((current) =>
      current.map((item) =>
        item.id === userId
          ? { ...item, status: item.status === "Active" ? "Suspended" : "Active" }
          : item
      )
    );
  }

  function pushToast(tone: ToastTone, text: string) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { id, tone, text }]);
    setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }

  function dismissToast(id: number) {
    setToasts((current) => current.filter((item) => item.id !== id));
  }

  function resetForm() {
    setForm({
      name: "",
      username: "",
      nid: "",
      password: "",
      role: "Traffic Authority",
    });
    setEditingUserId(null);
  }

  function startCreateMode() {
    resetForm();
    setShowForm(true);
  }

  function startEditMode(user: DashboardUser) {
    setEditingUserId(user.id);
    setForm({
      name: user.name,
      username: user.username,
      nid: user.nid,
      password: "",
      role: user.role,
    });
    setShowForm(true);
  }

  function handleSubmitUser() {
    const trimmedName = form.name.trim();
    const trimmedUsername = form.username.trim().toLowerCase();
    const trimmedNid = form.nid.trim();

    if (!trimmedName || !trimmedUsername || !trimmedNid || !form.password.trim()) {
      pushToast("error", "Please complete all user fields before saving the account.");
      return;
    }

    if (!/^\d{14}$/.test(trimmedNid)) {
      pushToast("error", "National ID must contain exactly 14 digits.");
      return;
    }

    if (users.some((item) => item.id !== editingUserId && item.username.toLowerCase() === trimmedUsername)) {
      pushToast("error", "This username already exists. Choose another username.");
      return;
    }

    if (users.some((item) => item.id !== editingUserId && item.nid === trimmedNid)) {
      pushToast("error", "This national ID is already linked to another account.");
      return;
    }

    if (editingUserId) {
      setUsers((current) =>
        current.map((item) =>
          item.id === editingUserId
            ? {
              ...item,
              name: trimmedName,
              username: trimmedUsername,
              nid: trimmedNid,
              role: form.role,
            }
            : item
        )
      );
      pushToast("success", `${trimmedName} was updated successfully.`);
      resetForm();
      return;
    }

    const nextNumericId = users.reduce((max, item) => {
      const parsed = Number(item.id.replace("USR-", ""));
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
    }, 0);
    const nextId = `USR-${String(nextNumericId + 1).padStart(3, "0")}`;
    const nextUser: DashboardUser = {
      id: nextId,
      name: trimmedName,
      username: trimmedUsername,
      nid: trimmedNid,
      role: form.role,
      status: "Active",
    };

    setUsers((current) => [nextUser, ...current]);
    pushToast("success", `${trimmedName} was added successfully and is now Active.`);
    setShowForm(true);
    resetForm();
  }

  function handleDeleteUser(userId: string) {
    const target = users.find((item) => item.id === userId);
    if (!target) return;

    setUsers((current) => current.filter((item) => item.id !== userId));

    if (editingUserId === userId) {
      resetForm();
      setShowForm(false);
    }

    pushToast("success", `${target.name} was deleted from dashboard access.`);
  }

  return (
    <div className="space-y-6">
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
          <SectionHeader title="User Management" subtitle="Search, filter, add, and control dashboard accounts" />
          <div className="grid gap-3 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_auto]">
            <SearchField value={globalQuery} onChange={onQueryChange} placeholder={searchPlaceholders.users} />
            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "Active", label: "Active" },
                { value: "Suspended", label: "Suspended" },
              ]}
            />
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
            <SortField
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: "name", label: "Name" },
                { value: "role", label: "Role" },
                { value: "status", label: "Status" },
              ]}
            />
            <button
              type="button"
              onClick={() => {
                if (showForm) {
                  setShowForm(false);
                  resetForm();
                } else {
                  startCreateMode();
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:opacity-95"
            >
              <UserPlus size={16} />
              {showForm ? "Hide Form" : "Add User"}
            </button>
          </div>

          <div className="mt-5 overflow-hidden rounded-3xl border border-cyan-400/10">
            <div className="grid grid-cols-[1.05fr_0.8fr_0.85fr_0.75fr_0.65fr_auto] gap-3 bg-white/[0.04] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/35">
              <span>User</span>
              <span>Username</span>
              <span>National ID</span>
              <span>Role</span>
              <span>Status</span>
              <span></span>
            </div>
            <div className="divide-y divide-cyan-400/10">
              {filteredUsers.length ? (
                filteredUsers.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1.05fr_0.8fr_0.85fr_0.75fr_0.65fr_auto] items-center gap-3 px-4 py-4">
                    <div>
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="mt-1 text-sm text-white/45">{item.id}</p>
                    </div>
                    <div className="text-sm text-white/70">{item.username}</div>
                    <div className="font-mono text-sm text-white/60">{item.nid}</div>
                    <div className="text-sm text-white/75">{item.role}</div>
                    <div>
                      <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]", getStatusTone(item.status))}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEditMode(item)}
                        className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-cyan-200 transition hover:bg-cyan-400/20"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Pencil size={12} />
                          Edit
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(item.id)}
                        className={cn(
                          "rounded-xl border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] transition",
                          item.status === "Active"
                            ? "border-amber-500/20 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                        )}
                      >
                        {item.status === "Active" ? "Suspend" : "Reactivate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(item.id)}
                        className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-rose-200 transition hover:bg-rose-500/20"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Trash2 size={12} />
                          Delete
                        </span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-5">
                  <EmptyState title="No users match this search" body="Broaden the search or remove one of the role or status filters." />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader title="Access Summary" subtitle="Quick health view of current dashboard accounts" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricChip label="Total Accounts" value={`${users.length}`} />
              <MetricChip label="Active Users" value={`${users.filter((item) => item.status === "Active").length}`} />
              <MetricChip label="Admins" value={`${users.filter((item) => item.role === "Admin").length}`} />
              <MetricChip label="Suspended" value={`${users.filter((item) => item.status === "Suspended").length}`} />
            </div>
          </div>

          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader
              title={editingUserId ? "Edit User" : "Create User"}
              subtitle={
                editingUserId
                  ? "Update account identity, role, and login details"
                  : "Admins can create officer and reviewer accounts from here"
              }
            />

            {showForm ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
                    Full Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
                    Username
                  </label>
                  <input
                    value={form.username}
                    onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                    className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
                    placeholder="Enter username"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
                    National ID
                  </label>
                  <input
                    value={form.nid}
                    onChange={(event) => setForm((current) => ({ ...current, nid: event.target.value }))}
                    className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
                    placeholder="Enter 14-digit national ID"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
                    {editingUserId ? "Confirm Password" : "Temporary Password"}
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-white/[0.03] px-4 text-white outline-none placeholder:text-white/25"
                    placeholder={editingUserId ? "Re-enter password to save changes" : "Set temporary password"}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">
                    Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Admin", "Traffic Authority", "EMS", "Insurance"] as UserRole[]).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setForm((current) => ({ ...current, role: item }))}
                        className={cn(
                          "rounded-2xl border px-3 py-3 text-xs font-bold transition",
                          form.role === item
                            ? "border-cyan-400/30 bg-cyan-400/15 text-cyan-200"
                            : "border-cyan-400/10 bg-white/[0.03] text-white/60 hover:text-white"
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSubmitUser}
                    className="rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950"
                  >
                    {editingUserId ? "Save Changes" : "Create User"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-white/80"
                  >
                    Reset Form
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-6 text-center">
                <UserPlus className="mx-auto mb-3 text-cyan-300" size={28} />
                <p className="font-bold text-white">Admin user creation is enabled</p>
                <p className="mt-2 text-sm text-white/45">
                  Press <span className="font-semibold text-white/70">Add User</span> to open the account creation form.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-cyan-400/10 bg-[#0A121C] p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/30">{label}</p>
      <p className="mt-2 text-sm text-white/75">{value}</p>
    </div>
  );
}

function MiniLineChart({
  points,
  color,
}: {
  points: number[];
  color: string;
}) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const width = 320;
  const height = 140;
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
        return <circle key={`${point}-${index}`} cx={x} cy={y} r="5" fill={color} className="drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]" />;
      })}
    </svg>
  );
}

function AnalyticsPage({
  role,
  globalQuery,
}: {
  role: UserRole;
  globalQuery: string;
}) {
  const query = useDeferredValue(globalQuery);
  const filteredHotspots = useMemo(
    () => hotspotData.filter((item) => matchesQuery([item.name, item.note, item.trend], query)),
    [query]
  );
  const [selectedHotspotId, setSelectedHotspotId] = useState(hotspotData[0].id);

  const selectedHotspot =
    filteredHotspots.find((item) => item.id === selectedHotspotId) ?? filteredHotspots[0] ?? hotspotData[0];
  const maxIncidents = Math.max(...hotspotData.map((item) => item.incidents));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Hotspot Zones" value={`${filteredHotspots.length}`} helper="Visible in the current analytics filter" icon={<MapPinned size={20} />} />
        <StatCard title="Peak Time" value="06 PM" helper="Highest incident frequency window" icon={<Clock3 size={20} />} />
        <StatCard title="Avg Severity" value="High" helper="Across the last 7 operational days" icon={<AlertTriangle size={20} />} />
        <StatCard title="Trend Direction" value={selectedHotspot.trend} helper={`Focused on ${selectedHotspot.name}`} icon={<TrendingUp size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
          <SectionHeader
            title={role === "EMS" ? "Response Heatmap" : "Accident Heatmap"}
            subtitle="Interactive hotspot map with zone intensity and incident density"
          />
          <div className="grid gap-4 xl:grid-cols-[1fr_0.82fr]">
            <div className="rounded-3xl border border-cyan-400/10 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),rgba(6,10,15,0.94)_48%,rgba(6,10,15,1)_100%)] p-4">
              <svg viewBox="0 0 100 100" className="aspect-square w-full">
                <rect x="8" y="10" width="84" height="76" rx="14" className="fill-slate-950/60 stroke-cyan-400/10" />
                <path d="M19 22 C29 19, 39 24, 49 20 S69 18, 82 25" className="fill-none stroke-cyan-400/20" strokeWidth="1.2" />
                <path d="M18 47 C28 43, 38 52, 49 46 S70 43, 82 49" className="fill-none stroke-cyan-400/16" strokeWidth="1.2" />
                <path d="M22 69 C35 66, 48 73, 62 67 S79 63, 84 68" className="fill-none stroke-cyan-400/14" strokeWidth="1.2" />
                {filteredHotspots.map((spot) => {
                  const selected = spot.id === selectedHotspot.id;
                  return (
                    <g key={spot.id} onClick={() => setSelectedHotspotId(spot.id)} className="cursor-pointer">
                      <circle cx={spot.x} cy={spot.y} r={10 + spot.intensity * 10} fill="rgba(34,211,238,0.08)" />
                      <circle cx={spot.x} cy={spot.y} r={5 + spot.intensity * 5} fill="rgba(20,184,166,0.18)" />
                      <circle
                        cx={spot.x}
                        cy={spot.y}
                        r={selected ? 4.4 : 3.4}
                        fill={selected ? "#67e8f9" : "#2dd4bf"}
                        className={selected ? "drop-shadow-[0_0_12px_rgba(103,232,249,0.8)]" : ""}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="space-y-3">
              {filteredHotspots.length ? (
                filteredHotspots.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition",
                      spot.id === selectedHotspot.id
                        ? "border-cyan-400/30 bg-cyan-400/[0.08]"
                        : "border-cyan-400/10 bg-white/[0.03] hover:bg-white/[0.05]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-white">{spot.name}</p>
                        <p className="mt-1 text-sm text-white/50">{spot.incidents} incidents in the last 7 days</p>
                      </div>
                      <span className={cn("text-xs font-bold uppercase tracking-[0.18em]", getTrendTone(spot.trend))}>
                        {spot.trend}
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <EmptyState title="No hotspots match the analytics search" body="Try another zone name or remove the search filter from the top bar." />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader title="Selected Zone" subtitle="Focused hotspot diagnostics" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricChip label="Zone" value={selectedHotspot.name} />
              <MetricChip label="Incidents" value={`${selectedHotspot.incidents}`} />
              <MetricChip label="Critical Share" value={`${selectedHotspot.criticalShare}%`} />
              <MetricChip label="Avg Response" value={`${selectedHotspot.avgResponse} min`} />
            </div>
            <p className="mt-4 text-sm leading-6 text-white/60">{selectedHotspot.note}</p>
          </div>

          <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
            <SectionHeader title="Zone Intensity" subtitle="Relative incident density by hotspot" />
            <div className="space-y-4">
              {filteredHotspots.map((spot) => (
                <div key={spot.id}>
                  <div className="mb-2 flex items-center justify-between text-sm text-white/70">
                    <span>{spot.name}</span>
                    <span>{spot.incidents}</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/5">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-cyan-300 to-teal-500"
                      style={{ width: `${(spot.incidents / maxIncidents) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
          <SectionHeader title="Incident Trend" subtitle="Seven-day movement in total incident count" />
          <MiniLineChart points={weeklyTrend.map((item) => item.incidents)} color="#67e8f9" />
          <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[11px] uppercase tracking-[0.18em] text-white/35">
            {weeklyTrend.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-cyan-400/10 bg-[rgba(10,18,30,0.78)] p-5">
          <SectionHeader title="Response Trend" subtitle="Average response time and severe-case pressure" />
          <MiniLineChart points={weeklyTrend.map((item) => item.response)} color="#2dd4bf" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <MetricChip label="Highest Severe Day" value="Friday" />
            <MetricChip label="Best Response Day" value="Friday - 10 min" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardShell({
  role,
  onLogout,
}: {
  role: UserRole;
  onLogout: () => void;
}) {
  const [page, setPage] = useState<PageKey>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pageQuery, setPageQuery] = useState("");

  const allowedNavItems = useMemo(() => {
    if (role === "Admin" || role === "Traffic Authority") return navItems;
    if (role === "EMS") return navItems.filter((item) => ["overview", "incidents", "analytics"].includes(item.key));
    if (role === "Insurance") return navItems.filter((item) => ["overview", "incidents"].includes(item.key));
    return navItems;
  }, [role]);
  const activePage = allowedNavItems.some((item) => item.key === page) ? page : allowedNavItems[0].key;
  const title = allowedNavItems.find((item) => item.key === activePage)?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-[#060A0F] text-white">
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
          role={role}
          onLogout={onLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            title={title}
            onMenu={() => setMobileOpen(true)}
            role={role}
            query={pageQuery}
            onQueryChange={setPageQuery}
            page={activePage}
          />

          <main className="flex-1 space-y-6 px-4 py-6 md:px-6 xl:px-8">
            {activePage === "overview" ? <OverviewPage setActive={setPage} role={role} globalQuery={pageQuery} /> : null}
            {activePage === "incidents" ? <IncidentReportsPage role={role} globalQuery={pageQuery} onQueryChange={setPageQuery} /> : null}
            {activePage === "approvals" ? <ApprovalsPage globalQuery={pageQuery} onQueryChange={setPageQuery} /> : null}
            {activePage === "records" ? <RecordsPage role={role} globalQuery={pageQuery} onQueryChange={setPageQuery} /> : null}
            {activePage === "analytics" ? <AnalyticsPage role={role} globalQuery={pageQuery} /> : null}
            {activePage === "users" ? <UserManagementPage role={role} globalQuery={pageQuery} onQueryChange={setPageQuery} /> : null}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function SentinelDashboardNextUI() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeRole, setActiveRole] = useState<UserRole>("Traffic Authority");

  return (
    <div className="min-h-screen bg-[#060A0F] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.08),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(20,184,166,0.08),transparent_28%)]" />
      <div className="relative min-h-screen">
        {loggedIn ? (
          <DashboardShell role={activeRole} onLogout={() => setLoggedIn(false)} />
        ) : (
          <div className="flex min-h-screen items-center justify-center px-4 py-10">
            <AuthCard onLogin={() => setLoggedIn(true)} onRoleChange={setActiveRole} />
          </div>
        )}
      </div>
    </div>
  );
}
