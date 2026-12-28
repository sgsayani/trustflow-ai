
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import { apiRequest } from "@/lib/api";

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  details: {
    previousStatus?: string;
    newStatus?: string;
  } | null;
  organizationId: string;
  actor: {
    id: string;
    name: string;
    email: string;
  } | null;
  createdAt: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  const organizationId = process.env.NEXT_PUBLIC_ORGANIZATION_ID;

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      if (!organizationId) {
        throw new Error("Organization configuration is missing.");
      }

      const data = await apiRequest<AuditLog[]>(
        `/audit-logs?organizationId=${encodeURIComponent(organizationId)}`
      );

      setLogs(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs =
    filter === "ALL"
      ? logs
      : logs.filter((log) => log.action === filter);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <DashboardShell>
      <div className="space-y-7">

        {/* Page heading */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-cyan-600" size={25} />
              <h1 className="text-2xl font-bold text-slate-900">
                Audit Logs
              </h1>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Track and review important activities across TrustFlow AI.
            </p>
          </div>

          <button
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Summary */}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Activities</p>
              <Activity className="text-cyan-600" size={20} />
            </div>

            <p className="mt-3 text-3xl font-bold text-slate-900">
              {logs.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Claim Updates</p>
              <FileText className="text-violet-600" size={20} />
            </div>

            <p className="mt-3 text-3xl font-bold text-slate-900">
              {logs.filter((log) => log.entityType === "CLAIM").length}
            </p>
          </div>
        </div>

        {/* Activity history */}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest recorded system activities
              </p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Activities</option>
              <option value="CLAIM_STATUS_UPDATED">
                Claim Status Updated
              </option>
            </select>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading audit logs...
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 p-8 text-sm text-rose-600">
              <AlertCircle size={20} />
              {error}
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <Activity className="mx-auto mb-3 text-slate-300" size={32} />
              <p className="font-medium text-slate-700">
                No audit activities found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Activities will appear here when claims are updated.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex gap-3">
                    <div className="rounded-lg bg-cyan-50 p-2.5 text-cyan-600">
                      <CheckCircle2 size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {log.action.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {log.entityType} · {log.entityId}
                      </p>

                      {log.details && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                          {log.details.previousStatus && (
                            <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">
                              {log.details.previousStatus.replaceAll("_", " ")}
                            </span>
                          )}

                          {log.details.newStatus && (
                            <>
                              <span className="text-slate-400">→</span>
                              <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
                                {log.details.newStatus.replaceAll("_", " ")}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        Performed by: {log.actor?.name || "System / Not assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
                    <Clock size={14} />
                    {formatDate(log.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </DashboardShell>
  );
}
