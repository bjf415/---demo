import { format, subDays } from "date-fns";
import type {
  Member,
  MemberGymProfile,
  MemberPersonalProfile,
} from "@/types";

const OCCUPATIONS = [
  "企业白领",
  "互联网从业者",
  "教师",
  "医护人员",
  "自由职业",
  "创业者",
  "在校学生",
  "公务员",
];

const EDUCATIONS = ["高中及以下", "大专", "本科", "硕士", "博士"];

const MEMBERSHIP_TYPES = [
  "私教次卡",
  "私教月卡",
  "私教季卡",
  "私教年卡",
  "团课+私教组合",
];

const MEMBER_LEVELS = ["普通会员", "银卡会员", "金卡会员", "VIP会员"];

const SOURCES = [
  "抖音",
  "小红书",
  "朋友圈",
  "转介绍",
  "地推",
  "美团",
  "大众点评",
];

const VISIT_FREQUENCIES = [
  "每周 1-2 次",
  "每周 2-3 次",
  "每周 3-4 次",
  "每周 5 次以上",
  "不规律到店",
];

const PREFERRED_TIMES = [
  "工作日早晨",
  "工作日中午",
  "工作日晚间",
  "周末上午",
  "周末下午",
  "灵活预约",
];

function memberIndex(member: Member | { id: string }): number {
  const n = parseInt(member.id.replace(/\D+/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

export function buildPersonalProfile(
  member: Pick<Member, "id" | "name">,
  seed = memberIndex(member)
): MemberPersonalProfile {
  const gender: MemberPersonalProfile["gender"] = seed % 2 === 0 ? "female" : "male";
  const age = 22 + (seed % 28);
  const birthday = format(
    subDays(new Date(), age * 365 + (seed % 120)),
    "yyyy-MM-dd"
  );

  return {
    gender,
    age,
    birthday,
    occupation: OCCUPATIONS[seed % OCCUPATIONS.length],
    education: EDUCATIONS[seed % EDUCATIONS.length],
    wechat: `wx_${member.name.replace(/\s/g, "")}_${seed}`,
    address: `${["朝阳", "海淀", "浦东", "天河", "南山"][seed % 5]}区${seed + 10}号路附近`,
  };
}

export function buildGymProfile(
  member: Pick<
    Member,
    "id" | "joinDate" | "status" | "trainingRecords" | "courseRecords"
  >,
  seed = memberIndex(member)
): MemberGymProfile {
  const completedCourses = member.courseRecords.filter(
    (c) => c.status === "completed"
  ).length;
  const totalSessions =
    member.trainingRecords.length + completedCourses + (seed % 12);

  return {
    membershipType: MEMBERSHIP_TYPES[seed % MEMBERSHIP_TYPES.length],
    memberLevel: MEMBER_LEVELS[Math.min(seed % MEMBER_LEVELS.length, 2)],
    source: SOURCES[seed % SOURCES.length],
    visitFrequency: VISIT_FREQUENCIES[seed % VISIT_FREQUENCIES.length],
    preferredTime: PREFERRED_TIMES[seed % PREFERRED_TIMES.length],
    lastVisitDate: format(
      subDays(
        new Date(),
        member.status === "churned"
          ? 14 + (seed % 21)
          : member.status === "at_risk"
            ? 7 + (seed % 10)
            : (seed % 5)
      ),
      "yyyy-MM-dd"
    ),
    totalSessions,
    contractEndDate: format(
      subDays(new Date(), -(30 + (seed % 180))),
      "yyyy-MM-dd"
    ),
  };
}

/** 补全旧数据或缺失画像字段 */
export function normalizeMember(member: Member): Member {
  const personalProfile =
    member.personalProfile ?? buildPersonalProfile(member);
  const gymProfile =
    member.gymProfile ??
    buildGymProfile({
      id: member.id,
      joinDate: member.joinDate,
      status: member.status,
      trainingRecords: member.trainingRecords ?? [],
      courseRecords: member.courseRecords ?? [],
    });

  return {
    ...member,
    personalProfile,
    gymProfile,
    trainingRecords: member.trainingRecords ?? [],
    courseRecords: member.courseRecords ?? [],
  };
}

export const GENDER_LABELS: Record<MemberPersonalProfile["gender"], string> = {
  male: "男",
  female: "女",
};

export const MEMBER_STATUS_LABELS: Record<Member["status"], string> = {
  potential: "潜在客户",
  active: "活跃会员",
  at_risk: "流失风险",
  churned: "已流失",
};
