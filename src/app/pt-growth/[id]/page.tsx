"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Target,
  Activity,
  Calendar,
  User,
  Building2,
  Pencil,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { useData } from "@/context/data-context";
import { canAccessMember } from "@/lib/auth/member-scope";
import { MemberFormDialog } from "@/components/management/member-form-dialog";
import { generateSalesAdvice } from "@/services/mock-ai";
import {
  GENDER_LABELS,
  MEMBER_STATUS_LABELS,
} from "@/lib/member-profile";
import type { AISalesAdvice } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

const statusVariantMap = {
  potential: "secondary" as const,
  active: "success" as const,
  at_risk: "warning" as const,
  churned: "danger" as const,
};

function ProfileField({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-muted/30 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-sm font-semibold ${highlight ? "text-primary" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function ProfileSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof User;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" />
        {title}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}

export default function MemberDetailPage() {
  const params = useParams();
  const memberId = params.id as string;
  const { user } = useAuth();
  const { getMemberById, getCoachById, coaches, updateMember } = useData();
  const member = getMemberById(memberId);
  const hasAccess = canAccessMember(user, member);
  const coach = member ? getCoachById(member.coachId) : undefined;
  const dialogCoaches =
    user?.role === "coach" && user.coachId
      ? coaches.filter((c) => c.id === user.coachId)
      : coaches;
  const [advice, setAdvice] = useState<AISalesAdvice | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (member && hasAccess) {
      generateSalesAdvice(member).then((result) => {
        setAdvice(result);
        setLoading(false);
      });
    }
  }, [member, hasAccess]);

  if (!member || !hasAccess) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">
          {!member ? "客户不存在" : "无权查看该客户"}
        </p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/pt-growth">返回列表</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/pt-growth">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="flex items-center gap-4">
          <Avatar className="size-12">
            <AvatarImage src={member.avatar} alt={member.name} />
            <AvatarFallback>{member.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">{member.name}</h1>
            <p className="text-muted-foreground">
              {member.goal} · 教练：{coach?.name}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="size-4" />
            编辑客户
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">客户画像</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ProfileSection title="个人信息" icon={User}>
                <ProfileField
                  label="性别"
                  value={GENDER_LABELS[member.personalProfile.gender]}
                />
                <ProfileField
                  label="年龄"
                  value={`${member.personalProfile.age} 岁`}
                />
                <ProfileField label="生日" value={member.personalProfile.birthday} />
                <ProfileField label="手机号" value={member.phone} />
                <ProfileField
                  label="职业"
                  value={member.personalProfile.occupation}
                />
                <ProfileField
                  label="学历"
                  value={member.personalProfile.education}
                />
                <ProfileField
                  label="微信号"
                  value={member.personalProfile.wechat}
                />
                <ProfileField
                  label="常住地址"
                  value={member.personalProfile.address}
                />
              </ProfileSection>

              <Separator />

              <ProfileSection title="健身会员信息" icon={Building2}>
                <div className="rounded-lg border bg-muted/30 px-4 py-3">
                  <p className="text-xs text-muted-foreground">会员状态</p>
                  <Badge
                    variant={statusVariantMap[member.status]}
                    className="mt-2"
                  >
                    {MEMBER_STATUS_LABELS[member.status]}
                  </Badge>
                </div>
                <ProfileField
                  label="会员等级"
                  value={member.gymProfile.memberLevel}
                />
                <ProfileField
                  label="卡项类型"
                  value={member.gymProfile.membershipType}
                />
                <ProfileField label="入会日期" value={member.joinDate} />
                <ProfileField
                  label="获客渠道"
                  value={member.gymProfile.source}
                />
                <ProfileField
                  label="到店频次"
                  value={member.gymProfile.visitFrequency}
                />
                <ProfileField
                  label="偏好时段"
                  value={member.gymProfile.preferredTime}
                />
                <ProfileField
                  label="最近到店"
                  value={member.gymProfile.lastVisitDate}
                />
                <ProfileField
                  label="累计上课"
                  value={`${member.gymProfile.totalSessions} 节`}
                />
                <ProfileField
                  label="合约到期"
                  value={member.gymProfile.contractEndDate}
                />
                <ProfileField label="负责教练" value={coach?.name ?? "-"} />
              </ProfileSection>

              <Separator />

              <ProfileSection title="消费与意向" icon={Target}>
                <ProfileField label="训练目标" value={member.goal} />
                <ProfileField
                  label="剩余课时"
                  value={`${member.remainingSessions} 节`}
                />
                <ProfileField
                  label="累计消费"
                  value={formatCurrency(member.totalSpent)}
                />
                <ProfileField
                  label="成交概率"
                  value={formatPercent(member.dealProbability)}
                  highlight
                />
              </ProfileSection>
            </CardContent>
          </Card>

          <Tabs defaultValue="body">
            <TabsList>
              <TabsTrigger value="body">体测信息</TabsTrigger>
              <TabsTrigger value="training">训练记录</TabsTrigger>
              <TabsTrigger value="course">课程记录</TabsTrigger>
            </TabsList>
            <TabsContent value="body" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                    {[
                      { label: "身高", value: `${member.bodyMetrics.height} cm` },
                      { label: "体重", value: `${member.bodyMetrics.weight} kg` },
                      { label: "BMI", value: member.bodyMetrics.bmi },
                      { label: "体脂率", value: `${member.bodyMetrics.bodyFat}%` },
                      { label: "肌肉量", value: `${member.bodyMetrics.muscleMass} kg` },
                      { label: "最近体测", value: member.bodyMetrics.lastTestDate },
                    ].map((item) => (
                      <div key={item.label}>
                        <p className="text-sm text-muted-foreground">{item.label}</p>
                        <p className="mt-1 text-lg font-semibold">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="training" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {member.trainingRecords.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-lg border p-4"
                      >
                        <div className="flex items-center gap-3">
                          <Activity className="size-5 text-primary" />
                          <div>
                            <p className="font-medium">{record.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {record.date} · {record.duration}分钟 · {record.calories}kcal
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="course" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {member.courseRecords.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-lg border p-4"
                      >
                        <div className="flex items-center gap-3">
                          <Calendar className="size-5 text-primary" />
                          <div>
                            <p className="font-medium">{record.courseName}</p>
                            <p className="text-sm text-muted-foreground">
                              {record.date} · {record.coachName}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={
                            record.status === "completed" ? "success" : "secondary"
                          }
                        >
                          {record.status === "completed" ? "已完成" : "已预约"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-primary" />
                <CardTitle className="text-base">AI 成交建议</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : advice ? (
                <>
                  <div>
                    <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                      <Target className="size-3" /> 成交策略
                    </p>
                    <p className="text-sm leading-relaxed">{advice.dealAdvice}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="mb-2 text-xs font-semibold text-muted-foreground">
                      推荐课程
                    </p>
                    <div className="space-y-2">
                      {advice.recommendedCourses.map((course, i) => (
                        <div
                          key={i}
                          className="rounded-lg border bg-card px-3 py-2 text-sm"
                        >
                          {course}
                        </div>
                      ))}
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">
                      成交话术
                    </p>
                    <p className="rounded-lg bg-card p-3 text-sm leading-relaxed border">
                      {advice.salesScript}
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">
                      下一步动作
                    </p>
                    <Badge variant="default" className="text-sm">
                      {advice.nextAction}
                    </Badge>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <MemberFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        member={member}
        coaches={dialogCoaches}
        lockedCoachId={
          user?.role === "coach" ? user.coachId : undefined
        }
        onSubmit={(data) => updateMember(member.id, data)}
      />
    </div>
  );
}
