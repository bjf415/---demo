"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { DataProvider } from "@/context/data-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <DataProvider>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="lg:pl-64">
          <div className="mx-auto max-w-[1400px] p-4 pt-16 lg:p-8 lg:pt-8">
            {children}
          </div>
        </main>
      </div>
    </DataProvider>
  );
}
