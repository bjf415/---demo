"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  MessageCircle,
  Dumbbell,
  Apple,
  Send,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { SendMessageDialog } from "@/components/messaging/send-message-dialog";
import { useScopedMembers } from "@/lib/auth/member-scope";
import { buildCoachTasks } from "@/lib/member-derived";
import type { CoachTask } from "@/types";

const typeConfig = {
  follow_up: { label: "待跟进", icon: Clock, color: "text-primary" },
  renewal: { label: "待续课", icon: RefreshCw, color: "text-warning" },
  churn_alert: { label: "流失预警", icon: AlertTriangle, color: "text-danger" },
  training: { label: "训练计划", icon: Dumbbell, color: "text-success" },
};

const priorityConfig = {
  high: { label: "紧急", variant: "danger" as const },
  medium: { label: "一般", variant: "warning" as const },
  low: { label: "普通", variant: "secondary" as const },
};

export default function CoachWorkspacePage() {
  const scopedMembers = useScopedMembers();
  const coachTasks = useMemo(
    () => buildCoachTasks(scopedMembers),
    [scopedMembers]
  );

  const [selectedTask, setSelectedTask] = useState<CoachTask | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendMessage, setSendMessage] = useState("");
  const [sendTitle, setSendTitle] = useState("发送任务话术");

  const todayTasks = coachTasks;
  const followUp = coachTasks.filter((t) => t.type === "follow_up");
  const renewal = coachTasks.filter((t) => t.type === "renewal");
  const churnAlert = coachTasks.filter((t) => t.type === "churn_alert");

  const openSend = (task: CoachTask, message: string, title: string) => {
    setSelectedTask(task);
    setSendMessage(message);
    setSendTitle(title);
    setSendOpen(true);
  };

  const handleTaskClick = (task: CoachTask) => {
    setSelectedTask(task);
    setDrawerOpen(true);
  };

  const TaskCard = ({ task }: { task: CoachTask }) => {
    const config = typeConfig[task.type];
    const priority = priorityConfig[task.priority];
    const Icon = config.icon;

    return (
      <Card
        className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
        onClick={() => handleTaskClick(task)}
      >
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div
                className={`flex size-10 items-center justify-center rounded-lg bg-muted ${config.color}`}
              >
                <Icon className="size-5" />
              </div>
              <div>
                <Link
                  href={`/pt-growth/${task.memberId}`}
                  className="font-semibold hover:text-primary"
                  onClick={(e) => e.stopPropagation()}
                >
                  {task.memberName}
                </Link>
                <p className="text-sm text-muted-foreground">{task.description}</p>
              </div>
            </div>
            <Badge variant={priority.variant}>{priority.label}</Badge>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="size-3" />
              截止：{task.dueDate}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-8"
              onClick={(e) => {
                e.stopPropagation();
                openSend(task, task.aiSalesScript, "发送成交话术");
              }}
            >
              <Send className="size-3.5" />
              发送
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI 教练工作台</h1>
        <p className="mt-1 text-muted-foreground">
          今日任务一目了然，AI 助手为您提供专业建议（共 {scopedMembers.length} 位客户）
        </p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex items-center gap-4 pt-6">
          <CheckCircle2 className="size-8 text-primary" />
          <div>
            <p className="font-semibold">今日任务概览</p>
            <p className="text-sm text-muted-foreground">
              共 {todayTasks.length} 项任务 · {followUp.length} 待跟进 ·{" "}
              {renewal.length} 待续课 · {churnAlert.length} 流失预警
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">全部任务 ({todayTasks.length})</TabsTrigger>
          <TabsTrigger value="follow_up">待跟进 ({followUp.length})</TabsTrigger>
          <TabsTrigger value="renewal">待续课 ({renewal.length})</TabsTrigger>
          <TabsTrigger value="churn_alert">流失预警 ({churnAlert.length})</TabsTrigger>
        </TabsList>

        {[
          { value: "all", tasks: todayTasks },
          { value: "follow_up", tasks: followUp },
          { value: "renewal", tasks: renewal },
          { value: "churn_alert", tasks: churnAlert },
        ].map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {tab.tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <BottomSheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <BottomSheetContent className="gap-0">
          <div className="overflow-y-auto px-6 pb-6">
            {selectedTask && (
              <>
                <BottomSheetHeader className="px-0">
                  <BottomSheetTitle className="flex items-center gap-2 pr-8">
                    <Sparkles className="size-5 text-primary" />
                    {selectedTask.memberName} - AI 助手
                  </BottomSheetTitle>
                  <BottomSheetDescription>
                    {selectedTask.description}
                  </BottomSheetDescription>
                </BottomSheetHeader>

                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1 text-xs font-semibold text-primary">
                        <MessageCircle className="size-3" /> AI 建议话术
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white"
                        onClick={() =>
                          openSend(
                            selectedTask,
                            selectedTask.aiSalesScript,
                            "发送成交话术"
                          )
                        }
                      >
                        <Send className="size-3" />
                        发送
                      </Button>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      {selectedTask.aiSalesScript}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                        <Dumbbell className="size-3" /> AI 训练建议
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7"
                        onClick={() =>
                          openSend(
                            selectedTask,
                            selectedTask.aiTrainingAdvice,
                            "发送训练建议"
                          )
                        }
                      >
                        <Send className="size-3" />
                        发送
                      </Button>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      {selectedTask.aiTrainingAdvice}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                        <Apple className="size-3" /> AI 饮食建议
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7"
                        onClick={() =>
                          openSend(
                            selectedTask,
                            selectedTask.aiDietAdvice,
                            "发送饮食建议"
                          )
                        }
                      >
                        <Send className="size-3" />
                        发送
                      </Button>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      {selectedTask.aiDietAdvice}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </BottomSheetContent>
      </BottomSheet>

      <SendMessageDialog
        open={sendOpen}
        onOpenChange={setSendOpen}
        recipientName={selectedTask?.memberName ?? ""}
        message={sendMessage}
        title={sendTitle}
        description={
          selectedTask
            ? `任务：${selectedTask.description}。选择渠道后即可一键发送给 ${selectedTask.memberName}。`
            : undefined
        }
      />
    </div>
  );
}
