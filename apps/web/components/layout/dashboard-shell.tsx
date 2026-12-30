
import Sidebar from "./sidebar";
import Header from "./header";
import { Suspense } from "react";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Fixed-height sidebar */}
      <Suspense
        fallback={
          <div className="h-screen w-64 shrink-0 bg-[#101827]" />
        }
      >
        <Sidebar />
      </Suspense>

      {/* Main application area */}
      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header stays at the top */}
        <div className="shrink-0">
          <Header />
        </div>

        {/* Only main content scrolls */}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="min-h-full p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
