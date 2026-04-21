import type React from "react";

export type PageKey = "overview" | "incidents" | "renewals" | "records" | "analytics" | "users";
export type UserRole = "Admin" | "Traffic Authority" | "EMS" | "Insurance";
export type Severity = "Low" | "Medium" | "High" | "Critical";
export type IncidentStatus =
  | "Pending Investigation"
  | "Approved"
  | "Rejected"
  | "Further Review"
  | "Redirected to Insurance"
  | "Resolved";
export type RenewalStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Additional Documents Requested"
  | "Re-Inspection Requested";
export type RenewalType = "Personal License Renewal" | "Vehicle Renewal";
export type VerificationStatus = "Verified" | "Needs Manual Check" | "Field Inspection Pending";
export type PaymentStatus = "Paid" | "Unpaid" | "Under Appeal";
export type UserStatus = "Active" | "Suspended";

export type SelectOption = { value: string; label: string };
export type ToastTone = "success" | "error";
export type ToastItem = { id: number; tone: ToastTone; text: string };

export type TimelineEntry = {
  time: string;
  title: string;
  detail: string;
};

export type EvidenceItem = {
  id: string;
  title: string;
  type: "Dashcam" | "Street Camera" | "Officer Photo" | "Witness Statement" | "Telemetry";
  source: string;
  status: "Verified" | "Pending Review" | "Flagged";
  note: string;
};

export type ViolationRecord = {
  id: string;
  type: string;
  amount: number;
  paymentStatus: PaymentStatus;
  legalReference: string;
  notes: string;
  confirmedAt: string;
};

export type Incident = {
  id: string;
  caseFileNo: string;
  district: string;
  location: string;
  zone: string;
  severity: Severity;
  status: IncidentStatus;
  occurredAt: string;
  reportedAt: string;
  sortTime: number;
  responseMinutes: number;
  summary: string;
  driver: {
    fullName: string;
    nationalId: string;
    phone: string;
    address: string;
    dateOfBirth: string;
    licenseNumber: string;
    licenseType: string;
    licenseExpiry: string;
    priorViolations: number;
    previousIncidents: number;
    riskBand: "Low" | "Medium" | "High";
  };
  vehicle: {
    plateNumber: string;
    vehicleType: string;
    brandModelYear: string;
    color: string;
    registrationNumber: string;
    chassisNumber: string;
    inspectionStatus: string;
  };
  incidentInfo: {
    collisionType: string;
    weather: string;
    roadCondition: string;
    casualties: string;
    patrolUnit: string;
    respondingOfficer: string;
    trafficFlowImpact: string;
  };
  evidence: EvidenceItem[];
  timeline: TimelineEntry[];
  aiFindings: {
    confidence: string;
    summary: string;
    bulletPoints: string[];
    recommendedAction: string;
  };
  insurance: {
    provider: string;
    policyNumber: string;
    policyStatus: string;
    claimReference: string;
    claimStatus: string;
    liabilityNote: string;
  };
  faultAnalysis: {
    probableResponsibleParty: string;
    confidence: string;
    reasons: string[];
  };
  reportDocument: {
    generatedAt: string;
    reportId: string;
    sections: string[];
  };
  officerNotes: string;
  violations: ViolationRecord[];
};

export type DocumentItem = {
  name: string;
  status: "Verified" | "Pending" | "Missing" | "Manual Check";
  note: string;
};

export type PersonalLicenseProfile = {
  fullName: string;
  nationalId: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  licenseNumber: string;
  licenseType: string;
  expiryDate: string;
  violationHistory: string;
  previousIncidents: string;
  medicalClearance: string;
};

export type VehicleRenewalProfile = {
  ownerFullName: string;
  ownerNationalId: string;
  plateNumber: string;
  vehicleType: string;
  brandModelYear: string;
  chassisNumber: string;
  registrationNumber: string;
  insuranceStatus: string;
  inspectionStatus: string;
  previousFines: string;
  violationHistory: string;
  ownershipVerification: string;
};

export type RenewalRequest = {
  id: string;
  type: RenewalType;
  status: RenewalStatus;
  priority: "Standard" | "Urgent";
  submittedAt: string;
  sortTime: number;
  verificationStatus: VerificationStatus;
  queueNote: string;
  officerNotes: string;
  submittedDocuments: DocumentItem[];
  personal?: PersonalLicenseProfile;
  vehicle?: VehicleRenewalProfile;
};

export type DriverRecord = {
  id: string;
  name: string;
  nationalId: string;
  plateNumber: string;
  city: string;
  riskScore: number;
  violations: number;
  licenseStatus: "Valid" | "Needs Review";
  renewalDue: string;
  lastIncidentId: string;
};

export type DashboardUser = {
  id: string;
  name: string;
  nationalId: string;
  username: string;
  role: UserRole;
  status: UserStatus;
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
};

export type Hotspot = {
  id: string;
  name: string;
  incidents: number;
  avgResponse: number;
  criticalShare: number;
  trend: "Rising" | "Stable" | "Improving";
  note: string;
  x: number;
  y: number;
};

export type NavItem = {
  key: PageKey;
  label: string;
  icon: React.ReactNode;
};
