
import { LucideIcon, TrendingUp } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function StatsCard({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-lg bg-cyan-50 p-2 text-cyan-600">
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </h3>

      <div className="mt-3 flex items-center gap-2">
        <TrendingUp size={15} className="text-emerald-600" />
        <p className="text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}
