export type UserRole = "owner" | "coach" | "marketing" | "front_desk";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  coachId?: string;
}

export interface Coach {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  revenue: number;
  renewalRate: number;
  rating: number;
  memberCount: number;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  goal: string;
  remainingSessions: number;
  dealProbability: number;
  status: "potential" | "active" | "at_risk" | "churned";
  coachId: string;
  joinDate: string;
  totalSpent: number;
  personalProfile: MemberPersonalProfile;
  gymProfile: MemberGymProfile;
  bodyMetrics: BodyMetrics;
  trainingRecords: TrainingRecord[];
  courseRecords: CourseRecord[];
}

/** 客户个人信息维度 */
export interface MemberPersonalProfile {
  gender: "male" | "female";
  age: number;
  birthday: string;
  occupation: string;
  education: string;
  wechat: string;
  address: string;
}

/** 与健身房相关的会员档案 */
export interface MemberGymProfile {
  membershipType: string;
  memberLevel: string;
  source: string;
  visitFrequency: string;
  preferredTime: string;
  lastVisitDate: string;
  totalSessions: number;
  contractEndDate: string;
}

export interface BodyMetrics {
  height: number;
  weight: number;
  bmi: number;
  bodyFat: number;
  muscleMass: number;
  lastTestDate: string;
}

export interface TrainingRecord {
  id: string;
  date: string;
  type: string;
  duration: number;
  calories: number;
  notes: string;
}

export interface CourseRecord {
  id: string;
  date: string;
  courseName: string;
  coachName: string;
  status: "completed" | "scheduled" | "cancelled";
}

export interface Lead {
  id: string;
  name: string;
  source: string;
  status: "new" | "contacted" | "visited" | "converted";
  createdAt: string;
  interest: string;
}

export interface DailyMetrics {
  date: string;
  newLeads: number;
  visitors: number;
  ptRevenue: number;
  renewalRevenue: number;
  totalRevenue: number;
  conversionRate: number;
  renewalRate: number;
  churnRate: number;
}

export interface CareMember {
  id: string;
  memberId: string;
  name: string;
  avatar: string;
  category: "high_value" | "churn_risk" | "needs_care";
  riskLevel: "low" | "medium" | "high";
  suggestedAction: string;
  aiScript: string;
  lastContact: string;
  totalSpent: number;
}

export interface CoachTask {
  id: string;
  type: "follow_up" | "renewal" | "churn_alert" | "training";
  memberName: string;
  memberId: string;
  priority: "high" | "medium" | "low";
  dueDate: string;
  description: string;
  aiSalesScript: string;
  aiTrainingAdvice: string;
  aiDietAdvice: string;
}

export interface ReferralActivity {
  id: string;
  title: string;
  description: string;
  expectedROI: string;
  duration: string;
  participants: number;
  icon: string;
}

export interface AIContentResult {
  wechatMoments: string;
  xiaohongshu: string;
  videoScript: string;
}

export interface AIPosterResult {
  imageUrl: string;
  title: string;
  subtitle: string;
  highlights: string[];
  priceTag: string;
  cta: string;
  badge: string;
}

export interface AISalesAdvice {
  dealAdvice: string;
  recommendedCourses: string[];
  salesScript: string;
  nextAction: string;
  confidence: number;
}

export interface BodyPrediction {
  current: BodyStage;
  month1: BodyStage;
  month3: BodyStage;
  month6: BodyStage;
}

export interface BodyStage {
  label: string;
  days: number;
  imageUrl: string;
  weight: number;
  bmi: number;
  bodyFat: number;
  muscleMass: number;
}

export interface CarePlan {
  memberName: string;
  riskAnalysis: string;
  careActions: string[];
  script: string;
  followUpDate: string;
}

export interface GrowthStrategy {
  insights: string[];
  recommendations: string[];
  priority: "high" | "medium" | "low";
}

export interface DashboardOverview {
  todayNewLeads: number;
  todayVisitors: number;
  todayPtRevenue: number;
  todayRenewalRevenue: number;
  leadsChange: number;
  visitorsChange: number;
  ptRevenueChange: number;
  renewalRevenueChange: number;
}

export interface LeadGrowthStats {
  monthlyNewLeads: number;
  visitRate: number;
  conversionRate: number;
  leadsChange: number;
  visitRateChange: number;
  conversionChange: number;
}

export interface ReferralStats {
  totalReferrals: number;
  referralRevenue: number;
  topReferrers: { name: string; count: number; revenue: number }[];
}

export interface GrowthReport {
  memberName: string;
  generatedAt: string;
  currentMetrics: BodyStage;
  predictions: BodyStage[];
  summary: string;
  recommendations: string[];
}
