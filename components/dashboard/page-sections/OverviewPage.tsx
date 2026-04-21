"use client";

import { AlertTriangle, Clock3, FileBadge, ShieldCheck } from "lucide-react";
import { notificationItems } from "@/lib/dashboard/data";
import type { Incident, RenewalRequest, UserRole } from "@/lib/dashboard/types";
import { MetricChip, Panel, StatCard, StatusBadge } from "@/components/dashboard/shared";

type OverviewPageProps = {
  role: UserRole;
  incidents: Incident[];
  renewals: RenewalRequest[];
};

export function OverviewPage({ role, incidents, renewals }: OverviewPageProps) {
  const pendingCases = incidents.filter((item) =>
    ["Pending Investigation", "Further Review"].includes(item.status)
  ).length;
  const openRenewals = renewals.filter((item) => item.status === "Pending").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Priority Cases" value={`${pendingCases}`} helper="Need officer decision or escalation" icon={<AlertTriangle size={20} />} />
        <StatCard title="Renewal Queue" value={`${openRenewals}`} helper="Applications awaiting traffic review" icon={<FileBadge size={20} />} />
        <StatCard title="Avg Response" value={`${Math.round(incidents.reduce((sum, item) => sum + item.responseMinutes, 0) / incidents.length)} min`} helper="Across visible incident roster" icon={<Clock3 size={20} />} />
        <StatCard title="System Status" value="Operational" helper="Surveillance and review channels online" icon={<ShieldCheck size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          title={role === "Traffic Authority" ? "Traffic Command Snapshot" : "Operational Snapshot"}
          subtitle="High-signal queue built for rapid officer triage"
        >
          <div className="space-y-4">
            {incidents.slice(0, 3).map((incident) => (
              <div key={incident.id} className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-extrabold text-white">{incident.id}</p>
                      <StatusBadge value={incident.severity} />
                      <StatusBadge value={incident.status} />
                    </div>
                    <p className="mt-2 text-sm text-white/50">
                      {incident.location} - {incident.driver.fullName} - {incident.occurredAt}
                    </p>
                  </div>
                  <div className="grid min-w-[190px] grid-cols-2 gap-3">
                    <MetricChip label="Zone" value={incident.zone} />
                    <MetricChip label="Response" value={`${incident.responseMinutes} min`} />
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/65">{incident.summary}</p>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Officer Alerts" subtitle="Command feed and decision dependencies">
            <div className="space-y-3">
              {notificationItems.map((item) => (
                <div key={item.id} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-white">{item.title}</p>
                      <p className="mt-2 text-sm leading-6 text-white/55">{item.body}</p>
                    </div>
                    {!item.read ? <span className="mt-1 h-2.5 w-2.5 rounded-full bg-cyan-300" /> : null}
                  </div>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/30">{item.time}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Renewal Risk View" subtitle="Most relevant applicant review factors">
            <div className="space-y-3">
              {renewals.slice(0, 3).map((request) => (
                <div key={request.id} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{request.id}</p>
                      <p className="mt-1 text-sm text-white/50">{request.type}</p>
                    </div>
                    <StatusBadge value={request.status} />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-white/60">{request.queueNote}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
