"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, FileBadge, Shield } from "lucide-react";
import type { RenewalRequest, RenewalStatus, ToastTone } from "@/lib/dashboard/types";
import { cn, getDocumentTone, matchesQuery } from "@/lib/dashboard/utils";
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

function RenewalApplicantSummary({ request }: { request: RenewalRequest }) {
  if (request.type === "Personal License Renewal" && request.personal) {
    return (
      <DetailList
        items={[
          { label: "Full Name", value: request.personal.fullName },
          { label: "National ID", value: request.personal.nationalId },
          { label: "Phone", value: request.personal.phone },
          { label: "Address", value: request.personal.address },
          { label: "Date of Birth", value: request.personal.dateOfBirth },
          { label: "License Number", value: request.personal.licenseNumber },
          { label: "License Type", value: request.personal.licenseType },
          { label: "Expiry Date", value: request.personal.expiryDate },
          { label: "Violation History", value: request.personal.violationHistory },
          { label: "Previous Incidents", value: request.personal.previousIncidents },
          { label: "Medical Clearance", value: request.personal.medicalClearance },
          { label: "Verification Status", value: request.verificationStatus },
        ]}
      />
    );
  }

  if (request.vehicle) {
    return (
      <DetailList
        items={[
          { label: "Owner Full Name", value: request.vehicle.ownerFullName },
          { label: "Owner National ID", value: request.vehicle.ownerNationalId },
          { label: "Plate Number", value: request.vehicle.plateNumber },
          { label: "Vehicle Type", value: request.vehicle.vehicleType },
          { label: "Brand / Model / Year", value: request.vehicle.brandModelYear },
          { label: "Chassis Number", value: request.vehicle.chassisNumber },
          { label: "Registration Number", value: request.vehicle.registrationNumber },
          { label: "Insurance Status", value: request.vehicle.insuranceStatus },
          { label: "Inspection Status", value: request.vehicle.inspectionStatus },
          { label: "Previous Fines", value: request.vehicle.previousFines },
          { label: "Violation History", value: request.vehicle.violationHistory },
          { label: "Ownership Verification", value: request.vehicle.ownershipVerification },
        ]}
      />
    );
  }

  return null;
}

type RenewalsPageProps = {
  renewals: RenewalRequest[];
  globalQuery: string;
  onQueryChange: (value: string) => void;
  onUpdateRenewalStatus: (id: string, status: RenewalStatus) => void;
  onUpdateRenewalNotes: (id: string, notes: string) => void;
  onToast: (tone: ToastTone, text: string) => void;
};

