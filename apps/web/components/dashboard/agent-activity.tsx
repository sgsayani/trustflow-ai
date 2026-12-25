
import { Bot, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";

const activities = [
  {
    name: "Document Intelligence Agent",
    task: "Document classification completed",
    time: "2 minutes ago",
    icon: CheckCircle2,
    color: "text-emerald-600",
  },
  {
    name: "Policy Research Agent",
    task: "Policy coverage analysis completed",
    time: "8 minutes ago",
    icon: ShieldCheck,
    color: "text-cyan-600",
  },
  {
    name: "Compliance Agent",
    task: "Compliance verification in progress",
    time: "12 minutes ago",
    icon: Clock3,
    color: "text-amber-600",
  },
];

export default function AgentActivity() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <Bot size={20} className="text-cyan-600" />
        <h2 className="font-semibold text-slate-900">AI Agent Activity</h2>
      </div>

      <div className="space-y-5">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div key={activity.name} className="flex gap-3">
              <div className={`mt-1 ${activity.color}`}>
                <Icon size={19} />
              </div>

              <div>
                <p className="text-sm font-medium text-slate-800">
                  {activity.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activity.task}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
