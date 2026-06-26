import { faker } from "@faker-js/faker/locale/zh_CN";
import { subDays, format } from "date-fns";
import type {
  Coach,
  Member,
  Lead,
  DailyMetrics,
  CareMember,
  CoachTask,
  ReferralActivity,
  DashboardOverview,
  LeadGrowthStats,
  ReferralStats,
} from "@/types";
import { DEMO_COACH_BINDING } from "./demo-bindings";
import { buildCareMembers, buildCoachTasks } from "@/lib/member-derived";
import { buildPersonalProfile, buildGymProfile } from "@/lib/member-profile";

faker.seed(42);

const GOALS = ["减脂塑形", "增肌增重", "体态矫正", "运动康复", "备赛训练", "产后恢复"];
const SOURCES = ["抖音", "小红书", "朋友圈", "转介绍", "地推", "美团", "大众点评"];
const TRAINING_TYPES = ["力量训练", "有氧训练", "功能性训练", "拉伸放松", "HIIT", "核心训练"];
const COURSE_NAMES = ["私教体验课", "减脂私教课", "增肌私教课", "体态矫正课", "康复训练课"];

function randomBetween(min: number, max: number): number {
  const minInt = Math.round(min * 100);
  const maxInt = Math.round(max * 100);
  return faker.number.int({ min: minInt, max: maxInt }) / 100;
}

export const coaches: Coach[] = Array.from({ length: 10 }, (_, i) => ({
  id: `coach-${i + 1}`,
  name: faker.person.fullName(),
  avatar: `https://i.pravatar.cc/150?img=${i + 10}`,
  specialty: GOALS[i % GOALS.length],
  revenue: randomBetween(30000, 150000),
  renewalRate: randomBetween(0.55, 0.92),
  rating: randomBetween(4.2, 5.0),
  memberCount: faker.number.int({ min: 8, max: 35 }),
}));

const demoCoach = coaches.find((c) => c.id === DEMO_COACH_BINDING.id);
if (demoCoach) {
  demoCoach.name = DEMO_COACH_BINDING.name;
}

