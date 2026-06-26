import type {
  AIContentResult,
  AIPosterResult,
  AISalesAdvice,
  BodyPrediction,
  CarePlan,
  GrowthStrategy,
  GrowthReport,
  Member,
} from "@/types";
import { BODY_MOCK_IMAGES } from "@/data/mock-data";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateContent(
  topic: string,
  audience: string,
  platform: string
): Promise<AIContentResult> {
  await delay(1500);

  return {
    wechatMoments: `🔥【${topic}】限时开启！\n\n专为${audience}打造的高效训练方案，${platform}专属福利价！\n\n✅ 专业教练1对1指导\n✅ 科学体测+定制计划\n✅ 30天不满意全额退款\n\n📍 名额有限，私信「${topic.slice(0, 4)}」立即预约！\n\n#健身 #私教 #${topic}`,
    xiaohongshu: `姐妹们！这个${topic}真的绝了！💪\n\n作为一个健身小白，之前最怕的就是去健身房不知道怎么练...\n\n但是！这家健身房的私教真的太专业了！\n\n🌟 适合人群：${audience}\n🌟 训练效果：2周就能看到变化\n🌟 环境：ins风装修，拍照超出片\n\n现在${platform}专属价只要体验价99元！\n\n📌 地址：评论区置顶\n💬 想了解更多可以私信我哦～\n\n#健身日记 #减脂 #${topic} #健身房推荐`,
    videoScript: `【${topic} - 15秒短视频脚本】\n\n[0-3秒] 画面：健身房全景，动感音乐\n旁白："还在羡慕别人的好身材？"\n\n[3-8秒] 画面：教练指导${audience}训练\n旁白："${topic}，专业私教带你练！"\n\n[8-12秒] 画面：Before/After对比\n旁白："30天，遇见更好的自己"\n\n[12-15秒] 画面：LOGO+联系方式\n旁白："${platform}搜索【易达健身】，立即预约体验课！"`,
  };
}

export async function generatePoster(theme: string): Promise<AIPosterResult> {
  await delay(2000);

  const lower = theme.toLowerCase();
  const isNewMember = /新会员|体验|新人|首开/.test(theme) || /new/i.test(lower);
  const isFatLoss = /减脂|瘦身|塑形|减重/.test(theme);
  const isSummer = /夏|暑期/.test(theme);

  let imageUrl =
    "https://images.unsplash.com/photo-1540497077202-7cf8aee791df?w=800&h=1000&fit=crop&q=90";
  let subtitle = "专业私教 · 科学训练 · 效果看得见";
  let highlights = ["1对1 私教指导", "免费体态体测", "定制训练方案"];
  let priceTag = "限时体验 ¥99";
  let badge = "热门活动";
  let cta = "私信「预约」锁定名额";

  if (isNewMember) {
    imageUrl =
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&h=1000&fit=crop&q=90";
    subtitle = "新客专属 · 到店即享体测 + 私教体验";
    highlights = ["1对1 私教体验课", "免费 InBody 体测", "新客到店礼包"];
    priceTag = "新客体验 ¥99";
    badge = "新客专享";
    cta = "扫码预约 · 每日限 10 名";
  } else if (isFatLoss) {
    imageUrl =
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=1000&fit=crop&q=90";
    subtitle = "科学减脂 · 不节食 · 30 天可见变化";
    highlights = ["体脂监测全程跟踪", "饮食方案一对一", "小班 + 私教组合"];
    priceTag = "减脂营 ¥2,980";
    badge = "减脂季";
    cta = "立即开团 · 名额有限";
  } else if (isSummer) {
    imageUrl =
      "https://images.unsplash.com/photo-1571907480498-64cea9674af9?w=800&h=1000&fit=crop&q=90";
    subtitle = "夏日燃脂挑战 · 组队打卡赢好礼";
    highlights = ["21 天打卡挑战", "组队排名赢奖", "专业教练全程督课"];
    priceTag = "挑战价 ¥1,680";
    badge = "夏日限定";
    cta = "组队报名 · 冲榜赢奖";
  }

  return {
    imageUrl,
    title: theme,
    subtitle,
    highlights,
    priceTag,
    cta,
    badge,
  };
}

