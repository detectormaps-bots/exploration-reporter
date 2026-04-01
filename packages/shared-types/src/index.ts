// Core domain types for the Exploration Reporter platform

export type BillingPlan = "trial" | "standard" | "enterprise";
export type ProjectStatus = "draft" | "active" | "archived";
export type FileType = "prior_report" | "csv" | "logo" | "template" | "guidance";
export type ParsedStatus = "pending" | "parsed" | "failed";
export type JobStatus = "queued" | "running" | "qa_review" | "complete" | "failed";
export type ModelProfile = "economy" | "balanced" | "premium";
export type SectionStatus = "pending" | "generated" | "flagged" | "approved";
export type ReportType = "annual" | "activity" | "relinquishment";

export type Jurisdiction = "qld" | "wa" | "nsw" | "sa" | "nt" | "vic";

export type Company = {
  id: string;
  name: string;
  logoFileId?: string;
  defaultTemplateId?: string;
  billingPlan: BillingPlan;
};

export type Project = {
  id: string;
  companyId: string;
  name: string;
  tenementId: string;
  jurisdiction: Jurisdiction;
  reportType: ReportType;
  commodity?: string;
  region?: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type UploadedFile = {
  id: string;
  projectId: string;
  fileType: FileType;
  originalName: string;
  storagePath: string;
  parsedStatus: ParsedStatus;
  createdAt: string;
};

export type ReportJob = {
  id: string;
  projectId: string;
  templateId?: string;
  status: JobStatus;
  modelProfile: ModelProfile;
  estimatedCostCents?: number;
  actualCostCents?: number;
  outputDocxFileId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ReportSection = {
  id: string;
  reportJobId: string;
  key: string;
  title: string;
  status: SectionStatus;
  contentMarkdown?: string;
  provenanceJson?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

// CSV work summary output shape
export type CsvWorkSummary = {
  projectId: string;
  tenementId: string;
  reportingPeriod: {
    start: string;
    end: string;
  };
  workSummary: Record<string, number>;
  notableResults: string[];
  narrativePoints: string[];
  dataQualityFlags: string[];
};

// Report outline shape
export type ReportOutlineSection = {
  key: string;
  title: string;
  required: boolean;
  requiredSources: string[];
  warnings: string[];
};

export type ReportOutline = {
  reportType: ReportType;
  jurisdiction: Jurisdiction;
  sections: ReportOutlineSection[];
};

// Section draft shape
export type SectionDraft = {
  key: string;
  title: string;
  prose: string;
  structuredMetricsUsed: string[];
  evidenceNotes: string[];
  warnings: string[];
};

// Critique result shape
export type CritiqueIssue = {
  severity: "error" | "warning" | "info";
  type: string;
  message: string;
};

export type CritiqueResult = {
  passed: boolean;
  issues: CritiqueIssue[];
  suggestedRevision?: string;
};
