
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  FileText,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import { apiRequest } from "@/lib/api";

type ClaimStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "DOCUMENTS_PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "NEEDS_HUMAN_REVIEW";

interface ClaimDocument {
  id: string;
  status: string;
}

interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  customerName: string;
  customerEmail: string | null;
  hospitalName: string;
  claimAmount: number | string;
  status: ClaimStatus;
  documents: ClaimDocument[];
  createdAt: string;
}

const statusStyles: Record<string, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  DOCUMENTS_PENDING: "bg-rose-50 text-rose-700",
  PROCESSING: "bg-cyan-50 text-cyan-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  NEEDS_HUMAN_REVIEW: "bg-purple-50 text-purple-700",
};

const statusLabels: Record<string, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  DOCUMENTS_PENDING: "Documents Pending",
  PROCESSING: "Processing",
  COMPLETED: "Completed",
  NEEDS_HUMAN_REVIEW: "Needs Human Review",
};

export default function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchClaims() {
      try {
        const organizationId =
          process.env.NEXT_PUBLIC_ORGANIZATION_ID;

        if (!organizationId) {
          throw new Error("Organization configuration is missing.");
        }

        const data = await apiRequest<Claim[]>(
          `/claims?organizationId=${encodeURIComponent(organizationId)}`
        );

        setClaims(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load claims."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchClaims();
  }, []);

  const filteredClaims = useMemo(() => {
    return claims.filter((claim) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        claim.claimNumber.toLowerCase().includes(searchText) ||
        claim.customerName.toLowerCase().includes(searchText) ||
        claim.policyNumber.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        claim.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  const totalClaims = claims.length;

  const underReview = claims.filter(
    (claim) => claim.status === "UNDER_REVIEW"
  ).length;

  const documentsPending = claims.filter(
    (claim) =>
      claim.status === "DOCUMENTS_PENDING" ||
      claim.documents.some((doc) => doc.status === "MISSING")
  ).length;

  const processing = claims.filter(
    (claim) => claim.status === "PROCESSING"
  ).length;

  const summaryCards = [
    {
      title: "Total Claims",
      value: totalClaims,
      icon: FileText,
      color: "text-cyan-600",
    },
    {
      title: "Under Review",
      value: underReview,
      icon: Clock,
      color: "text-amber-600",
    },
    {
      title: "Missing Documents",
      value: documentsPending,
      icon: AlertCircle,
      color: "text-rose-600",
    },
    {
      title: "Processing",
      value: processing,
      icon: CheckCircle2,
      color: "text-emerald-600",
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Claims Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and monitor health insurance claims.
            </p>
          </div>

          <Link
            href="/claims/new"
            className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
          >
            <Plus size={18} />
            Create New Claim
          </Link>
        </div>

        {/* Summary cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? "—" : item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Claims table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                All Claims
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search and manage submitted claims.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={17} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search claims..."
                  className="w-full bg-transparent text-sm outline-none sm:w-48"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="DOCUMENTS_PENDING">Documents Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="COMPLETED">Completed</option>
                <option value="NEEDS_HUMAN_REVIEW">Needs Human Review</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Claim ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Policy Number</th>
                  <th className="px-5 py-4">Claim Amount</th>
                  <th className="px-5 py-4">Documents</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                      Loading claims...
                    </td>
                  </tr>
                ) : filteredClaims.map((claim) => {
                  const missingDocuments = claim.documents.filter(
                    (doc) => doc.status === "MISSING"
                  );

                  return (
                    <tr
                      key={claim.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-cyan-700">
                        <Link
                          href={`/claims/${claim.id}`}
                          className="hover:underline"
                        >
                          {claim.claimNumber}
                        </Link>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {claim.customerName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {claim.customerEmail || "No email provided"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {claim.policyNumber}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                        ${Number(claim.claimAmount).toLocaleString("en-US")}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {missingDocuments.length > 0 ? (
                          <span className="text-xs font-medium text-rose-600">
                            {missingDocuments.length} Missing
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-emerald-600">
                            {claim.documents.length > 0
                              ? "Complete"
                              : "Not uploaded"}
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[claim.status] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {statusLabels[claim.status] ?? claim.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {!loading && filteredClaims.length === 0 && !error && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No claims found. Try changing your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Showing {filteredClaims.length} of {totalClaims} claims · Live database records
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
