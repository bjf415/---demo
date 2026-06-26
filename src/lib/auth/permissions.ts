import type { UserRole } from "@/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "店长",
  coach: "教练",
  marketing: "市场运营",
  front_desk: "前台",
};

/** 路由 → 可访问角色 */
export const ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  "/": ["owner"],
  "/coaches": ["owner"],
  "/customers": ["owner", "coach", "front_desk"],
  "/lead-growth": ["owner", "marketing", "front_desk"],
  "/pt-growth": ["owner", "coach"],
  "/member-care": ["owner", "coach"],
  "/body-growth": ["owner", "coach", "marketing"],
  "/referral-growth": ["owner", "marketing"],
  "/coach-workspace": ["owner", "coach"],
  "/executive-dashboard": ["owner"],
};

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname === "/login") return true;

  const matched = Object.entries(ROUTE_PERMISSIONS).find(
    ([route]) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!matched) return true;
  return matched[1].includes(role);
}

export function getDefaultRoute(role: UserRole): string {
  switch (role) {
    case "coach":
      return "/coach-workspace";
    case "marketing":
      return "/lead-growth";
    case "front_desk":
      return "/customers";
    default:
      return "/";
  }
}

export function getNavItemsForRole(role: UserRole): string[] {
  return Object.entries(ROUTE_PERMISSIONS)
    .filter(([, roles]) => roles.includes(role))
    .map(([route]) => route);
}
