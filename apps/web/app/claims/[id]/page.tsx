
import { notFound } from "next/navigation";
import Link from "next/link";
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
import { mockClaims } from "@/lib/mock-data/claims";
import {
  getMissingDocuments,
  getDocumentCompletion,
} from "@/lib/utils";

interface ClaimDetailsPageProps {
  params: Promise<{ id: string }>;
}

const statusStyles: Record<string, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  DOCUMENTS_PENDING: "bg-rose-50 text-rose-700",
  PROCESSING: "bg-cyan-50 text-cyan-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
};

const statusLabels: Record<string, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  DOCUMENTS_PENDING: "Documents Pending",
  PROCESSING: "Processing",
  COMPLETED: "Completed",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function ClaimDetailsPage({
  params,
}: ClaimDetailsPageProps) {
  const { id } = await params;

  const claim = mockClaims.find((item) => item.id === id);

  if (!claim) {
    notFound();
  }

  const missingDocuments = getMissingDocuments(claim);
  const documentCompletion = getDocumentCompletion(claim);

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
                {claim.id}
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[claim.status]}`}
              >
                {statusLabels[claim.status]}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Health insurance claim · Policy {claim.policyNumber}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
            <p className="text-xs text-slate-500">Claim Amount</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              ${claim.claimAmount.toLocaleString("en-US")}
            </p>
          </div>
        </div>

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
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customer.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Email Address</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customer.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Phone Number</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.customer.phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Policy Number</p>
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
                  <p className="text-xs text-slate-500">Hospital Name</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.hospital.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-medium text-slate-800">
                    <MapPin size={14} />
                    {claim.hospital.city}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Diagnosis</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.treatment.diagnosis}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Admission Date</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(claim.treatment.admissionDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Discharge Date</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(claim.treatment.dischargeDate)}
                  </p>
                </div>
              </div>
            </section>

            {/* Document checklist */}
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
                      Required claim documents
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  {documentCompletion}% complete
                </p>
              </div>

              <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-cyan-500"
                  style={{ width: `${documentCompletion}%` }}
                />
              </div>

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
                          {document.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {document.required ? "Required" : "Optional"}
                        </p>
                      </div>
                    </div>

                    {document.status === "SUBMITTED" ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={15} />
                        Submitted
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
                      {missingDocuments.length} required document(s) are
                      missing. Human review is required.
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
                  <p className="text-xs text-slate-500">Current Status</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {statusLabels[claim.status]}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Assigned Reviewer</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.assignedReviewer ?? "Not assigned"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Approved Amount</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {claim.approvedAmount === null
                      ? "Not determined"
                      : `$${claim.approvedAmount.toLocaleString("en-US")}`}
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
                      {formatDate(claim.submittedAt)}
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
                  ? `${missingDocuments.length} required document(s) need attention before the review can proceed.`
                  : "All required documents are marked as submitted in this demo record."}
              </p>

              <p className="mt-3 text-xs text-cyan-700">
                This is a rule-based demo indicator, not an actual AI assessment.
                A human reviewer must verify the claim.
              </p>
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
