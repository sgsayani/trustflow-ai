
import Sidebar from "./sidebar";
import Header from "./header";
import { Suspense } from "react";
export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Suspense fallback={<div className="w-64 shrink-0 bg-slate-950" />}>
  <Sidebar />
</Suspense>
      

      <main className="min-w-0 flex-1">
        <Header />
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