export function RenewalsPage({
  renewals,
  globalQuery,
  onQueryChange,
  onUpdateRenewalStatus,
  onUpdateRenewalNotes,
  onToast,
}: RenewalsPageProps) {
  const query = useDeferredValue(globalQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const filteredRenewals = useMemo(() => {
    const items = renewals
      .filter((item) =>
        matchesQuery(
          [
            item.id,
            item.type,
            item.personal?.fullName,
            item.personal?.nationalId,
            item.personal?.licenseNumber,
            item.vehicle?.ownerFullName,
            item.vehicle?.ownerNationalId,
            item.vehicle?.plateNumber,
            item.vehicle?.registrationNumber,
          ],
          query
        )
      )
      .filter((item) => (statusFilter === "all" ? true : item.status === statusFilter))
      .filter((item) => (typeFilter === "all" ? true : item.type === typeFilter));

    return [...items].sort((left, right) => {
      if (sortBy === "priority") return Number(right.priority === "Urgent") - Number(left.priority === "Urgent");
      return right.sortTime - left.sortTime;
    });
  }, [query, renewals, sortBy, statusFilter, typeFilter]);

  const [selectedRequestId, setSelectedRequestId] = useState(renewals[0]?.id ?? "");
  const selectedRequest = filteredRenewals.find((item) => item.id === selectedRequestId) ?? filteredRenewals[0];

  const handleRenewalAction = (status: RenewalStatus) => {
    if (!selectedRequest) return;
    onUpdateRenewalStatus(selectedRequest.id, status);
    onToast("success", `${selectedRequest.id} moved to ${status}.`);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Renewal Requests" value={`${filteredRenewals.length}`} helper="Applications in current review" icon={<FileBadge size={20} />} />
        <StatCard title="Urgent Files" value={`${filteredRenewals.filter((item) => item.priority === "Urgent").length}`} helper="Priority handling requested" icon={<AlertTriangle size={20} />} />
        <StatCard title="Verified Files" value={`${filteredRenewals.filter((item) => item.verificationStatus === "Verified").length}`} helper="Ready for officer decision" icon={<BadgeCheck size={20} />} />
        <StatCard title="Manual Checks" value={`${filteredRenewals.filter((item) => item.verificationStatus !== "Verified").length}`} helper="Need extra human validation" icon={<Shield size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
        <Panel title="Renewal Review Queue" subtitle="Personal license and vehicle renewal applications">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr_0.9fr_0.8fr]">
            <SearchField value={globalQuery} onChange={onQueryChange} placeholder="Search request ID, applicant, plate, or registration number..." />
            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "Pending", label: "Pending" },
                { value: "Approved", label: "Approved" },
                { value: "Rejected", label: "Rejected" },
                { value: "Additional Documents Requested", label: "Additional documents" },
                { value: "Re-Inspection Requested", label: "Re-inspection" },
              ]}
            />
            <SelectField
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                { value: "all", label: "All request types" },
                { value: "Personal License Renewal", label: "Personal license" },
                { value: "Vehicle Renewal", label: "Vehicle renewal" },
              ]}
            />
            <SortField
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "priority", label: "Urgent first" },
              ]}
            />
          </div>

          <div className="mt-5 space-y-3">
            {filteredRenewals.length ? (
              filteredRenewals.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRequestId(item.id)}
                  className={cn(
                    "w-full rounded-3xl border p-5 text-left transition",
                    selectedRequest?.id === item.id
                      ? "border-cyan-400/30 bg-cyan-400/[0.08]"
                      : "border-cyan-400/10 bg-white/[0.03] hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-white">{item.id}</p>
                        <StatusBadge value={item.status} />
                      </div>
                      <p className="mt-2 text-sm text-white/50">
                        {item.type} - {item.submittedAt}
                      </p>
                    </div>
                    <div className="grid min-w-[180px] grid-cols-2 gap-3">
                      <MetricChip label="Priority" value={item.priority} />
                      <MetricChip label="Verification" value={item.verificationStatus} />
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-white/65">{item.queueNote}</p>
                </button>
              ))
            ) : (
              <EmptyState title="No renewal requests found" body="Try a different applicant, plate number, or status filter." />
            )}
          </div>
        </Panel>

        {selectedRequest ? (
          <div className="space-y-6">
            <Panel title={`Applicant Review ${selectedRequest.id}`} subtitle="All data needed before approval or rejection">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-black text-white">{selectedRequest.type}</p>
                    <StatusBadge value={selectedRequest.status} />
                  </div>
                  <p className="mt-2 text-sm text-white/50">
                    Submitted {selectedRequest.submittedAt} - {selectedRequest.priority} priority
                  </p>
                </div>
                <div className="grid min-w-[220px] grid-cols-2 gap-3">
                  <MetricChip label="Verification" value={selectedRequest.verificationStatus} />
                  <MetricChip label="Documents" value={`${selectedRequest.submittedDocuments.length}`} />
                  <MetricChip label="Queue Note" value={selectedRequest.priority} />
                  <MetricChip label="Request ID" value={selectedRequest.id} />
                </div>
              </div>
            </Panel>

            <Panel
              title={selectedRequest.type === "Personal License Renewal" ? "Personal License Renewal Details" : "Vehicle Renewal Details"}
              subtitle="Officer validation view before final decision"
            >
              <RenewalApplicantSummary request={selectedRequest} />
            </Panel>

            <Panel title="Submitted Documents" subtitle="Verification-quality view of all uploaded applicant documents">
              <div className="space-y-3">
                {selectedRequest.submittedDocuments.map((document) => (
                  <div key={document.name} className="rounded-2xl border border-cyan-400/10 bg-[#09111A] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-white">{document.name}</p>
                        <p className="mt-2 text-sm leading-6 text-white/55">{document.note}</p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]",
                          getDocumentTone(document.status)
                        )}
                      >
                        {document.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
              <Panel title="Officer Notes" subtitle="Decision rationale and compliance comments">
                <textarea
                  value={selectedRequest.officerNotes}
                  onChange={(event) => onUpdateRenewalNotes(selectedRequest.id, event.target.value)}
                  className="min-h-[180px] w-full rounded-3xl border border-cyan-400/10 bg-[#09111A] px-4 py-4 text-sm leading-6 text-white outline-none placeholder:text-white/25"
                  placeholder="Write approval reasoning, rejection basis, missing evidence, or re-inspection requirements."
                />
              </Panel>

              <Panel title="Decision Buttons" subtitle="Officer actions based on applicant type and review outcome">
                <div className="grid gap-3 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleRenewalAction("Approved")}
                    className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/15"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRenewalAction("Rejected")}
                    className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-200 transition hover:bg-rose-500/15"
                  >
                    Reject
                  </button>
                  {selectedRequest.type === "Personal License Renewal" ? (
                    <button
                      type="button"
                      onClick={() => handleRenewalAction("Additional Documents Requested")}
                      className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-400/15 md:col-span-2"
                    >
                      Request Additional Documents
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRenewalAction("Re-Inspection Requested")}
                      className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-400/15 md:col-span-2"
                    >
                      Request Re-Inspection
                    </button>
                  )}
                </div>
              </Panel>
            </div>
          </div>
        ) : (
          <Panel title="Renewal Detail" subtitle="Select a request from the review queue">
            <EmptyState title="No request selected" body="Choose a personal license or vehicle renewal file to inspect the full applicant dossier." />
          </Panel>
        )}
      </div>
    </div>
  );
}
