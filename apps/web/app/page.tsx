
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import StatsCard from "@/components/dashboard/stats-card";
import ClaimsChart from "@/components/dashboard/claims-chart";
import RecentClaims from "@/components/dashboard/recent-claims";
import AgentActivity from "@/components/dashboard/agent-activity";

export default function Home() {
  return (
    <DashboardShell>
      <div className="space-y-8">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good afternoon, Admin
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening with your insurance operations today.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            title="Total Claims"
            value="1,284"
            description="Demo metric · +12% vs last month"
            icon={FileText}
          />

          <StatsCard
            title="Under Review"
            value="248"
            description="Demo metric · Awaiting review"
            icon={Clock}
          />

          <StatsCard
            title="Processed"
            value="892"
            description="Demo metric · Processing completed"
            icon={CheckCircle2}
          />

          <StatsCard
            title="Pending Documents"
            value="144"
            description="Demo metric · Requires attention"
            icon={AlertCircle}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <ClaimsChart />
          </div>

          <AgentActivity />
        </div>

        <RecentClaims />

      </div>
    </DashboardShell>
  );
}
