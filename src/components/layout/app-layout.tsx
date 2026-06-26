"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/context/auth-context";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppShell } from "./app-shell";

function MainShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <AppShell>{children}</AppShell>
    </AuthGate>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  return (
    <AuthProvider>
      {isLoginPage ? children : <MainShell>{children}</MainShell>}
    </AuthProvider>
  );
}
