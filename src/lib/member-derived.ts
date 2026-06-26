import { format, subDays } from "date-fns";
import type { CareMember, CoachTask, Member } from "@/types";

function memberOrdinal(member: Member): number {
  const n = parseInt(member.id.replace(/\D+/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

const CARE_CATEGORIES: CareMember["category"][] = [
  "high_value",
  "churn_risk",
  "needs_care",
];

const CARE_ACTIONS: Record<CareMember["category"], string> = {
  high_value: "邀请参加VIP会员活动，推荐进阶课程包",
  churn_risk: "安排教练一对一回访，了解训练满意度",
  needs_care: "发送生日祝福+免费体测邀请",
};

function careScript(category: CareMember["category"], name: string): string {
  switch (category) {
    case "high_value":
      return `${name}姐/哥，感谢您一直以来的信任！我们为您准备了专属VIP体测分析和训练方案升级，本周六有空来体验一下吗？`;
    case "churn_risk":
      return `${name}，好久没见您来训练了！最近工作是不是太忙了？我帮您预留了周三晚上的专属时段，来做个免费体态评估吧～`;
    case "needs_care":
      return `亲爱的${name}，生日快乐！🎂 健身房为您准备了生日专属礼——免费体测+一节私教体验课，期待见到您！`;
  }
}

/** 从客户管理中的 Member 派生会员关怀数据 */
export function buildCareMembers(members: Member[]): CareMember[] {
  return members
    .filter((m) => m.status === "active" || m.status === "at_risk")
    .map((m, i) => {
      const category = CARE_CATEGORIES[i % 3];
      const riskLevel =
        category === "churn_risk"
          ? "high"
          : category === "needs_care"
            ? "medium"
            : "low";
      const daysAgo = (memberOrdinal(m) % 28) + 1;

      return {
        id: `care-${m.id}`,
        memberId: m.id,
        name: m.name,
        avatar: m.avatar,
        category,
        riskLevel,
        suggestedAction: CARE_ACTIONS[category],
        aiScript: careScript(category, m.name),
        lastContact: format(subDays(new Date(), daysAgo), "yyyy-MM-dd"),
        totalSpent: m.totalSpent,
      };
    });
}

const TASK_TYPES: CoachTask["type"][] = [
  "follow_up",
  "renewal",
  "churn_alert",
  "training",
];

const TASK_PRIORITIES: CoachTask["priority"][] = ["high", "medium", "low"];

function taskDescription(type: CoachTask["type"], member: Member): string {
  const ord = memberOrdinal(member);
  switch (type) {
    case "follow_up":
      return `跟进${member.name}的训练反馈`;
    case "renewal":
      return `${member.name}课程即将用完，需续课沟通`;
    case "churn_alert":
      return `${member.name}已${7 + (ord % 14)}天未到店`;
    case "training":
      return `为${member.name}制定本周训练计划`;
  }
}

/** 从客户管理中的 Member 派生教练工作台任务 */
export function buildCoachTasks(members: Member[]): CoachTask[] {
  return members
    .filter((m) => m.status !== "churned")
    .map((m, i) => {
      const type = TASK_TYPES[i % 4];
      const ord = memberOrdinal(m);
      const progress = 30 + (ord % 40);
      const protein = Math.round(m.bodyMetrics.weight * 1.6);
      const carbs = Math.round(m.bodyMetrics.weight * 2);
      const focus = m.goal.includes("减脂") ? "核心和下肢" : "胸背复合动作";

      return {
        id: `task-${m.id}`,
        type,
        memberName: m.name,
        memberId: m.id,
        priority: TASK_PRIORITIES[i % 3],
        dueDate: format(
          subDays(new Date(), -(ord % 4)),
          "yyyy-MM-dd"
        ),
        description: taskDescription(type, m),
        aiSalesScript: `${m.name}您好！看到您最近的训练数据非常棒，${m.goal}目标已经完成了${progress}%。建议升级到进阶课程包，我可以为您定制下一阶段训练方案。`,
        aiTrainingAdvice: `本周建议：3次力量训练 + 2次有氧。重点强化${focus}，训练强度控制在RPE 7-8。`,
        aiDietAdvice: `每日蛋白质摄入${protein}g，碳水控制在${carbs}g，多喝水至少2.5L。`,
      };
    });
}
