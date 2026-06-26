import type { AuthUser, Member } from "@/types";
import { useAuth } from "@/context/auth-context";
import { useData } from "@/context/data-context";

/** 按登录用户角色过滤可见客户列表 */
export function scopeMembersForUser(
  members: Member[],
  user: AuthUser | null
): Member[] {
  if (!user) return [];
  if (user.role === "coach" && user.coachId) {
    return members.filter((m) => m.coachId === user.coachId);
  }
  return members;
}

/** 判断用户是否有权查看/编辑该客户 */
export function canAccessMember(
  user: AuthUser | null,
  member: Member | undefined
): boolean {
  if (!member || !user) return false;
  if (user.role === "coach" && user.coachId) {
    return member.coachId === user.coachId;
  }
  return true;
}

/** 当前登录用户可见的客户列表（与各业务页统一数据源） */
export function useScopedMembers(): Member[] {
  const { user } = useAuth();
  const { members } = useData();
  return scopeMembersForUser(members, user);
}