export const members: Member[] = Array.from({ length: 100 }, (_, i) => {
  const coach = coaches[i % coaches.length];
  const weight = randomBetween(50, 95);
  const height = randomBetween(155, 185);
  const bmi = Math.round((weight / ((height / 100) ** 2)) * 10) / 10;
  const statuses: Member["status"][] = ["potential", "active", "at_risk", "churned"];
  const statusWeights = [0.15, 0.55, 0.2, 0.1];
  const rand = faker.number.float({ min: 0, max: 1, fractionDigits: 4 });
  let status: Member["status"] = "active";
  let cumulative = 0;
  for (let j = 0; j < statuses.length; j++) {
    cumulative += statusWeights[j];
    if (rand < cumulative) {
      status = statuses[j];
      break;
    }
  }

  const memberId = `member-${i + 1}`;
  const memberName = faker.person.fullName();
  const joinDate = format(
    subDays(new Date(), faker.number.int({ min: 7, max: 365 })),
    "yyyy-MM-dd"
  );
  const trainingRecords = Array.from(
    { length: faker.number.int({ min: 3, max: 12 }) },
    (_, j) => ({
      id: `tr-${i}-${j}`,
      date: format(subDays(new Date(), j * 3 + 1), "yyyy-MM-dd"),
      type: TRAINING_TYPES[j % TRAINING_TYPES.length],
      duration: faker.number.int({ min: 45, max: 90 }),
      calories: faker.number.int({ min: 200, max: 600 }),
      notes: faker.lorem.sentence(),
    })
  );
  const courseRecords = Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, (_, j) => ({
      id: `cr-${i}-${j}`,
      date: format(subDays(new Date(), j * 7), "yyyy-MM-dd"),
      courseName: COURSE_NAMES[j % COURSE_NAMES.length],
      coachName: coach.name,
      status: j === 0 ? "scheduled" as const : "completed" as const,
    }));

  const memberBase = {
    id: memberId,
    name: memberName,
    joinDate,
    status,
    trainingRecords,
    courseRecords,
  };

  return {
    ...memberBase,
    avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`,
    phone: faker.phone.number({ style: "national" }),
    goal: GOALS[i % GOALS.length],
    remainingSessions: faker.number.int({ min: 0, max: 48 }),
    dealProbability: randomBetween(0.1, 0.95),
    coachId: coach.id,
    totalSpent: faker.number.int({ min: 0, max: 50000 }),
    personalProfile: buildPersonalProfile(memberBase),
    gymProfile: buildGymProfile(memberBase),
    bodyMetrics: {
      height,
      weight,
      bmi,
      bodyFat: randomBetween(12, 35),
      muscleMass: randomBetween(25, 45),
      lastTestDate: format(subDays(new Date(), faker.number.int({ min: 1, max: 30 })), "yyyy-MM-dd"),
    },
    trainingRecords,
    courseRecords,
  };
});

export const leads: Lead[] = Array.from({ length: 200 }, (_, i) => ({
  id: `lead-${i + 1}`,
  name: faker.person.fullName(),
  source: SOURCES[i % SOURCES.length],
  status: (["new", "contacted", "visited", "converted"] as const)[
    faker.number.int({ min: 0, max: 3 })
  ],
  createdAt: format(subDays(new Date(), faker.number.int({ min: 0, max: 60 })), "yyyy-MM-dd"),
  interest: GOALS[i % GOALS.length],
}));

export const dailyMetrics: DailyMetrics[] = Array.from({ length: 180 }, (_, i) => {
  const date = subDays(new Date(), 179 - i);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const baseMultiplier = isWeekend ? 1.3 : 1.0;
  const trendFactor = 1 + (i / 180) * 0.3;

  return {
    date: format(date, "yyyy-MM-dd"),
    newLeads: Math.round(faker.number.int({ min: 3, max: 15 }) * baseMultiplier * trendFactor),
    visitors: Math.round(faker.number.int({ min: 8, max: 35 }) * baseMultiplier),
    ptRevenue: Math.round(faker.number.int({ min: 3000, max: 25000 }) * baseMultiplier * trendFactor),
    renewalRevenue: Math.round(faker.number.int({ min: 1000, max: 12000 }) * baseMultiplier),
    totalRevenue: 0,
    conversionRate: randomBetween(0.15, 0.45),
    renewalRate: randomBetween(0.55, 0.85),
    churnRate: randomBetween(0.02, 0.12),
  };
}).map((d) => ({
  ...d,
  totalRevenue: d.ptRevenue + d.renewalRevenue,
}));

export const careMembers: CareMember[] = buildCareMembers(members);

export const coachTasks: CoachTask[] = buildCoachTasks(members);

export const referralActivities: ReferralActivity[] = [
  {
    id: "act-1",
    title: "21天减脂挑战赛",
    description: "会员邀请好友组队参赛，完成挑战双方各获2节私教课",
    expectedROI: "预计获客成本降低40%",
    duration: "21天",
    participants: 86,
    icon: "flame",
  },
  {
    id: "act-2",
    title: "好友体验课",
    description: "老会员推荐新用户免费体验私教课，成交后双方各得500元课程抵扣",
    expectedROI: "预计转化率提升25%",
    duration: "长期有效",
    participants: 234,
    icon: "users",
  },
  {
    id: "act-3",
    title: "推荐有礼活动",
    description: "每成功推荐1人购课，推荐人获得购课金额10%返现",
    expectedROI: "预计月增收¥50,000+",
    duration: "30天",
    participants: 156,
    icon: "gift",
  },
];

export function getDashboardOverview(): DashboardOverview {
  const today = dailyMetrics[dailyMetrics.length - 1];
  const yesterday = dailyMetrics[dailyMetrics.length - 2];

  return {
    todayNewLeads: today.newLeads,
    todayVisitors: today.visitors,
    todayPtRevenue: today.ptRevenue,
    todayRenewalRevenue: today.renewalRevenue,
    leadsChange: ((today.newLeads - yesterday.newLeads) / yesterday.newLeads) * 100,
    visitorsChange: ((today.visitors - yesterday.visitors) / yesterday.visitors) * 100,
    ptRevenueChange: ((today.ptRevenue - yesterday.ptRevenue) / yesterday.ptRevenue) * 100,
    renewalRevenueChange:
      ((today.renewalRevenue - yesterday.renewalRevenue) / yesterday.renewalRevenue) * 100,
  };
}

export function getLeadGrowthStats(): LeadGrowthStats {
  const last30 = dailyMetrics.slice(-30);
  const prev30 = dailyMetrics.slice(-60, -30);
  const monthlyLeads = last30.reduce((s, d) => s + d.newLeads, 0);
  const prevLeads = prev30.reduce((s, d) => s + d.newLeads, 0);
  const avgConversion = last30.reduce((s, d) => s + d.conversionRate, 0) / 30;
  const prevConversion = prev30.reduce((s, d) => s + d.conversionRate, 0) / 30;

  return {
    monthlyNewLeads: monthlyLeads,
    visitRate: 0.68,
    conversionRate: avgConversion,
    leadsChange: ((monthlyLeads - prevLeads) / prevLeads) * 100,
    visitRateChange: 5.2,
    conversionChange: ((avgConversion - prevConversion) / prevConversion) * 100,
  };
}

export function getReferralStats(): ReferralStats {
  const referrers = members
    .slice(0, 10)
    .map((m) => ({
      name: m.name,
      count: faker.number.int({ min: 1, max: 12 }),
      revenue: faker.number.int({ min: 3000, max: 30000 }),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalReferrals: referrers.reduce((s, r) => s + r.count, 0),
    referralRevenue: referrers.reduce((s, r) => s + r.revenue, 0),
    topReferrers: referrers,
  };
}

export function getMemberById(id: string): Member | undefined {
  return members.find((m) => m.id === id);
}

export function getCoachById(id: string): Coach | undefined {
  return coaches.find((c) => c.id === id);
}

export function getCoachRanking() {
  return [...coaches].sort(
    (a, b) => b.revenue - a.revenue || a.id.localeCompare(b.id)
  );
}

export function getRevenueTrend(days = 30) {
  return dailyMetrics.slice(-days).map((d) => ({
    date: d.date.slice(5),
    revenue: d.ptRevenue,
    renewal: d.renewalRevenue,
    total: d.totalRevenue,
  }));
}

export function getExecutiveMetrics() {
  const last30 = dailyMetrics.slice(-30);
  const last90 = dailyMetrics.slice(-90);

  return {
    revenueTrend: last90.map((d) => ({
      date: d.date.slice(5),
      revenue: d.totalRevenue,
      ptRevenue: d.ptRevenue,
      renewalRevenue: d.renewalRevenue,
    })),
    leadsTrend: last90.map((d) => ({
      date: d.date.slice(5),
      leads: d.newLeads,
      visitors: d.visitors,
    })),
    avgConversionRate: last30.reduce((s, d) => s + d.conversionRate, 0) / 30,
    avgRenewalRate: last30.reduce((s, d) => s + d.renewalRate, 0) / 30,
    avgChurnRate: last30.reduce((s, d) => s + d.churnRate, 0) / 30,
    predictedRevenue: Math.round(
      last30.reduce((s, d) => s + d.totalRevenue, 0) * 1.15
    ),
  };
}

export const BODY_MOCK_IMAGES = {
  current: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=600&fit=crop",
  month1: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&h=600&fit=crop",
  month3: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&h=600&fit=crop",
  month6: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=600&fit=crop",
};