export async function generateSalesAdvice(member: Member): Promise<AISalesAdvice> {
  await delay(1200);

  const goalAdvice: Record<string, string> = {
    减脂塑形: "会员体脂率偏高，建议推荐24节减脂私教课包，配合饮食计划效果更佳",
    增肌增重: "会员肌肉量有提升空间，建议推荐36节增肌课程包+蛋白粉套餐",
    体态矫正: "会员存在体态问题，建议推荐体态评估+16节矫正课程",
    运动康复: "建议先进行康复评估，推荐12节康复私教课程",
    备赛训练: "会员有一定训练基础，建议推荐高级备赛训练包",
    产后恢复: "建议推荐产后专属恢复课程，强调安全性和渐进性",
  };

  const courses: Record<string, string[]> = {
    减脂塑形: ["24节减脂私教课包 ¥8,800", "12节体验升级包 ¥4,200", "减脂营21天 ¥2,980"],
    增肌增重: ["36节增肌课包 ¥12,800", "增肌营养套餐 ¥1,680", "力量训练营 ¥3,980"],
    default: ["24节综合私教课 ¥9,800", "12节进阶课包 ¥5,200", "月度无限次卡 ¥3,680"],
  };

  return {
    dealAdvice: goalAdvice[member.goal] || goalAdvice["减脂塑形"],
    recommendedCourses: courses[member.goal] || courses["default"],
    salesScript: `${member.name}您好！根据您最近的体测数据和训练表现，您在${member.goal}方面已经取得了${Math.round(member.dealProbability * 100)}%的进展。我建议咱们升级到下一阶段课程，由我来为您定制专属训练方案，帮您在30天内看到更明显的效果。现在报名还有限时优惠哦！`,
    nextAction:
      member.dealProbability > 0.7
        ? "本周内安排面谈，展示训练成果对比图"
        : member.dealProbability > 0.4
          ? "下次上课时重点展示训练效果，课后跟进"
          : "安排免费体测复查，重新评估训练方案",
    confidence: member.dealProbability,
  };
}

export async function generateBodyPrediction(
  currentWeight: number,
  currentBmi: number,
  currentBodyFat: number,
  currentMuscle: number,
  stageImages?: string[]
): Promise<BodyPrediction> {
  await delay(2500);

  const images = stageImages ?? [
    BODY_MOCK_IMAGES.current,
    BODY_MOCK_IMAGES.month1,
    BODY_MOCK_IMAGES.month3,
    BODY_MOCK_IMAGES.month6,
  ];

  return {
    current: {
      label: "Today",
      days: 0,
      imageUrl: images[0],
      weight: currentWeight,
      bmi: currentBmi,
      bodyFat: currentBodyFat,
      muscleMass: currentMuscle,
    },
    month1: {
      label: "30 Days",
      days: 30,
      imageUrl: images[1],
      weight: Math.round((currentWeight - 2.5) * 10) / 10,
      bmi: Math.round((currentBmi - 0.8) * 10) / 10,
      bodyFat: Math.round((currentBodyFat - 1.8) * 10) / 10,
      muscleMass: Math.round((currentMuscle + 0.5) * 10) / 10,
    },
    month3: {
      label: "90 Days",
      days: 90,
      imageUrl: images[2],
      weight: Math.round((currentWeight - 5.2) * 10) / 10,
      bmi: Math.round((currentBmi - 1.6) * 10) / 10,
      bodyFat: Math.round((currentBodyFat - 4.2) * 10) / 10,
      muscleMass: Math.round((currentMuscle + 1.8) * 10) / 10,
    },
    month6: {
      label: "180 Days",
      days: 180,
      imageUrl: images[3],
      weight: Math.round((currentWeight - 8.5) * 10) / 10,
      bmi: Math.round((currentBmi - 2.8) * 10) / 10,
      bodyFat: Math.round((currentBodyFat - 7.5) * 10) / 10,
      muscleMass: Math.round((currentMuscle + 3.5) * 10) / 10,
    },
  };
}

