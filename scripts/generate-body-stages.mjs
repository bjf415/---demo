/**
 * 从侧身蜕变对比图切分四阶段，或从 CDN 全身照生成
 * npm run generate:body-demo -- --force
 */
import { createCanvas, loadImage } from "canvas";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../public/demo/body-growth");
const REFERENCE_COLLAGE = path.join(OUT_DIR, "reference-collage.png");
const FORCE = process.argv.includes("--force");

const CDN_SOURCE_URLS = [
  "https://images.pexels.com/photos/6550853/pexels-photo-6550853.jpeg?auto=compress&cs=tinysrgb&w=800&h=1200&fit=crop",
  "https://images.pexels.com/photos/416475/pexels-photo-416475.jpeg?auto=compress&cs=tinysrgb&w=800&h=1200&fit=crop",
];

const CDN_STAGE_CONFIGS = [
  {
    label: "训练前",
    scaleX: 1.1,
    scaleY: 0.96,
    contrast: 0.88,
    saturation: 0.78,
    brightness: 0.88,
    sharpen: 0,
    muscleGlow: 0,
    vignette: 0.1,
    bgLight: true,
  },
  {
    label: "1个月",
    scaleX: 0.98,
    scaleY: 1.0,
    contrast: 1.12,
    saturation: 1.08,
    brightness: 0.98,
    sharpen: 0.2,
    muscleGlow: 0.14,
    vignette: 0.2,
    bgLight: false,
  },
  {
    label: "3个月",
    scaleX: 0.9,
    scaleY: 1.04,
    contrast: 1.24,
    saturation: 1.16,
    brightness: 1.03,
    sharpen: 0.38,
    muscleGlow: 0.28,
    vignette: 0.28,
    bgLight: false,
  },
  {
    label: "6个月",
    scaleX: 0.8,
    scaleY: 1.08,
    contrast: 1.34,
    saturation: 1.26,
    brightness: 1.06,
    sharpen: 0.52,
    muscleGlow: 0.42,
    vignette: 0.35,
    bgLight: false,
  },
];

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          return downloadBuffer(res.headers.location).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      })
      .on("error", reject);
  });
}

function extractPanel(img, index, total = 3) {
  const panelW = Math.floor(img.width / total);
  const x = index * panelW;
  const canvas = createCanvas(panelW, img.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, x, 0, panelW, img.height, 0, 0, panelW, img.height);
  return canvas;
}

function normalizePanel(canvas, outW = 1080, outH = 1620) {
  const result = createCanvas(outW, outH);
  const ctx = result.getContext("2d");
  ctx.fillStyle = "#f4f4f5";
  ctx.fillRect(0, 0, outW, outH);
  const scale = Math.min(outW / canvas.width, outH / canvas.height);
  const dw = canvas.width * scale;
  const dh = canvas.height * scale;
  const dx = (outW - dw) / 2;
  const dy = outH - dh;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, dx, dy, dw, dh);
  const upscale = scale > 1.5 ? Math.min(0.55, (scale - 1) * 0.2) : 0;
  if (upscale > 0) {
    applySharpen(ctx, outW, outH, upscale);
  }
  return result;
}

/** 全身横向缩放（脚底对齐，无分区接缝） */
function scaleProfile(
  sourceCanvas,
  scaleX = 1,
  { contrast = 1, saturation = 1, brightness = 1, sharpen = 0 } = {}
) {
  const base = normalizePanel(sourceCanvas);
  const w = base.width;
  const h = base.height;
  const result = createCanvas(w, h);
  const ctx = result.getContext("2d");
  ctx.fillStyle = "#f4f4f5";
  ctx.fillRect(0, 0, w, h);

  const dw = w * scaleX;
  const dx = (w - dw) / 2;
  ctx.filter = `contrast(${contrast}) saturate(${saturation}) brightness(${brightness})`;
  ctx.drawImage(base, dx, 0, dw, h);
  ctx.filter = "none";

  if (sharpen > 0) {
    applySharpen(ctx, w, h, sharpen);
  }
  return result;
}

