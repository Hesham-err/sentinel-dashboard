import type {
  DocumentItem,
  EvidenceItem,
  Incident,
  IncidentStatus,
  RenewalStatus,
  Severity,
  UserStatus,
} from "@/lib/dashboard/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(value: number) {
  return `EGP ${value.toLocaleString("en-US")}`;
}

export function matchesQuery(values: Array<string | number | undefined>, query: string) {
  if (!query.trim()) return true;
  const normalized = query.trim().toLowerCase();
  return values.some((value) => String(value ?? "").toLowerCase().includes(normalized));
}

export function getSeverityTone(severity: Severity) {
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

export function getStatusTone(status: IncidentStatus | RenewalStatus | UserStatus) {
  switch (status) {
    case "Approved":
    case "Resolved":
    case "Active":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "Rejected":
    case "Suspended":
      return "border-rose-500/30 bg-rose-500/10 text-rose-300";
    case "Redirected to Insurance":
      return "border-sky-500/30 bg-sky-500/10 text-sky-300";
    case "Further Review":
    case "Additional Documents Requested":
    case "Re-Inspection Requested":
      return "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300";
    default:
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
  }
}

export function getDocumentTone(status: DocumentItem["status"] | EvidenceItem["status"]) {
  switch (status) {
    case "Verified":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
    case "Missing":
    case "Flagged":
      return "border-rose-500/25 bg-rose-500/10 text-rose-300";
    case "Manual Check":
      return "border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-300";
    default:
      return "border-cyan-500/25 bg-cyan-500/10 text-cyan-300";
  }
}

export function getTrendTone(trend: "Rising" | "Stable" | "Improving") {
  switch (trend) {
    case "Rising":
      return "text-rose-300";
    case "Improving":
      return "text-emerald-300";
    default:
      return "text-cyan-300";
  }
}

export function getRiskBand(score: number) {
  if (score >= 75) return "High";
  if (score >= 45) return "Medium";
  return "Low";
}

export function makeViolationTemplate(incident: Incident) {
  return {
    type: incident.severity === "Critical" ? "Reckless driving" : "Unsafe lane discipline",
    amount: incident.severity === "Critical" ? "1800" : "900",
    paymentStatus: "Unpaid" as const,
    legalReference:
      incident.severity === "Critical"
        ? "Traffic Law 66/1973 - Article 74"
        : "Traffic Law 66/1973 - Article 72",
    notes: incident.aiFindings.recommendedAction,
  };
}