export async function generateCarePlan(
  memberName: string,
  category: string
): Promise<CarePlan> {
  await delay(1000);

  const plans: Record<string, CarePlan> = {
    high_value: {
      memberName,
      riskAnalysis: "该会员消费能力强、训练频率高，属于核心VIP客户。近期训练积极性略有下降，需主动维护关系。",
      careActions: [
        "邀请参加VIP会员专属活动",
        "提供一次免费高级体测分析",
        "推荐进阶课程包并附赠2节私教课",
        "安排店长亲自回访表示感谢",
      ],
      script: `${memberName}您好！感谢您一直以来对易达健身的支持。作为我们的VIP会员，我们为您准备了专属体测分析和训练方案升级服务，本周六下午方便过来吗？`,
      followUpDate: "3天内",
    },
    churn_risk: {
      memberName,
      riskAnalysis: "该会员已超过14天未到店训练，课程余额不足5节，流失风险较高。",
      careActions: [
        "教练一对一电话回访",
        "提供一次免费复训评估课",
        "了解未到店原因并针对性解决",
        "提供续课限时优惠方案",
      ],
      script: `${memberName}，好久不见！最近是不是工作太忙了？您的专属教练为您预留了免费体态评估课，come back soon！`,
      followUpDate: "24小时内",
    },
    default: {
      memberName,
      riskAnalysis: "该会员训练状态正常，建议定期关怀维护客户关系。",
      careActions: [
        "发送训练成果周报",
        "邀请参加周末团课活动",
        "提供营养饮食建议",
      ],
      script: `${memberName}您好！这是您本周的训练数据总结，表现非常棒！下周我们有一个有趣的团课活动，要不要一起来？`,
      followUpDate: "本周内",
    },
  };

  return plans[category] || plans["default"];
}

export async function generateGrowthStrategy(): Promise<GrowthStrategy> {
  await delay(800);

  return {
    insights: [
      "本周新增线索增加23%，主要来源于抖音和小红书投放",
      "体验课转化率下降12%，主要集中在晚间时段",
      "私教续课率在月底出现明显下滑趋势",
      "转介绍渠道获客成本最低，ROI达到1:5.2",
    ],
    recommendations: [
      "建议重点优化体验课成交环节，增加课后即时跟进",
      "晚间时段增加一名值班教练，提升接待质量",
      "推出月底续课限时优惠，刺激续课转化",
      "加大转介绍活动推广力度，降低获客成本",
    ],
    priority: "high",
  };
}

export async function generateGrowthReport(
  memberName: string,
  prediction: BodyPrediction
): Promise<GrowthReport> {
  await delay(1500);

  const stages = [prediction.current, prediction.month1, prediction.month3, prediction.month6];

  return {
    memberName,
    generatedAt: new Date().toLocaleDateString("zh-CN"),
    currentMetrics: prediction.current,
    predictions: stages,
    summary: `基于AI体态分析，${memberName}在坚持科学训练和专业饮食指导下，预计6个月内可实现体重减少${(prediction.current.weight - prediction.month6.weight).toFixed(1)}kg，体脂率下降${(prediction.current.bodyFat - prediction.month6.bodyFat).toFixed(1)}%，肌肉量增长${(prediction.month6.muscleMass - prediction.current.muscleMass).toFixed(1)}kg。`,
    recommendations: [
      "建议每周进行3-4次力量训练，2次有氧运动",
      "每日蛋白质摄入量建议达到体重的1.6-2.0倍（克）",
      "保持充足睡眠（7-8小时），促进肌肉恢复",
      "每30天进行一次体测复查，动态调整训练方案",
      "推荐购买24节私教课包，确保训练连续性和效果",
    ],
  };
}
