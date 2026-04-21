"use client";

import React, { useDeferredValue, useMemo } from "react";
import { AlertTriangle, Shield, UserCircle2, Users } from "lucide-react";
import { driverRecords } from "@/lib/dashboard/data";
import type { UserRole } from "@/lib/dashboard/types";
import { getRiskBand, matchesQuery } from "@/lib/dashboard/utils";
import { EmptyState, MetricChip, Panel, StatCard } from "@/components/dashboard/shared";

type RecordsPageProps = {
  role: UserRole;
  globalQuery: string;
};

export function RecordsPage({ role, globalQuery }: RecordsPageProps) {
  const query = useDeferredValue(globalQuery);
  const filtered = useMemo(
    () =>
      driverRecords.filter((item) =>
        matchesQuery([item.name, item.nationalId, item.plateNumber, item.lastIncidentId], query)
      ),
    [query]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Driver Files" value={`${filtered.length}`} helper="Records matching current filter" icon={<Users size={20} />} />
        <StatCard title="High Risk" value={`${filtered.filter((item) => item.riskScore >= 75).length}`} helper="Require targeted enforcement attention" icon={<AlertTriangle size={20} />} />
        <StatCard title="Needs Review" value={`${filtered.filter((item) => item.licenseStatus === "Needs Review").length}`} helper="Manual validation advised" icon={<Shield size={20} />} />
        <StatCard title="Active Role" value={role} helper="Current desk permissions" icon={<UserCircle2 size={20} />} />
      </div>

      <Panel title="Driver Records" subtitle="Cross-reference driver risk with incident history and renewal timing">
        <div className="space-y-3">
          {filtered.length ? (
            filtered.map((record) => (
              <div key={record.id} className="rounded-3xl border border-cyan-400/10 bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-extrabold text-white">{record.name}</p>
                    <p className="mt-2 text-sm text-white/50">
                      {record.nationalId} - {record.plateNumber} - Last incident {record.lastIncidentId}
                    </p>
                  </div>
                  <div className="grid min-w-[240px] grid-cols-2 gap-3">
                    <MetricChip label="Risk Band" value={getRiskBand(record.riskScore)} />
                    <MetricChip label="Violations" value={`${record.violations}`} />
                    <MetricChip label="License" value={record.licenseStatus} />
                    <MetricChip label="Renewal Due" value={record.renewalDue} />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No driver records found" body="Search by driver, plate number, or incident reference." />
          )}
        </div>
      </Panel>
    </div>
  );
}
