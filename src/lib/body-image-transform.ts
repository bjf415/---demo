import type { BodyPrediction } from "@/types";

interface StageVisualConfig {
  label: string;
  days: number;
  scaleX: number;
  scaleY: number;
  contrast: number;
  saturation: number;
  brightness: number;
  sharpen: number;
  muscleGlow: number;
  vignette: number;
  bgLight: boolean;
  badge?: string;
}

const STAGE_VISUALS: StageVisualConfig[] = [
  {
    label: "Today",
    days: 0,
    scaleX: 1.06,
    scaleY: 0.97,
    contrast: 0.92,
    saturation: 0.8,
    brightness: 0.9,
    sharpen: 0,
    muscleGlow: 0,
    vignette: 0.08,
    bgLight: true,
    badge: "训练前",
  },
  {
    label: "30 Days",
    days: 30,
    scaleX: 0.96,
    scaleY: 1.0,
    contrast: 1.1,
    saturation: 1.06,
    brightness: 0.98,
    sharpen: 0.2,
    muscleGlow: 0.12,
    vignette: 0.18,
    bgLight: false,
    badge: "30天",
  },
  {
    label: "90 Days",
    days: 90,
    scaleX: 0.9,
    scaleY: 1.03,
    contrast: 1.2,
    saturation: 1.14,
    brightness: 1.02,
    sharpen: 0.35,
    muscleGlow: 0.24,
    vignette: 0.26,
    bgLight: false,
    badge: "90天",
  },
  {
    label: "180 Days",
    days: 180,
    scaleX: 0.84,
    scaleY: 1.06,
    contrast: 1.3,
    saturation: 1.22,
    brightness: 1.05,
    sharpen: 0.5,
    muscleGlow: 0.38,
    vignette: 0.32,
    bgLight: false,
    badge: "180天",
  },
];

/** 体型阶段图输出尺寸（高清） */
export const BODY_STAGE_WIDTH = 1080;
export const BODY_STAGE_HEIGHT = 1620;
export const BODY_STAGE_JPEG_QUALITY = 0.96;

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = url;
  });
}

function computeFit(img: HTMLImageElement, width: number, height: number) {
  const padX = 0.08;
  const padBottom = 0.04;
  const maxW = width * (1 - padX * 2);
  const maxH = height * (1 - padBottom - 0.05);
  const scale = Math.min(maxW / img.width, maxH / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  return {
    sx: 0,
    sy: 0,
    sw: img.width,
    sh: img.height,
    dx: (width - dw) / 2,
    dy: height - dh - height * padBottom,
    dw,
    dh,
  };
}

function applySharpen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number
) {
  if (amount <= 0) return;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const copy = new Uint8ClampedArray(data);
  const w = width;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const neighbors =
          copy[((y - 1) * w + x) * 4 + c] +
          copy[((y + 1) * w + x) * 4 + c] +
          copy[(y * w + x - 1) * 4 + c] +
          copy[(y * w + x + 1) * 4 + c];
        data[idx + c] = Math.min(
          255,
          Math.max(0, center + amount * 0.1 * (4 * center - neighbors))
        );
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function drawStageCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  config: StageVisualConfig
): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  if (config.bgLight) {
    bg.addColorStop(0, "#ececef");
    bg.addColorStop(1, "#d4d4d8");
  } else {
    bg.addColorStop(0, "#0a1020");
    bg.addColorStop(1, "#162032");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const fit = computeFit(img, width, height);
  const dw = fit.dw * config.scaleX;
  const dh = fit.dh * config.scaleY;
  const dx = fit.dx + (fit.dw - dw) / 2;
  const dy = fit.dy + fit.dh - dh;

  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const offCtx = off.getContext("2d");
  if (!offCtx) return "";

  offCtx.filter = `contrast(${config.contrast}) saturate(${config.saturation}) brightness(${config.brightness})`;
  offCtx.drawImage(img, fit.sx, fit.sy, fit.sw, fit.sh, dx, dy, dw, dh);
  offCtx.filter = "none";
  applySharpen(offCtx, width, height, config.sharpen);

  ctx.drawImage(off, 0, 0);

  if (config.muscleGlow > 0) {
    const torsoY = dy + dh * 0.18;
    const torsoH = dh * 0.45;
    const glow = ctx.createLinearGradient(0, torsoY, 0, torsoY + torsoH);
    glow.addColorStop(0, `rgba(255,255,255,${config.muscleGlow * 0.2})`);
    glow.addColorStop(0.5, `rgba(160,200,255,${config.muscleGlow * 0.45})`);
    glow.addColorStop(1, `rgba(255,255,255,${config.muscleGlow * 0.1})`);
    ctx.fillStyle = glow;
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillRect(dx, torsoY, dw, torsoH);
    ctx.globalCompositeOperation = "source-over";
  }

  if (config.vignette > 0) {
    const v = ctx.createRadialGradient(
      width / 2,
      height * 0.4,
      height * 0.1,
      width / 2,
      height * 0.4,
      height * 0.75
    );
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, `rgba(0,0,0,${config.vignette})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, width, height);
  }

  if (config.badge) {
    ctx.font = "bold 13px system-ui, sans-serif";
    const tw = ctx.measureText(config.badge).width;
    const bx = width - tw - 28;
    ctx.fillStyle = config.bgLight ? "rgba(37,99,235,0.9)" : "rgba(16,185,129,0.92)";
    ctx.beginPath();
    ctx.roundRect(bx, 14, tw + 16, 24, 6);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(config.badge, bx + 8, 30);
  }

  return canvas.toDataURL("image/jpeg", BODY_STAGE_JPEG_QUALITY);
}

export async function loadSourceImage(urls: string[]): Promise<HTMLImageElement> {
  for (const url of urls) {
    try {
      return await loadImageFromUrl(url);
    } catch {
      continue;
    }
  }
  throw new Error("无法加载演示图源");
}

export function buildBodyPrediction(
  stageImages: string[],
  metrics: {
    current: { weight: number; bmi: number; bodyFat: number; muscleMass: number };
    month1: { weight: number; bmi: number; bodyFat: number; muscleMass: number };
    month3: { weight: number; bmi: number; bodyFat: number; muscleMass: number };
    month6: { weight: number; bmi: number; bodyFat: number; muscleMass: number };
  }
): BodyPrediction {
  return {
    current: {
      label: "训练前",
      days: 0,
      imageUrl: stageImages[0],
      ...metrics.current,
    },
    month1: {
      label: "1 个月",
      days: 30,
      imageUrl: stageImages[1],
      ...metrics.month1,
    },
    month3: {
      label: "3 个月",
      days: 90,
      imageUrl: stageImages[2],
      ...metrics.month3,
    },
    month6: {
      label: "6 个月",
      days: 180,
      imageUrl: stageImages[3],
      ...metrics.month6,
    },
  };
}

export async function generatePresetStages(
  sourceUrls: string[]
): Promise<string[]> {
  const img = await loadSourceImage(sourceUrls);
  return STAGE_VISUALS.map((cfg) =>
    drawStageCanvas(img, BODY_STAGE_WIDTH, BODY_STAGE_HEIGHT, cfg)
  );
}