function drawBadge(canvas, text, bgLight = true) {
  const ctx = canvas.getContext("2d");
  const fontSize = canvas.width >= 1000 ? 26 : 13;
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  const tw = ctx.measureText(text).width;
  const padX = fontSize * 0.6;
  const padY = fontSize * 0.45;
  const badgeH = fontSize + padY;
  const bx = canvas.width - tw - padX * 2;
  ctx.fillStyle = bgLight ? "rgba(37,99,235,0.9)" : "rgba(16,185,129,0.92)";
  ctx.beginPath();
  ctx.roundRect(bx, 14, tw + padX * 2, badgeH, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillText(text, bx + padX, 14 + fontSize);
  return canvas;
}

async function generateFromReferenceCollage() {
  const collage = await loadImage(fs.readFileSync(REFERENCE_COLLAGE));
  console.log(`Reference collage: ${collage.width}x${collage.height}`);

  const panel0 = extractPanel(collage, 0);
  const panel1 = extractPanel(collage, 1);
  const panel2 = extractPanel(collage, 2);

  const stages = [
    {
      canvas: scaleProfile(panel0, 1.03, {
        contrast: 0.9,
        saturation: 0.86,
        brightness: 0.9,
      }),
      label: "训练前",
      bgLight: true,
    },
    {
      canvas: scaleProfile(panel0, 0.955, {
        contrast: 1.05,
        saturation: 0.94,
        brightness: 0.97,
        sharpen: 0.05,
      }),
      label: "1个月",
      bgLight: false,
    },
    { canvas: normalizePanel(panel1), label: "3个月", bgLight: false },
    { canvas: normalizePanel(panel2), label: "6个月", bgLight: false },
  ];

  fs.writeFileSync(
    path.join(OUT_DIR, "source.jpg"),
    scaleProfile(panel0, 1.03, {
      contrast: 0.9,
      saturation: 0.86,
      brightness: 0.9,
    }).toBuffer("image/jpeg", { quality: 0.98 })
  );

  for (let i = 0; i < stages.length; i++) {
    const withBadge = drawBadge(stages[i].canvas, stages[i].label, stages[i].bgLight);
    const outPath = path.join(OUT_DIR, `stage-${i}.jpg`);
    fs.writeFileSync(outPath, withBadge.toBuffer("image/jpeg", { quality: 0.98 }));
    console.log(`stage-${i}.jpg — ${stages[i].label}`);
  }
}

function computeFit(img, width, height) {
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

function applySharpen(ctx, width, height, amount) {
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

function drawStageFromCdn(img, width, height, config) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  if (config.bgLight) {
    bg.addColorStop(0, "#ececef");
    bg.addColorStop(1, "#d8d8dc");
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

  const offscreen = createCanvas(width, height);
  const offCtx = offscreen.getContext("2d");
  offCtx.filter = `contrast(${config.contrast}) saturate(${config.saturation}) brightness(${config.brightness})`;
  offCtx.drawImage(img, fit.sx, fit.sy, fit.sw, fit.sh, dx, dy, dw, dh);
  offCtx.filter = "none";
  applySharpen(offCtx, width, height, config.sharpen);

  ctx.drawImage(offscreen, 0, 0);

  if (config.muscleGlow > 0) {
    const torsoY = dy + dh * 0.2;
    const torsoH = dh * 0.42;
    const glow = ctx.createLinearGradient(0, torsoY, 0, torsoY + torsoH);
    glow.addColorStop(0, `rgba(255,255,255,${config.muscleGlow * 0.2})`);
    glow.addColorStop(0.45, `rgba(160,200,255,${config.muscleGlow * 0.5})`);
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

  if (config.label) {
    ctx.font = "bold 13px system-ui, sans-serif";
    const text = config.label;
    const tw = ctx.measureText(text).width;
    const bx = width - tw - 28;
    const by = 14;
    ctx.fillStyle = config.bgLight ? "rgba(37,99,235,0.9)" : "rgba(16,185,129,0.92)";
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 16, 24, 6);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(text, bx + 8, by + 17);
  }

  return canvas;
}

async function generateFromCdn() {
  const sourcePath = path.join(OUT_DIR, "source.jpg");
  if (FORCE || !fs.existsSync(sourcePath)) {
    console.log("Downloading CDN source...");
    let buf = null;
    for (const url of CDN_SOURCE_URLS) {
      try {
        buf = await downloadBuffer(url);
        console.log(`OK: ${url.split("/").pop()?.slice(0, 40)}...`);
        break;
      } catch (e) {
        console.log(`Skip: ${e.message}`);
      }
    }
    if (!buf) throw new Error("All CDN URLs failed");
    fs.writeFileSync(sourcePath, buf);
  }

  const img = await loadImage(fs.readFileSync(sourcePath));
  const width = 1080;
  const height = 1620;

  for (let i = 0; i < CDN_STAGE_CONFIGS.length; i++) {
    const canvas = drawStageFromCdn(img, width, height, CDN_STAGE_CONFIGS[i]);
    const outPath = path.join(OUT_DIR, `stage-${i}.jpg`);
    fs.writeFileSync(outPath, canvas.toBuffer("image/jpeg", { quality: 0.98 }));
    console.log(`stage-${i}.jpg — ${CDN_STAGE_CONFIGS[i].label}`);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  if (fs.existsSync(REFERENCE_COLLAGE)) {
    console.log("Using reference side-profile collage...");
    await generateFromReferenceCollage();
  } else {
    console.log("No reference-collage.png, falling back to CDN...");
    await generateFromCdn();
  }
  console.log("Done.");
}

main().catch(console.error);
