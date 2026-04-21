"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import { Activity, AlertTriangle, Clock3, Search } from "lucide-react";
import type {
  Incident,
  IncidentStatus,
  PaymentStatus,
  ToastTone,
  UserRole,
  ViolationRecord,
} from "@/lib/dashboard/types";
import {
  cn,
  formatCurrency,
  getDocumentTone,
  makeViolationTemplate,
  matchesQuery,
} from "@/lib/dashboard/utils";
import {
  DetailList,
  EmptyState,
  MetricChip,
  Panel,
  SearchField,
  SelectField,
  SortField,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/shared";

type ViolationDraft = {
  type: string;
  amount: string;
  paymentStatus: PaymentStatus;
  legalReference: string;
  notes: string;
};

type IncidentReportsPageProps = {
  role: UserRole;
  incidents: Incident[];
  globalQuery: string;
  onQueryChange: (value: string) => void;
  onUpdateIncidentStatus: (id: string, status: IncidentStatus) => void;
  onUpdateIncidentNotes: (id: string, notes: string) => void;
  onAddViolation: (incidentId: string, violation: Omit<ViolationRecord, "id" | "confirmedAt">) => void;
  onToast: (tone: ToastTone, text: string) => void;
};

export function IncidentReportsPage({
  role,
  incidents,
  globalQuery,
  onQueryChange,
  onUpdateIncidentStatus,
  onUpdateIncidentNotes,
  onAddViolation,
  onToast,
}: IncidentReportsPageProps) {
  const query = useDeferredValue(globalQuery);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("priority");
  const visibleByRole =
    role === "Insurance" ? incidents.filter((item) => item.status === "Redirected to Insurance") : incidents;

  const filteredIncidents = useMemo(() => {
    const items = visibleByRole
      .filter((item) =>
        matchesQuery(
          [
            item.id,
            item.caseFileNo,
            item.driver.fullName,
            item.driver.nationalId,
            item.vehicle.plateNumber,
            item.zone,
            item.location,
          ],
          query
        )
      )
      .filter((item) => (severityFilter === "all" ? true : item.severity === severityFilter))
      .filter((item) => (statusFilter === "all" ? true : item.status === statusFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "priority") {
        const severityOrder = { Critical: 4, High: 3, Medium: 2, Low: 1 } as const;
        return severityOrder[right.severity] - severityOrder[left.severity];
      }
      if (sortBy === "response") return left.responseMinutes - right.responseMinutes;
      return right.sortTime - left.sortTime;
    });
  }, [query, severityFilter, statusFilter, sortBy, visibleByRole]);

  const [selectedIncidentId, setSelectedIncidentId] = useState(visibleByRole[0]?.id ?? "");
  const selectedIncident =
    filteredIncidents.find((item) => item.id === selectedIncidentId) ?? filteredIncidents[0] ?? visibleByRole[0];

  const [violationDraft, setViolationDraft] = useState<ViolationDraft>(
    selectedIncident ? makeViolationTemplate(selectedIncident) : makeViolationTemplate(incidents[0] ?? visibleByRole[0])
  );

  const handleSelectIncident = (incident: Incident) => {
    setSelectedIncidentId(incident.id);
    setViolationDraft(makeViolationTemplate(incident));
  };

  const handleStatusUpdate = (status: IncidentStatus) => {
    if (!selectedIncident) return;
    onUpdateIncidentStatus(selectedIncident.id, status);
    onToast("success", `${selectedIncident.id} moved to ${status}.`);
  };

  const handleConfirmViolation = () => {
    if (!selectedIncident) return;
    const parsedAmount = Number(violationDraft.amount);
    if (!violationDraft.type.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      onToast("error", "Enter a valid violation type and fine amount before confirming.");
      return;
    }

    onAddViolation(selectedIncident.id, {
      type: violationDraft.type.trim(),
      amount: parsedAmount,
      paymentStatus: violationDraft.paymentStatus as PaymentStatus,
      legalReference: violationDraft.legalReference.trim(),
      notes: violationDraft.notes.trim(),
    });
    onToast("success", `Violation confirmed for ${selectedIncident.id}.`);
    setViolationDraft(makeViolationTemplate(selectedIncident));
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Visible Cases" value={`${filteredIncidents.length}`} helper="Cases matching current query" icon={<Search size={20} />} />
        <StatCard title="Critical Cases" value={`${filteredIncidents.filter((item) => item.severity === "Critical").length}`} helper="Require command attention" icon={<AlertTriangle size={20} />} />
        <StatCard title="Pending Investigation" value={`${filteredIncidents.filter((item) => item.status === "Pending Investigation").length}`} helper="Still awaiting final officer verdict" icon={<Activity size={20} />} />
        <StatCard title="Avg Response" value={`${filteredIncidents.length ? Math.round(filteredIncidents.reduce((sum, item) => sum + item.responseMinutes, 0) / filteredIncidents.length) : 0} min`} helper="Current filtered case set" icon={<Clock3 size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel title="Incident Command Queue" subtitle="Case-file list with traffic officer filters">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr_0.9fr_0.8fr]">
            <SearchField value={globalQuery} onChange={onQueryChange} placeholder="Search case file, driver, plate, national ID, or zone..." />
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
                { value: "Pending Investigation", label: "Pending Investigation" },
                { value: "Approved", label: "Approved" },
                { value: "Rejected", label: "Rejected" },
                { value: "Further Review", label: "Further Review" },
                { value: "Redirected to Insurance", label: "Redirected to Insurance" },
                { value: "Resolved", label: "Resolved" },
              ]}
            />
            <SortField
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: "priority", label: "Priority first" },
                { value: "newest", label: "Newest first" },
                { value: "response", label: "Fastest response" },
              ]}
            />
          </div>

          <div className="mt-5 space-y-3">
            {filteredIncidents.length ? (
              filteredIncidents.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectIncident(item)}
                  className={cn(
                    "w-full rounded-3xl border p-5 text-left transition",
                    selectedIncident?.id === item.id
                      ? "border-cyan-400/30 bg-cyan-400/[0.08]"
                      : "border-cyan-400/10 bg-white/[0.03] hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-white">{item.id}</p>
                        <StatusBadge value={item.severity} />
                        <StatusBadge value={item.status} />
                      </div>
                      <p className="mt-2 text-sm text-white/50">
                        {item.driver.fullName} - {item.vehicle.plateNumber} - {item.location}
                      </p>
                    </div>
                    <div className="grid min-w-[210px] grid-cols-2 gap-3 text-sm">
                      <MetricChip label="Case File" value={item.caseFileNo} />
                      <MetricChip label="Response" value={`${item.responseMinutes} min`} />
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-white/65">{item.summary}</p>
                </button>
              ))
            ) : (
              <EmptyState title="No cases match these filters" body="Broaden the search or clear one of the case filters." />
            )}
          </div>
        </Panel>

        {selectedIncident ? (
          <div className="space-y-6">
            <Panel title={`Case File ${selectedIncident.caseFileNo}`} subtitle="Full incident dossier for officer review and action">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-black text-white">{selectedIncident.id}</p>
                    <StatusBadge value={selectedIncident.severity} />
                    <StatusBadge value={selectedIncident.status} />
                  </div>
                  <p className="mt-2 text-sm text-white/50">
                    {selectedIncident.location} - {selectedIncident.district} - Reported {selectedIncident.reportedAt}
                  </p>
                </div>
                <div className="grid min-w-[240px] grid-cols-2 gap-3">
                  <MetricChip label="AI Confidence" value={selectedIncident.aiFindings.confidence} />
                  <MetricChip label="Response Time" value={`${selectedIncident.responseMinutes} min`} />
                  <MetricChip label="Insurance" value={selectedIncident.insurance.provider} />
                  <MetricChip label="Fault View" value={selectedIncident.faultAnalysis.probableResponsibleParty} />
                </div>
              </div>
            </Panel>

            <Panel
              title="AI-Generated Accident Report"
              subtitle={`Professional case file - Report ${selectedIncident.reportDocument.reportId}`}
              className="bg-[linear-gradient(180deg,rgba(11,18,28,0.95),rgba(7,12,18,0.95))]"
            >
              <div className="rounded-[28px] border border-cyan-400/10 bg-[#08111A] p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cyan-400/10 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-300/80">AI Accident Report</p>
                    <p className="mt-2 text-lg font-black text-white">{selectedIncident.id}</p>
                  </div>
                  <div className="space-y-2 text-right text-sm text-white/55">
                    <p>Generated {selectedIncident.reportDocument.generatedAt}</p>
                    <p>District: {selectedIncident.district}</p>
                    <p>Officer in charge: {selectedIncident.incidentInfo.respondingOfficer}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-5">
                  {selectedIncident.reportDocument.sections.map((section, index) => (
                    <p key={index} className="text-sm leading-7 text-white/72">
                      {section}
                    </p>
                  ))}
                </div>

                <div className="mt-6 grid gap-3 border-t border-cyan-400/10 pt-5 md:grid-cols-3">
                  <MetricChip label="Driver" value={selectedIncident.driver.fullName} />
                  <MetricChip label="Vehicle" value={selectedIncident.vehicle.brandModelYear} />
                  <MetricChip label="Claim Ref" value={selectedIncident.insurance.claimReference} />
                </div>
              </div>
            </Panel>

            <div className="grid gap-6 2xl:grid-cols-2">
              <Panel title="Incident Info" subtitle="Scene, response, and operational context">
                <DetailList
                  items={[
                    { label: "Location", value: selectedIncident.location },
                    { label: "Zone", value: selectedIncident.zone },
                    { label: "Occurred At", value: selectedIncident.occurredAt },
                    { label: "Collision Type", value: selectedIncident.incidentInfo.collisionType },
                    { label: "Weather", value: selectedIncident.incidentInfo.weather },
                    { label: "Road Condition", value: selectedIncident.incidentInfo.roadCondition },
                    { label: "Casualties", value: selectedIncident.incidentInfo.casualties },
                    { label: "Traffic Impact", value: selectedIncident.incidentInfo.trafficFlowImpact },
                  ]}
                />
              </Panel>

              <Panel title="Driver Info" subtitle="Identity, license, and historical risk">
                <DetailList
                  items={[
                    { label: "Full Name", value: selectedIncident.driver.fullName },
                    { label: "National ID", value: selectedIncident.driver.nationalId },
                    { label: "Phone", value: selectedIncident.driver.phone },
                    { label: "Address", value: selectedIncident.driver.address },
                    { label: "Date of Birth", value: selectedIncident.driver.dateOfBirth },
                    { label: "License Number", value: selectedIncident.driver.licenseNumber },
                    { label: "License Type", value: selectedIncident.driver.licenseType },
                    { label: "License Expiry", value: selectedIncident.driver.licenseExpiry },
                    { label: "Violation History", value: `${selectedIncident.driver.priorViolations} previous traffic violations` },
                    { label: "Previous Incidents", value: `${selectedIncident.driver.previousIncidents} recorded incidents` },
                    { label: "Risk Band", value: selectedIncident.driver.riskBand },
                    { label: "Patrol Officer", value: selectedIncident.incidentInfo.respondingOfficer },
                  ]}
                />
              </Panel>
            </div>

            <div className="grid gap-6 2xl:grid-cols-2">
              <Panel title="Vehicle Info" subtitle="Registration and vehicle identity">
                <DetailList
                  items={[
                    { label: "Plate Number", value: selectedIncident.vehicle.plateNumber },
                    { label: "Vehicle Type", value: selectedIncident.vehicle.vehicleType },
                    { label: "Brand / Model / Year", value: selectedIncident.vehicle.brandModelYear },
                    { label: "Color", value: selectedIncident.vehicle.color },
                    { label: "Registration Number", value: selectedIncident.vehicle.registrationNumber },
                    { label: "Chassis Number", value: selectedIncident.vehicle.chassisNumber },
                    { label: "Inspection Status", value: selectedIncident.vehicle.inspectionStatus },
                    { label: "Patrol Unit", value: selectedIncident.incidentInfo.patrolUnit },
                  ]}
                />
              </Panel>

              <Panel title="Insurance Section" subtitle="Coverage, claim routing, and insurer dependency">
                <DetailList
                  items={[
                    { label: "Insurance Provider", value: selectedIncident.insurance.provider },
                    { label: "Policy Number", value: selectedIncident.insurance.policyNumber },
                    { label: "Policy Status", value: selectedIncident.insurance.policyStatus },
                    { label: "Claim Reference", value: selectedIncident.insurance.claimReference },
                    { label: "Claim Status", value: selectedIncident.insurance.claimStatus },
                    { label: "Liability Note", value: selectedIncident.insurance.liabilityNote },
                  ]}
                />
              </Panel>
            </div>

            <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
              <Panel title="Accident Timeline" subtitle="Chronological reconstruction for the case file">
                <div className="space-y-4">
                  {selectedIncident.timeline.map((entry) => (
                    <div key={`${entry.time}-${entry.title}`} className="flex gap-4 rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                      <div className="mt-1 h-3 w-3 rounded-full bg-cyan-300" />
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-bold text-white">{entry.title}</p>
                          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300/80">{entry.time}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-white/60">{entry.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Evidence Panel" subtitle="Artifacts available to the traffic officer">
                <div className="space-y-3">
                  {selectedIncident.evidence.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-white">{item.title}</p>
                          <p className="mt-1 text-sm text-white/45">
                            {item.type} - {item.source}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]",
                            getDocumentTone(item.status)
                          )}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-white/60">{item.note}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>

            <div className="grid gap-6 2xl:grid-cols-2">
              <Panel title="AI Findings" subtitle="Machine-generated conclusions requiring officer validation">
                <div className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-5">
                  <p className="text-sm font-semibold text-cyan-200">Summary</p>
                  <p className="mt-3 text-sm leading-7 text-white/70">{selectedIncident.aiFindings.summary}</p>
                  <div className="mt-5 space-y-3">
                    {selectedIncident.aiFindings.bulletPoints.map((point, index) => (
                      <div key={index} className="flex gap-3">
                        <span className="mt-2 h-2 w-2 rounded-full bg-cyan-300" />
                        <p className="text-sm leading-6 text-white/65">{point}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.06] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-200/80">Recommended Action</p>
                    <p className="mt-2 text-sm leading-6 text-white/75">{selectedIncident.aiFindings.recommendedAction}</p>
                  </div>
                </div>
              </Panel>

              <Panel title="Responsibility / Fault Analysis" subtitle="Officer decision support">
                <div className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-5">
                  <div className="grid gap-3 md:grid-cols-2">
                    <MetricChip label="Probable Fault" value={selectedIncident.faultAnalysis.probableResponsibleParty} />
                    <MetricChip label="Confidence" value={selectedIncident.faultAnalysis.confidence} />
                  </div>
                  <div className="mt-5 space-y-3">
                    {selectedIncident.faultAnalysis.reasons.map((reason, index) => (
                      <div key={index} className="rounded-2xl border border-cyan-400/10 bg-white/[0.03] p-4 text-sm leading-6 text-white/65">
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>
            </div>

            <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
              <Panel title="Officer Notes" subtitle="Live case memo for command handling">
                <textarea
                  value={selectedIncident.officerNotes}
                  onChange={(event) => onUpdateIncidentNotes(selectedIncident.id, event.target.value)}
                  className="min-h-[180px] w-full rounded-3xl border border-cyan-400/10 bg-[#09111A] px-4 py-4 text-sm leading-6 text-white outline-none placeholder:text-white/25"
                  placeholder="Enter officer notes, legal observations, witness inconsistencies, or closure rationale."
                />
              </Panel>

              <Panel title="Officer Decision Actions" subtitle="Operational decision controls for the incident">
                <div className="grid gap-3 md:grid-cols-2">
                  {[
                    { label: "Approve AI Report", status: "Approved" as IncidentStatus },
                    { label: "Reject Report", status: "Rejected" as IncidentStatus },
                    { label: "Send for Further Review", status: "Further Review" as IncidentStatus },
                    { label: "Redirect to Insurance", status: "Redirected to Insurance" as IncidentStatus },
                    { label: "Mark Resolved", status: "Resolved" as IncidentStatus },
                    { label: "Mark Pending Investigation", status: "Pending Investigation" as IncidentStatus },
                  ].map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => handleStatusUpdate(action.status)}
                      className="rounded-2xl border border-cyan-400/15 bg-white/[0.03] px-4 py-3 text-sm font-bold text-white/80 transition hover:bg-cyan-400/[0.08] hover:text-white"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </Panel>
            </div>

            <Panel title="Violation / Fine Management" subtitle="Issue and confirm officer violations for this incident">
              <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Violation Type</label>
                    <SelectField
                      value={violationDraft.type}
                      onChange={(value) => setViolationDraft((current) => ({ ...current, type: value }))}
                      options={[
                        { value: "Reckless driving", label: "Reckless driving" },
                        { value: "Unsafe lane change", label: "Unsafe lane change" },
                        { value: "Signal violation", label: "Signal violation" },
                        { value: "Following distance violation", label: "Following distance violation" },
                        { value: "Speeding", label: "Speeding" },
                        { value: "Improper lane discipline", label: "Improper lane discipline" },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Fine Amount</label>
                    <input
                      value={violationDraft.amount}
                      onChange={(event) => setViolationDraft((current) => ({ ...current, amount: event.target.value }))}
                      className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 text-white outline-none placeholder:text-white/25"
                      placeholder="Enter fine amount"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Payment Status</label>
                    <SelectField
                      value={violationDraft.paymentStatus}
                      onChange={(value) => setViolationDraft((current) => ({ ...current, paymentStatus: value as PaymentStatus }))}
                      options={[
                        { value: "Unpaid", label: "Unpaid" },
                        { value: "Paid", label: "Paid" },
                        { value: "Under Appeal", label: "Under Appeal" },
                      ]}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Legal Reference</label>
                    <input
                      value={violationDraft.legalReference}
                      onChange={(event) => setViolationDraft((current) => ({ ...current, legalReference: event.target.value }))}
                      className="h-12 w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 text-white outline-none placeholder:text-white/25"
                      placeholder="Traffic law article or legal reference"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.24em] text-white/35">Notes</label>
                    <textarea
                      value={violationDraft.notes}
                      onChange={(event) => setViolationDraft((current) => ({ ...current, notes: event.target.value }))}
                      className="min-h-[120px] w-full rounded-2xl border border-cyan-400/10 bg-[#09111A] px-4 py-4 text-sm leading-6 text-white outline-none placeholder:text-white/25"
                      placeholder="Officer remarks supporting the violation."
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmViolation}
                    className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-500 px-4 py-3 text-sm font-extrabold text-slate-950"
                  >
                    Confirm Violation
                  </button>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {selectedIncident.violations.length ? (
                  selectedIncident.violations.map((violation) => (
                    <div key={violation.id} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-white">{violation.type}</p>
                          <p className="mt-1 text-sm text-white/45">{violation.legalReference}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-cyan-200">{formatCurrency(violation.amount)}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/35">{violation.paymentStatus}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-white/60">{violation.notes}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/30">Confirmed {violation.confirmedAt}</p>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No violations confirmed yet" body="Use the management section above to issue the first officer violation for this case." />
                )}
              </div>
            </Panel>
          </div>
        ) : (
          <Panel title="Incident Detail" subtitle="Select a case from the command queue">
            <EmptyState title="No case selected" body="Choose an incident from the left queue to open the full officer case file." />
          </Panel>
        )}
      </div>
    </div>
  );
}
