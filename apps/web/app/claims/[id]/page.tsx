
"use client";

import { Suspense,useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  User,
  Building2,
  CalendarDays,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import { apiRequest } from "@/lib/api";
import DocumentUpload from "@/components/documents/document-upload";
// -------------------- TYPES --------------------

type ClaimStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "DOCUMENTS_PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "NEEDS_HUMAN_REVIEW";

interface ClaimDocument {
  id: string;
  fileName: string;
  documentType: string;
  status: string;
}

interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  hospitalName: string;
  hospitalCity: string | null;
  diagnosis: string;
  admissionDate: string | null;
  dischargeDate: string | null;
  claimAmount: number | string;
  approvedAmount: number | string | null;
  status: ClaimStatus;
  assignedReviewerId: string | null;
  documents: ClaimDocument[];
  createdAt: string;
  updatedAt: string;
}

// -------------------- CONSTANTS --------------------

const statusOptions: ClaimStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "DOCUMENTS_PENDING",
  "PROCESSING",
  "COMPLETED",
  "NEEDS_HUMAN_REVIEW",
];

const statusStyles: Record<ClaimStatus, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  DOCUMENTS_PENDING: "bg-rose-50 text-rose-700",
  PROCESSING: "bg-cyan-50 text-cyan-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  NEEDS_HUMAN_REVIEW: "bg-purple-50 text-purple-700",
};

const statusLabels: Record<ClaimStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  DOCUMENTS_PENDING: "Documents Pending",
  PROCESSING: "Processing",
  COMPLETED: "Completed",
  NEEDS_HUMAN_REVIEW: "Needs Human Review",
};

// -------------------- HELPERS --------------------

