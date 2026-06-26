"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { format } from "date-fns";
import type { Coach, Member } from "@/types";
import { coaches as initialCoaches, members as initialMembers } from "@/data/mock-data";
import { DEMO_COACH_BINDING } from "@/data/demo-bindings";
import {
  buildGymProfile,
  buildPersonalProfile,
  normalizeMember,
} from "@/lib/member-profile";

function syncDemoCoachName(coaches: Coach[]): Coach[] {
  return coaches.map((c) =>
    c.id === DEMO_COACH_BINDING.id
      ? { ...c, name: DEMO_COACH_BINDING.name }
      : c
  );
}

const COACHES_KEY = "yida-coaches-v2";
const MEMBERS_KEY = "yida-members-v3";

type MemberInput = Omit<
  Member,
  | "id"
  | "bodyMetrics"
  | "trainingRecords"
  | "courseRecords"
  | "avatar"
  | "personalProfile"
  | "gymProfile"
> & {
  avatar?: string;
  height: number;
  weight: number;
  bodyFat: number;
  muscleMass: number;
};

type CoachInput = Omit<Coach, "id" | "avatar"> & { avatar?: string };

interface DataContextValue {
  coaches: Coach[];
  members: Member[];
  ready: boolean;
  addCoach: (data: CoachInput) => Coach;
  updateCoach: (id: string, data: CoachInput) => void;
  deleteCoach: (id: string) => boolean;
  addMember: (data: MemberInput) => Member;
  updateMember: (id: string, data: MemberInput) => void;
  getCoachById: (id: string) => Coach | undefined;
  getMemberById: (id: string) => Member | undefined;
  getCoachRanking: () => Coach[];
}

const DataContext = createContext<DataContextValue | null>(null);

function isCoachArray(data: unknown): data is Coach[] {
  return (
    Array.isArray(data) &&
    data.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        typeof c.revenue === "number"
    )
  );
}

function isMemberArray(data: unknown): data is Member[] {
  return (
    Array.isArray(data) &&
    data.every(
      (m) =>
        m &&
        typeof m.id === "string" &&
        typeof m.name === "string" &&
        m.bodyMetrics &&
        typeof m.bodyMetrics.height === "number"
    )
  );
}

function loadFromStorage<T>(
  key: string,
  fallback: T,
  validator: (data: unknown) => data is T
): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validator(parsed)) return parsed;
    localStorage.removeItem(key);
    return fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

function calcBmi(weight: number, height: number): number {
  return Math.round((weight / ((height / 100) ** 2)) * 10) / 10;
}

function createMemberFromInput(data: MemberInput, id: string): Member {
  const trainingRecords: Member["trainingRecords"] = [];
  const courseRecords: Member["courseRecords"] = [];
  const base = {
    id,
    name: data.name,
    joinDate: data.joinDate,
    status: data.status,
    trainingRecords,
    courseRecords,
  };

  return normalizeMember({
    id,
    name: data.name,
    avatar: data.avatar || `https://i.pravatar.cc/150?u=${id}`,
    phone: data.phone,
    goal: data.goal,
    remainingSessions: data.remainingSessions,
    dealProbability: data.dealProbability,
    status: data.status,
    coachId: data.coachId,
    joinDate: data.joinDate,
    totalSpent: data.totalSpent,
    personalProfile: buildPersonalProfile(base),
    gymProfile: buildGymProfile(base),
    bodyMetrics: {
      height: data.height,
      weight: data.weight,
      bmi: calcBmi(data.weight, data.height),
      bodyFat: data.bodyFat,
      muscleMass: data.muscleMass,
      lastTestDate: format(new Date(), "yyyy-MM-dd"),
    },
    trainingRecords,
    courseRecords,
  });
}

