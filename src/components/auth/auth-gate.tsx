"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { canAccessRoute, getDefaultRoute } from "@/lib/auth/permissions";

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      加载中...
    </div>
  );
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!canAccessRoute(user.role, pathname)) {
      router.replace(getDefaultRoute(user.role));
    }
  }, [ready, user, pathname, router]);

  if (!ready || !user) {
    return <AuthLoading />;
  }

  if (!canAccessRoute(user.role, pathname)) {
    return <AuthLoading />;
  }

  return <>{children}</>;
}