function formatDate(date: string | null) {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatAmount(amount: number | string | null) {
  if (amount === null) return "Not determined";

  return `$${Number(amount).toLocaleString("en-US")}`;
}

// -------------------- PAGE COMPONENT --------------------

function ClaimDetailsContent()  {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const organizationId = process.env.NEXT_PUBLIC_ORGANIZATION_ID;

  const [claim, setClaim] = useState<Claim | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState(false);

  // -------------------- FETCH CLAIM --------------------

  useEffect(() => {
    async function fetchClaim() {
      try {
        setLoading(true);
        setError("");

        if (!organizationId) {
          throw new Error("Organization configuration is missing.");
        }

        const data = await apiRequest<Claim>(
          `/claims/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(
            organizationId
          )}`
        );

        setClaim(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load claim details."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchClaim();
    }
  }, [id, organizationId]);

  // -------------------- UPDATE CLAIM STATUS --------------------

  const handleStatusChange = async (newStatus: ClaimStatus) => {
    if (!claim || !organizationId) return;

    if (newStatus === claim.status) return;

    setUpdatingStatus(true);
    setStatusError("");
    setStatusSuccess(false);

    try {
      const updatedClaim = await apiRequest<Claim>(
        `/claims/${encodeURIComponent(
          claim.id
        )}/status?organizationId=${encodeURIComponent(organizationId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      setClaim((previous) =>
        previous
          ? {
              ...previous,
              status: updatedClaim.status,
              updatedAt: updatedClaim.updatedAt,
            }
          : previous
      );

      setStatusSuccess(true);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : "Failed to update claim status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // -------------------- LOADING STATE --------------------

  if (loading) {
    return (
      <DashboardShell>
        <div className="rounded-xl border bg-white p-12 text-center text-slate-500">
          Loading claim details...
        </div>
      </DashboardShell>
    );
  }

  // -------------------- ERROR STATE --------------------

  if (error || !claim) {
    return (
      <DashboardShell>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
          <AlertTriangle
            className="mx-auto mb-3 text-rose-600"
            size={28}
          />

          <h2 className="font-semibold text-rose-800">
            Claim not found
          </h2>

          <p className="mt-2 text-sm text-rose-700">
            {error || "This claim could not be found."}
          </p>

          <Link
            href="/claims"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-700"
          >
            <ArrowLeft size={16} />
            Back to Claims
          </Link>
        </div>
      </DashboardShell>
    );
  }

  // -------------------- DOCUMENT CALCULATIONS --------------------

  const missingDocuments = claim.documents.filter(
    (document) => document.status === "MISSING"
  );

  const submittedDocuments = claim.documents.filter(
    (document) =>
      document.status === "SUBMITTED" ||
      document.status === "VERIFIED"
  ).length;

  const documentCompletion =
    claim.documents.length === 0
      ? 0
      : Math.round(
          (submittedDocuments / claim.documents.length) * 100
        );

  // -------------------- UI --------------------

  return (
    <DashboardShell>
      <div className="space-y-7">

        {/* Back navigation */}

        <Link
          href="/claims"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700"
        >
          <ArrowLeft size={17} />
          Back to Claims
        </Link>

        {/* Claim heading */}

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                {claim.claimNumber}
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusStyles[claim.status]
                }`}
              >
                {statusLabels[claim.status]}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Health insurance claim · Policy {claim.policyNumber}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
            <p className="text-xs text-slate-500">
              Claim Amount
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {formatAmount(claim.claimAmount)}
            </p>
          </div>
        </div>

        {/* Status management */}

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Claim Status Management
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update the claim workflow status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={claim.status}
                onChange={(event) =>
                  handleStatusChange(event.target.value as ClaimStatus)
                }
                disabled={updatingStatus}
                className="min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>

              {updatingStatus && (
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={15} />
                  Updating...
                </span>
              )}

              {statusSuccess && !updatingStatus && (
                <span className="flex items-center gap-2 text-sm font-medium text-emerald-600">
                  <CheckCircle2 size={16} />
                  Status saved
                </span>
              )}
            </div>
          </div>

          {statusError && (
            <p className="mt-3 text-sm text-rose-600">
              {statusError}
            </p>
          )}
        </section>

        {/* Main content */}

        <div className="grid gap-6 xl:grid-cols-3">

          {/* Left column */}

          <div className="space-y-6 xl:col-span-2">

            {/* Customer information */}

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-cyan-50 p-2 text-cyan-600">
                  <User size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Customer Information
                  </h2>

                  <p className="text-xs text-slate-500">
                    Policyholder details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">
                    Full Name
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customerName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Email Address
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customerEmail || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Phone Number
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customerPhone || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Policy Number
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.policyNumber}
                  </p>
                </div>
              </div>
            </section>

            {/* Hospital information */}

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                  <Building2 size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Hospital & Treatment
                  </h2>

                  <p className="text-xs text-slate-500">
                    Medical admission details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">
                    Hospital Name
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.hospitalName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Location
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-medium text-slate-800">
                    <MapPin size={14} />
                    {claim.hospitalCity || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Diagnosis
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.diagnosis}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Admission Date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(claim.admissionDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Discharge Date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(claim.dischargeDate)}
                  </p>
                </div>
              </div>
            </section>

            {/* Document checklist */}
<DocumentUpload
  claimId={claim.id}
  onUploaded={(document) => {
    setClaim((previous) =>
      previous
        ? {
            ...previous,
            documents: [document, ...previous.documents],
          }
        : previous
    );
  }}
/>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-cyan-50 p-2 text-cyan-600">
                    <FileText size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Document Checklist
                    </h2>

                    <p className="text-xs text-slate-500">
                      Uploaded claim documents
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  {documentCompletion}% complete
                </p>
              </div>

              <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-cyan-500 transition-all"
                  style={{ width: `${documentCompletion}%` }}
                />
              </div>

              {claim.documents.length === 0 ? (
                <p className="py-5 text-center text-sm text-slate-500">
                  No documents uploaded yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {claim.documents.map((document) => (
                    <div
                      key={document.id}
                      className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <FileText
                          size={18}
                          className="text-slate-400"
                        />

                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {document.fileName}
                          </p>

                          <p className="text-xs text-slate-400">
                            {document.documentType.replaceAll("_", " ")}
                          </p>
                        </div>
                      </div>

                      {document.status === "SUBMITTED" ||
                      document.status === "VERIFIED" ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                          <CheckCircle2 size={15} />
                          {document.status === "VERIFIED"
                            ? "Verified"
                            : "Submitted"}
                        </span>
                      ) : document.status === "MISSING" ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-rose-600">
                          <AlertTriangle size={15} />
                          Missing
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                          <Clock size={15} />
                          Verifying
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {missingDocuments.length > 0 && (
                <div className="mt-5 flex gap-3 rounded-lg border border-rose-100 bg-rose-50 p-4">
                  <AlertTriangle
                    size={19}
                    className="shrink-0 text-rose-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-rose-800">
                      Missing documents detected
                    </p>

                    <p className="mt-1 text-xs text-rose-700">
                      {missingDocuments.length} document(s) need attention.
                      Human review is required.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right column */}

          <div className="space-y-6">

            {/* Review summary */}

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <ShieldCheck size={21} className="text-cyan-600" />

                <h2 className="font-semibold text-slate-900">
                  Review Summary
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Current Status
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {statusLabels[claim.status]}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Assigned Reviewer
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.assignedReviewerId || "Not assigned"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Approved Amount
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatAmount(claim.approvedAmount)}
                  </p>
                </div>
              </div>
            </section>

            {/* Claim timeline */}

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <CalendarDays size={20} className="text-cyan-600" />

                <h2 className="font-semibold text-slate-900">
                  Claim Timeline
                </h2>
              </div>

              <div className="space-y-5">
                <div className="flex gap-3">
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-emerald-600"
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Claim Submitted
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(claim.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Clock
                    size={18}
                    className="shrink-0 text-cyan-600"
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Last Updated
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(claim.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* AI assistance */}

            <section className="rounded-xl border border-cyan-100 bg-cyan-50 p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck size={19} className="text-cyan-700" />

                <h2 className="text-sm font-semibold text-cyan-900">
                  TrustFlow AI Insights
                </h2>
              </div>

              <p className="mt-3 text-sm text-cyan-800">
                {missingDocuments.length > 0
                  ? `${missingDocuments.length} document(s) need attention.`
                  : claim.documents.length === 0
                    ? "No documents have been uploaded for this claim yet."
                    : "Uploaded documents are available for review."}
              </p>

              <p className="mt-3 text-xs text-cyan-700">
                These are database-based indicators, not an AI assessment.
                A human reviewer must verify the claim.
              </p>
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}


export default function ClaimDetailsPage() {
  return (
    <Suspense
      fallback={
        <DashboardShell>
          <div className="rounded-xl border bg-white p-12 text-center text-slate-500">
            Loading claim details...
          </div>
        </DashboardShell>
      }
    >
      <ClaimDetailsContent />
    </Suspense>
  );
}
