
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Bot,
  ShieldCheck,
  ClipboardList,
  Settings,
  Activity,
  Sparkles,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      { label: "Claims", href: "/claims", icon: FileText },
      { label: "Documents", href: "/documents", icon: FolderOpen },
      { label: "AI Agents", href: "/agents", icon: Bot },
      { label: "Policy Research", href: "/policies", icon: ClipboardList },
    ],
  },
  {
    title: "GOVERNANCE",
    items: [
      { label: "Compliance", href: "/compliance", icon: ShieldCheck },
      { label: "Audit Logs", href: "/audit-logs", icon: Activity },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-[#101827] text-slate-300">
      {/* Logo */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-slate-950">
          <Sparkles size={22} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white">
            TrustFlow AI
          </h1>
          <p className="text-xs text-slate-400">
            Intelligent Insurance Ops
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-500">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  (item.href !== "/" &&
                    pathname.startsWith(item.href + "/"));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? "bg-cyan-500/10 font-medium text-cyan-400"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="shrink-0 border-t border-slate-800 p-4">
        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
            pathname === "/settings"
              ? "bg-cyan-500/10 font-medium text-cyan-400"
              : "text-slate-400 hover:bg-slate-800 hover:text-white"
          }`}
        >
          <Settings size={18} />
          Settings
        </Link>

        <div className="mt-4 rounded-xl bg-slate-800/70 p-3">
          <p className="text-xs font-medium text-white">
            Privacy-first AI
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Human oversight enabled
          </p>
        </div>
      </div>
    </aside>
  );
}