function createCoachFromInput(data: CoachInput, id: string): Coach {
  return {
    id,
    name: data.name,
    avatar: data.avatar || `https://i.pravatar.cc/150?u=${id}`,
    specialty: data.specialty,
    revenue: data.revenue,
    renewalRate: data.renewalRate,
    rating: data.rating,
    memberCount: data.memberCount,
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [coaches, setCoaches] = useState<Coach[]>(initialCoaches);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCoaches(
      syncDemoCoachName(loadFromStorage(COACHES_KEY, initialCoaches, isCoachArray))
    );
    setMembers(
      loadFromStorage(MEMBERS_KEY, initialMembers, isMemberArray).map(
        normalizeMember
      )
    );
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(COACHES_KEY, JSON.stringify(coaches));
  }, [coaches, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  }, [members, ready]);

  const addCoach = useCallback((data: CoachInput) => {
    const id = `coach-${Date.now()}`;
    const coach = createCoachFromInput(data, id);
    setCoaches((prev) => [...prev, coach]);
    return coach;
  }, []);

  const updateCoach = useCallback((id: string, data: CoachInput) => {
    setCoaches((prev) =>
      prev.map((c) => (c.id === id ? createCoachFromInput(data, id) : c))
    );
  }, []);

  const deleteCoach = useCallback(
    (id: string) => {
      const fallback = coaches.find((c) => c.id !== id);
      const assignedCount = members.filter((m) => m.coachId === id).length;

      if (assignedCount > 0 && !fallback) {
        return false;
      }

      setCoaches((prev) => prev.filter((c) => c.id !== id));

      if (assignedCount > 0 && fallback) {
        setMembers((prev) =>
          prev.map((m) =>
            m.coachId === id ? { ...m, coachId: fallback.id } : m
          )
        );
        setCoaches((prev) =>
          prev.map((c) =>
            c.id === fallback.id
              ? { ...c, memberCount: c.memberCount + assignedCount }
              : c
          )
        );
      }

      return true;
    },
    [coaches, members]
  );

  const addMember = useCallback((data: MemberInput) => {
    const id = `member-${Date.now()}`;
    const member = createMemberFromInput(data, id);
    setMembers((prev) => [...prev, member]);
    setCoaches((prev) =>
      prev.map((c) =>
        c.id === data.coachId ? { ...c, memberCount: c.memberCount + 1 } : c
      )
    );
    return member;
  }, []);

  const updateMember = useCallback((id: string, data: MemberInput) => {
    setMembers((prev) => {
      const existing = prev.find((m) => m.id === id);
      if (existing && existing.coachId !== data.coachId) {
        setCoaches((coachPrev) =>
          coachPrev.map((c) => {
            if (c.id === existing.coachId)
              return { ...c, memberCount: Math.max(0, c.memberCount - 1) };
            if (c.id === data.coachId)
              return { ...c, memberCount: c.memberCount + 1 };
            return c;
          })
        );
      }
      return prev.map((m) => {
        if (m.id !== id) return m;
        const updated = createMemberFromInput(data, id);
        return normalizeMember({
          ...updated,
          avatar: data.avatar || m.avatar,
          personalProfile: m.personalProfile,
          gymProfile: {
            ...m.gymProfile,
            ...updated.gymProfile,
            totalSessions: m.gymProfile.totalSessions,
          },
          trainingRecords: m.trainingRecords,
          courseRecords: m.courseRecords,
        });
      });
    });
  }, []);

  const getCoachById = useCallback(
    (id: string) => coaches.find((c) => c.id === id),
    [coaches]
  );

  const getMemberById = useCallback(
    (id: string) => {
      const member = members.find((m) => m.id === id);
      return member ? normalizeMember(member) : undefined;
    },
    [members]
  );

  const getCoachRanking = useCallback(
    () =>
      [...coaches].sort(
        (a, b) => b.revenue - a.revenue || a.id.localeCompare(b.id)
      ),
    [coaches]
  );

  const value = useMemo(
    () => ({
      coaches,
      members,
      ready,
      addCoach,
      updateCoach,
      deleteCoach,
      addMember,
      updateMember,
      getCoachById,
      getMemberById,
      getCoachRanking,
    }),
    [
      coaches,
      members,
      ready,
      addCoach,
      updateCoach,
      deleteCoach,
      addMember,
      updateMember,
      getCoachById,
      getMemberById,
      getCoachRanking,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
