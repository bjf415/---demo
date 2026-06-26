"use client";

import { useState } from "react";
import {
  Sparkles,
  Image as ImageIcon,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getLeadGrowthStats } from "@/data/mock-data";
import { generateContent, generatePoster } from "@/services/mock-ai";
import type { AIContentResult, AIPosterResult } from "@/types";
import { AiPosterCard } from "@/components/lead-growth/ai-poster-card";

const stats = getLeadGrowthStats();

export default function LeadGrowthPage() {
  const [topic, setTopic] = useState("夏季减脂挑战");
  const [audience, setAudience] = useState("25-35岁都市白领");
  const [platform, setPlatform] = useState("微信朋友圈");
  const [contentLoading, setContentLoading] = useState(false);
  const [contentResult, setContentResult] = useState<AIContentResult | null>(null);
  const [posterTheme, setPosterTheme] = useState("新会员专享体验课");
  const [posterLoading, setPosterLoading] = useState(false);
  const [posterResult, setPosterResult] = useState<AIPosterResult | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const handleGenerateContent = async () => {
    setContentLoading(true);
    const result = await generateContent(topic, audience, platform);
    setContentResult(result);
    setContentLoading(false);
  };

  const handleGeneratePoster = async () => {
    setPosterLoading(true);
    const result = await generatePoster(posterTheme);
    setPosterResult(result);
    setPosterLoading(false);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">私域获客中心</h1>
        <p className="mt-1 text-muted-foreground">
          AI 驱动的内容营销，助力私域流量增长
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="本月新增线索"
          value={stats.monthlyNewLeads.toString()}
          change={stats.leadsChange}
        />
        <StatCard
          title="到店率"
          value={`${(stats.visitRate * 100).toFixed(1)}%`}
          change={stats.visitRateChange}
        />
        <StatCard
          title="转化率"
          value={`${(stats.conversionRate * 100).toFixed(1)}%`}
          change={stats.conversionChange}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              <CardTitle className="text-base">AI 内容生成器</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>主题</Label>
                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="输入活动主题"
                />
              </div>
              <div className="space-y-2">
                <Label>目标人群</Label>
                <Input
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="目标人群描述"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>平台</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="微信朋友圈">微信朋友圈</SelectItem>
                  <SelectItem value="小红书">小红书</SelectItem>
                  <SelectItem value="抖音">抖音</SelectItem>
                  <SelectItem value="美团">美团</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleGenerateContent}
              disabled={contentLoading}
              className="w-full"
            >
              {contentLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  AI 生成中...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  生成内容
                </>
              )}
            </Button>

            {contentLoading && (
              <div className="space-y-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            )}

            {contentResult && !contentLoading && (
              <Tabs defaultValue="wechat">
                <TabsList className="w-full">
                  <TabsTrigger value="wechat" className="flex-1">
                    朋友圈
                  </TabsTrigger>
                  <TabsTrigger value="xhs" className="flex-1">
                    小红书
                  </TabsTrigger>
                  <TabsTrigger value="video" className="flex-1">
                    短视频
                  </TabsTrigger>
                </TabsList>
                {[
                  { key: "wechat", label: "wechat", content: contentResult.wechatMoments },
                  { key: "xhs", label: "xhs", content: contentResult.xiaohongshu },
                  { key: "video", label: "video", content: contentResult.videoScript },
                ].map((tab) => (
                  <TabsContent key={tab.key} value={tab.label} className="mt-3">
                    <div className="relative">
                      <Textarea
                        value={tab.content}
                        readOnly
                        className="min-h-[160px] resize-none"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2"
                        onClick={() => handleCopy(tab.content, tab.key)}
                      >
                        {copied === tab.key ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                      </Button>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImageIcon className="size-5 text-primary" />
              <CardTitle className="text-base">AI 海报生成器</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>活动主题</Label>
              <Input
                value={posterTheme}
                onChange={(e) => setPosterTheme(e.target.value)}
                placeholder="输入活动主题"
              />
            </div>
            <Button
              onClick={handleGeneratePoster}
              disabled={posterLoading}
              className="w-full"
            >
              {posterLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  生成海报中...
                </>
              ) : (
                <>
                  <ImageIcon className="size-4" />
                  生成海报
                </>
              )}
            </Button>

            {posterLoading && <Skeleton className="aspect-[3/4] w-full rounded-xl" />}

            {posterResult && !posterLoading && (
              <AiPosterCard poster={posterResult} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
