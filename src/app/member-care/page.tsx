"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, AlertTriangle, Crown, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SendMessageDialog } from "@/components/messaging/send-message-dialog";
import { useScopedMembers } from "@/lib/auth/member-scope";
import { buildCareMembers } from "@/lib/member-derived";
import type { CareMember } from "@/types";
import { formatCurrency } from "@/lib/utils";

const categoryConfig = {
  high_value: {
    label: "高价值会员",
    icon: Crown,
    color: "text-warning",
  },
  churn_risk: {
    label: "流失预警会员",
    icon: AlertTriangle,
    color: "text-danger",
  },
  needs_care: {
    label: "待关怀会员",
    icon: Heart,
    color: "text-primary",
  },
};

const riskConfig = {
  low: { label: "低风险", variant: "success" as const },
  medium: { label: "中风险", variant: "warning" as const },
  high: { label: "高风险", variant: "danger" as const },
};

function MemberCareCard({
  member,
  onSend,
}: {
  member: CareMember;
  onSend: (member: CareMember) => void;
}) {
  const config = categoryConfig[member.category];
  const risk = riskConfig[member.riskLevel];
  const Icon = config.icon;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <Link
            href={`/pt-growth/${member.memberId}`}
            className="flex items-center gap-3"
          >
            <Avatar className="size-10">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback>{member.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold hover:text-primary">{member.name}</p>
              <p className="text-sm text-muted-foreground">
                消费 {formatCurrency(member.totalSpent)}
              </p>
            </div>
          </Link>
          <Badge variant={risk.variant}>{risk.label}</Badge>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Icon className={`size-4 ${config.color}`} />
          <span className="text-sm font-medium">{config.label}</span>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs font-semibold text-muted-foreground">建议动作</p>
            <p className="mt-1 text-sm">{member.suggestedAction}</p>
          </div>
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
            <p className="flex items-center gap-1 text-xs font-semibold text-primary">
              <MessageCircle className="size-3" /> AI 话术
            </p>
            <p className="mt-1 text-sm leading-relaxed">{member.aiScript}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            上次联系：{member.lastContact}
          </span>
          <Button size="sm" onClick={() => onSend(member)}>
            <Send className="size-3.5" />
            发送关怀
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MemberCarePage() {
  const scopedMembers = useScopedMembers();
  const careMembers = useMemo(
    () => buildCareMembers(scopedMembers),
    [scopedMembers]
  );
  const [sendTarget, setSendTarget] = useState<CareMember | null>(null);

  const highValue = careMembers.filter((m) => m.category === "high_value");
  const churnRisk = careMembers.filter((m) => m.category === "churn_risk");
  const needsCare = careMembers.filter((m) => m.category === "needs_care");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">私教会员关怀中心</h1>
        <p className="mt-1 text-muted-foreground">
          AI 智能识别会员状态，精准关怀提升续课率（共 {scopedMembers.length} 位客户）
        </p>
      </div>

      <Tabs defaultValue="high_value">
        <TabsList>
          <TabsTrigger value="high_value">
            高价值会员 ({highValue.length})
          </TabsTrigger>
          <TabsTrigger value="churn_risk">
            流失预警 ({churnRisk.length})
          </TabsTrigger>
          <TabsTrigger value="needs_care">
            待关怀 ({needsCare.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="high_value" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {highValue.map((member) => (
              <MemberCareCard
                key={member.id}
                member={member}
                onSend={setSendTarget}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="churn_risk" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {churnRisk.map((member) => (
              <MemberCareCard
                key={member.id}
                member={member}
                onSend={setSendTarget}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="needs_care" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {needsCare.map((member) => (
              <MemberCareCard
                key={member.id}
                member={member}
                onSend={setSendTarget}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <SendMessageDialog
        open={!!sendTarget}
        onOpenChange={(open) => !open && setSendTarget(null)}
        recipientName={sendTarget?.name ?? ""}
        message={sendTarget?.aiScript ?? ""}
        title="发送会员关怀"
        description={
          sendTarget
            ? `向 ${sendTarget.name} 发送 AI 关怀话术，支持微信一键复制或短信发送。`
            : undefined
        }
      />
    </div>
  );
}
