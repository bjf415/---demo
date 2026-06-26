"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Heart,
  Scan,
  Share2,
  Briefcase,
  BarChart3,
  Sparkles,
  Menu,
  X,
  UserCog,
  UserCircle,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/auth-context";
import { ROUTE_PERMISSIONS } from "@/lib/auth/permissions";
import type { UserRole } from "@/types";
import type { LucideIcon } from "lucide-react";

const navItems: {
  href: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
  roles: UserRole[];
}[] = [
  {
    href: "/",
    label: "经营概览",
    icon: LayoutDashboard,
    roles: ROUTE_PERMISSIONS["/"],
  },
  {
    href: "/coaches",
    label: "教练管理",
    icon: UserCog,
    roles: ROUTE_PERMISSIONS["/coaches"],
  },
  {
    href: "/customers",
    label: "客户管理",
    icon: UserCircle,
    roles: ROUTE_PERMISSIONS["/customers"],
  },
  {
    href: "/lead-growth",
    label: "私域获客",
    icon: TrendingUp,
    roles: ROUTE_PERMISSIONS["/lead-growth"],
  },
  {
    href: "/pt-growth",
    label: "私教增长",
    icon: Users,
    roles: ROUTE_PERMISSIONS["/pt-growth"],
  },
  {
    href: "/member-care",
    label: "会员关怀",
    icon: Heart,
    roles: ROUTE_PERMISSIONS["/member-care"],
  },
  {
    href: "/body-growth",
    label: "体型成长 AI",
    icon: Scan,
    highlight: true,
    roles: ROUTE_PERMISSIONS["/body-growth"],
  },
  {
    href: "/referral-growth",
    label: "转介绍增长",
    icon: Share2,
    roles: ROUTE_PERMISSIONS["/referral-growth"],
  },
  {
    href: "/coach-workspace",
    label: "教练工作台",
    icon: Briefcase,
    roles: ROUTE_PERMISSIONS["/coach-workspace"],
  },
  {
    href: "/executive-dashboard",
    label: "经营驾驶舱",
    icon: BarChart3,
    roles: ROUTE_PERMISSIONS["/executive-dashboard"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  const NavContent = () => (
    <>
      <div className="flex h-16 items-center gap-3 border-b px-6">
        <div className="flex size-9 items-center justify-center rounded-lg gradient-primary">
          <Sparkles className="size-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight">易达AI私教</h1>
          <p className="text-[11px] text-muted-foreground">增长系统 Demo</p>
        </div>
      </div>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {visibleNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  item.highlight &&
                    !isActive &&
                    "border border-primary/20 bg-primary/5 text-primary"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
                {item.highlight && (
                  <span className="ml-auto rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                    NEW
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
      <div className="space-y-3 border-t p-4">
        {user && (
          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{user.name}</p>
              <Badge variant="secondary" className="text-[10px]">
                {user.roleLabel}
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {user.username}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={handleLogout}
            >
              <LogOut className="size-3.5" />
              退出登录
            </Button>
          </div>
        )}
        <div className="rounded-lg bg-muted/50 p-3">
          <p className="text-xs font-medium">AI 增长引擎</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            已为您分析 180 天经营数据
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
      </Button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-card transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <NavContent />
      </aside>
    </>
  );
}
