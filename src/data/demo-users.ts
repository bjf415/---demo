import type { UserRole } from "@/types";
import { DEMO_COACH_BINDING } from "./demo-bindings";

export interface DemoUserRecord {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  coachId?: string;
}

export const DEMO_USERS: DemoUserRecord[] = [
  {
    id: "user-owner",
    username: "owner",
    password: "123456",
    name: "王店长",
    role: "owner",
    roleLabel: "店长",
  },
  {
    id: "user-coach",
    username: "coach",
    password: "123456",
    name: DEMO_COACH_BINDING.name,
    role: "coach",
    roleLabel: "教练",
    coachId: DEMO_COACH_BINDING.id,
  },
  {
    id: "user-marketing",
    username: "marketing",
    password: "123456",
    name: "陈运营",
    role: "marketing",
    roleLabel: "市场运营",
  },
  {
    id: "user-front",
    username: "front",
    password: "123456",
    name: "赵前台",
    role: "front_desk",
    roleLabel: "前台",
  },
];

export function findUserByCredentials(
  username: string,
  password: string
): DemoUserRecord | undefined {
  return DEMO_USERS.find(
    (u) => u.username === username.trim() && u.password === password
  );
}

export function findUserById(id: string): DemoUserRecord | undefined {
  return DEMO_USERS.find((u) => u.id === id);
}
