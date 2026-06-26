"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  Upload,
  Sparkles,
  FileText,
  TrendingDown,
  TrendingUp,
  Loader2,
  ChevronDown,
  Zap,
  RotateCcw,
  ScanLine,
  Send,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { generateGrowthReport } from "@/services/mock-ai";
import {
  BODY_GROWTH_DEMO_MEMBER,
  BODY_GROWTH_METRICS,
  BODY_GROWTH_STAGE_URLS,
} from "@/data/body-growth-demo";
import { buildBodyPrediction } from "@/lib/body-image-transform";
import type { BodyPrediction, BodyStage, GrowthReport } from "@/types";
import { cn } from "@/lib/utils";

const LOADING_STEPS = [
  "正在识别侧身体态轮廓...",
  "分析腰腹与体态变化趋势...",
  "匹配 AI 蜕变模型...",
  "生成 1 个月预测效果...",
  "生成 3 个月预测效果...",
  "生成 6 个月蜕变效果...",
];

const STAGE_BADGES = ["训练前", "1 个月", "3 个月", "6 个月"];
const STAGE_SHORT = ["前", "1", "3", "6"];

function StageImage({
  src,
  alt,
  className,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (src.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={cn("h-full w-full object-contain", className)}
      />
    );
  }
  const isLocalAsset = src.startsWith("/");
  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={cn("object-contain", className)}
      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 560px"
      quality={100}
      unoptimized={isLocalAsset}
      priority={priority}
    />
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("请上传图片文件"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function BodyGrowthPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [prediction, setPrediction] = useState<BodyPrediction | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [report, setReport] = useState<GrowthReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setUserPhoto(dataUrl);
      setUploaded(true);
      setLoading(true);
      setLoadingStep(0);
      setPrediction(null);

      const stepInterval = setInterval(() => {
        setLoadingStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1));
      }, 400);

      await new Promise((r) => setTimeout(r, 2000));
      clearInterval(stepInterval);
      setPrediction(
        buildBodyPrediction(BODY_GROWTH_STAGE_URLS, BODY_GROWTH_METRICS)
      );
      setLoading(false);
    } catch {
      alert("图片读取失败，请上传 JPG 或 PNG 格式照片");
    }
  };

  const handleReset = () => {
    setUploaded(false);
    setUserPhoto(null);
    setPrediction(null);
    setLoadingStep(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerateReport = async () => {
    if (!prediction) return;
    setReportLoading(true);
    setReportOpen(true);
    const result = await generateGrowthReport(BODY_GROWTH_DEMO_MEMBER, prediction);
    setReport(result);
    setReportLoading(false);
  };

  const stages: BodyStage[] = prediction
    ? [prediction.current, prediction.month1, prediction.month3, prediction.month6]
    : [];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl gradient-dark p-8 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/30 via-transparent to-transparent" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge className="mb-4 bg-white/10 text-white hover:bg-white/20">
              <Zap className="mr-1 size-3" /> 核心亮点功能
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight">AI 体型成长中心</h1>
            <p className="mt-2 max-w-xl text-white/70">
              上传会员侧身全身照，AI 生成 1 / 3 / 6 个月体态蜕变对比预测
            </p>
          </div>
          {uploaded && (
            <Button
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              onClick={handleReset}
            >
              <RotateCcw className="size-4" />
              重新上传
            </Button>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {!uploaded ? (
        <Card
          className={cn(
            "cursor-pointer border-2 border-dashed transition-all",
            dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="mb-6 flex size-20 items-center justify-center rounded-2xl bg-primary/10">
              <Upload className="size-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">上传会员照片</h3>
            <p className="mt-2 text-center text-muted-foreground">
              拖拽照片到此处，或点击选择文件
              <br />
              建议侧身全身站姿、背景简洁（如白墙）
              <br />
              上传后 AI 将展示 1 / 3 / 6 个月侧身蜕变对比预测
            </p>
            <Button
              className="mt-6"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              <Upload className="size-4" />
              选择照片
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-5">
          <div className="space-y-6 xl:col-span-3">
            {loading && userPhoto && (
              <Card className="overflow-hidden border-primary/20">
                <CardContent className="p-6">
                  <div className="flex gap-6">
                    <div className="relative aspect-[3/4] w-32 shrink-0 overflow-hidden rounded-xl sm:w-40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={userPhoto}
                        alt="上传照片"
                        className="h-full w-full object-cover opacity-70"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                        <ScanLine className="size-8 animate-pulse text-primary" />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-center">
                      <div className="flex items-center gap-2">
                        <Loader2 className="size-5 animate-spin text-primary" />
                        <p className="font-semibold">AI 正在分析并生成预测...</p>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {LOADING_STEPS[loadingStep]}
                      </p>
                      <Progress
                        value={((loadingStep + 1) / LOADING_STEPS.length) * 100}
                        className="mt-4"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {loading && (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48 w-full rounded-2xl" />
                ))}
              </div>
            )}

            {!loading && prediction && (
              <div className="space-y-6">
                <Card className="overflow-hidden border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">侧身蜕变对比（同一人 · AI 预测）</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      相同背景与站姿，腰腹与体态随训练周期渐进变化
                    </p>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                      {stages.map((stage, index) => (
                        <div
                          key={stage.label}
                          className="overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-border"
                        >
                          <div className="relative aspect-[3/4]">
                            <StageImage
                              src={stage.imageUrl}
                              alt={stage.label}
                              priority={index === 0}
                            />
                          </div>
                          <div className="border-t bg-white px-2 py-2 text-center">
                            <p className="text-xs font-bold text-foreground">
                              {STAGE_BADGES[index]}
                            </p>
                            {index > 0 && (
                              <p className="text-[10px] text-muted-foreground">
                                AI 预测
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="relative">
                  {stages.map((stage, index) => (
                    <div key={stage.label} className="relative">
                      <Card
                        className={cn(
                          "overflow-hidden border-0 shadow-lg",
                          index > 0 && "ring-1 ring-primary/10"
                        )}
                      >
                        <div className="flex flex-col sm:flex-row">
                          <div className="relative aspect-[3/4] w-full shrink-0 bg-zinc-100 sm:w-52 md:w-56">
                            <StageImage src={stage.imageUrl} alt={stage.label} />
                            {index > 0 && (
                              <Badge className="absolute top-3 left-3 bg-success/90 text-white">
                                AI 预测
                              </Badge>
                            )}
                            {index === 0 && (
                              <Badge className="absolute top-3 left-3 bg-primary/90 text-white">
                                训练前
                              </Badge>
                            )}
                          </div>
                          <CardContent className="flex flex-1 flex-col justify-center p-6">
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "flex size-10 items-center justify-center rounded-full text-sm font-bold",
                                  index === 0
                                    ? "bg-white text-foreground shadow-md ring-2 ring-primary"
                                    : "gradient-primary text-white"
                                )}
                              >
                                {STAGE_SHORT[index]}
                              </div>
                              <div>
                                <h3 className="text-lg font-bold">{stage.label}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {index === 0
                                    ? "当前体态基准（侧身全身）"
                                    : `坚持私教训练 ${stage.label} 后预测`}
                                </p>
                              </div>
                            </div>
                          <div className="mt-4 grid grid-cols-4 gap-3">
                            {[
                              { label: "体重", value: `${stage.weight}kg` },
                              { label: "BMI", value: stage.bmi },
                              { label: "体脂", value: `${stage.bodyFat}%` },
                              { label: "肌肉", value: `${stage.muscleMass}kg` },
                            ].map((metric) => (
                              <div
                                key={metric.label}
                                className={cn(
                                  "rounded-lg p-2 text-center",
                                  index > 0 ? "bg-success/10" : "bg-muted/50"
                                )}
                              >
                                <p className="text-[10px] text-muted-foreground">
                                  {metric.label}
                                </p>
                                <p className="text-sm font-bold">{metric.value}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                    {index < stages.length - 1 && (
                      <div className="flex justify-center py-3">
                        <div className="flex flex-col items-center gap-1">
                          <div className="h-8 w-px bg-gradient-to-b from-primary/50 to-primary" />
                          <ChevronDown className="size-5 animate-bounce text-primary" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 xl:col-span-2">
            <Card className="sticky top-8 border-primary/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="size-5 text-primary" />
                  <CardTitle className="text-base">AI 预测结果</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {loading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : prediction ? (
                  <>
                    {[
                      {
                        label: "体重变化",
                        from: prediction.current.weight,
                        to: prediction.month6.weight,
                        unit: "kg",
                        decrease: true,
                      },
                      {
                        label: "BMI 变化",
                        from: prediction.current.bmi,
                        to: prediction.month6.bmi,
                        unit: "",
                        decrease: true,
                      },
                      {
                        label: "体脂变化",
                        from: prediction.current.bodyFat,
                        to: prediction.month6.bodyFat,
                        unit: "%",
                        decrease: true,
                      },
                      {
                        label: "肌肉增长",
                        from: prediction.current.muscleMass,
                        to: prediction.month6.muscleMass,
                        unit: "kg",
                        decrease: false,
                      },
                    ].map((metric) => {
                      const diff = metric.to - metric.from;
                      const isGood = metric.decrease ? diff < 0 : diff > 0;
                      const progress = Math.abs(diff / metric.from) * 100;

                      return (
                        <div key={metric.label} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{metric.label}</span>
                            <div className="flex items-center gap-1">
                              {isGood ? (
                                <TrendingDown className="size-4 text-success" />
                              ) : (
                                <TrendingUp className="size-4 text-success" />
                              )}
                              <span className="text-sm font-bold text-success">
                                {diff > 0 ? "+" : ""}
                                {diff.toFixed(1)}
                                {metric.unit}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>
                              {metric.from}
                              {metric.unit}
                            </span>
                            <Progress
                              value={Math.min(progress * 10, 100)}
                              className="flex-1"
                            />
                            <span>
                              {metric.to}
                              {metric.unit}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    <div className="rounded-xl bg-primary/5 p-4">
                      <p className="text-sm leading-relaxed text-primary">
                        同一人坚持私教训练 6 个月，预计体重减少 8kg、体脂下降
                        9.6%、肌肉增长 6.3kg。建议推荐 24 节私教课程包。
                      </p>
                    </div>

                    <Button
                      onClick={handleGenerateReport}
                      className="w-full"
                      size="lg"
                    >
                      <FileText className="size-4" />
                      生成 AI 成长报告
                    </Button>
                  </>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              AI 成长报告
            </DialogTitle>
          </DialogHeader>
          {reportLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : report ? (
            <div className="space-y-6">
              <div className="rounded-xl border bg-muted/30 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">易达健身 AI 成长报告</h2>
                    <p className="text-sm text-muted-foreground">
                      会员：{report.memberName} · 生成日期：{report.generatedAt}
                    </p>
                  </div>
                  <Badge variant="default">AI 生成</Badge>
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-semibold">分析摘要</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {report.summary}
                </p>
              </div>

              <div>
                <h3 className="mb-3 font-semibold">同一人 · 四阶段体型变化</h3>
                <div className="grid grid-cols-4 gap-3">
                  {report.predictions.map((stage, i) => (
                    <div key={stage.label} className="text-center">
                      <div className="relative mb-2 aspect-[3/4] overflow-hidden rounded-lg ring-1 ring-border">
                        <StageImage src={stage.imageUrl} alt={stage.label} />
                        {i > 0 && (
                          <span className="absolute top-1 right-1 rounded bg-success/90 px-1 text-[9px] text-white">
                            AI
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium">{stage.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {stage.weight}kg / {stage.bodyFat}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-semibold">训练建议</h3>
                <ul className="space-y-2">
                  {report.recommendations.map((rec, i) => (
                    <li
                      key={i}
                      className="flex gap-2 text-sm text-muted-foreground"
                    >
                      <span className="font-bold text-primary">{i + 1}.</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl gradient-primary p-6 text-center text-white">
                <p className="text-lg font-bold">立即开启您的蜕变之旅</p>
                <p className="mt-1 text-sm text-white/80">
                  联系您的专属教练，获取个性化训练方案
                </p>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  const text = [
                    `【易达健身 AI 成长报告】`,
                    `会员：${report.memberName}`,
                    report.summary,
                    "",
                    "训练建议：",
                    ...report.recommendations.map((r, i) => `${i + 1}. ${r}`),
                  ].join("\n");
                  navigator.clipboard.writeText(text);
                }}
              >
                <Send className="size-4" />
                复制报告并发送给客户
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
