/** 演示用四阶段图（同一人全身，由 scripts/generate-body-stages.mjs 生成） */
export const BODY_GROWTH_STAGE_URLS = [
  "/demo/body-growth/stage-0.jpg",
  "/demo/body-growth/stage-1.jpg",
  "/demo/body-growth/stage-2.jpg",
  "/demo/body-growth/stage-3.jpg",
];

/** 图源 CDN 备用（重新生成 stage 时使用） */
export const BODY_GROWTH_SOURCE_URL =
  "https://images.pexels.com/photos/6550853/pexels-photo-6550853.jpeg?auto=compress&cs=tinysrgb&w=800&h=1200&fit=crop";

export const BODY_GROWTH_FALLBACK_URLS = [
  "/demo/body-growth/source.jpg",
  BODY_GROWTH_SOURCE_URL,
  "https://images.pexels.com/photos/416475/pexels-photo-416475.jpeg?auto=compress&cs=tinysrgb&w=800&h=1200&fit=crop",
];

export const BODY_GROWTH_DEMO_MEMBER = "李女士";

/** 演示会员体态数据（女性 162cm；腰腹偏高体脂，体重适中） */
export const BODY_GROWTH_METRICS = {
  current: { weight: 59.6, bmi: 22.7, bodyFat: 30.2, muscleMass: 23.6 },
  month1: { weight: 58.3, bmi: 22.2, bodyFat: 28.6, muscleMass: 24.0 },
  month3: { weight: 56.1, bmi: 21.4, bodyFat: 25.1, muscleMass: 24.6 },
  month6: { weight: 54.5, bmi: 20.8, bodyFat: 21.9, muscleMass: 25.2 },
};
