"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import type { Coach, Member } from "@/types";
import { GOALS, MEMBER_STATUS_OPTIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type MemberFormData = {
  name: string;
  phone: string;
  goal: string;
  remainingSessions: number;
  dealProbability: number;
  status: Member["status"];
  coachId: string;
  joinDate: string;
  totalSpent: number;
  height: number;
  weight: number;
  bodyFat: number;
  muscleMass: number;
  avatar?: string;
};

const defaultForm: MemberFormData = {
  name: "",
  phone: "",
  goal: GOALS[0],
  remainingSessions: 12,
  dealProbability: 0.5,
  status: "potential",
  coachId: "",
  joinDate: format(new Date(), "yyyy-MM-dd"),
  totalSpent: 0,
  height: 170,
  weight: 65,
  bodyFat: 22,
  muscleMass: 30,
  avatar: "",
};

interface MemberFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: Member | null;
  coaches: Coach[];
  /** 教练登录时锁定负责教练，不可改派 */
  lockedCoachId?: string;
  onSubmit: (data: MemberFormData) => void;
}

export function MemberFormDialog({
  open,
  onOpenChange,
  member,
  coaches,
  lockedCoachId,
  onSubmit,
}: MemberFormDialogProps) {
  const [form, setForm] = useState<MemberFormData>(defaultForm);
  const isEdit = !!member;

  useEffect(() => {
    if (open) {
      if (member) {
        setForm({
          name: member.name,
          phone: member.phone,
          goal: member.goal,
          remainingSessions: member.remainingSessions,
          dealProbability: member.dealProbability,
          status: member.status,
          coachId: member.coachId,
          joinDate: member.joinDate,
          totalSpent: member.totalSpent,
          height: member.bodyMetrics.height,
          weight: member.bodyMetrics.weight,
          bodyFat: member.bodyMetrics.bodyFat,
          muscleMass: member.bodyMetrics.muscleMass,
          avatar: member.avatar,
        });
      } else {
        setForm({
          ...defaultForm,
          coachId: lockedCoachId || coaches[0]?.id || "",
        });
      }
    }
  }, [open, member, coaches, lockedCoachId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.coachId) return;
    onSubmit(form);
    onOpenChange(false);
  };

  const bmi =
    form.height > 0
      ? Math.round((form.weight / ((form.height / 100) ** 2)) * 10) / 10
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑客户" : "新增客户"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>姓名</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="客户姓名"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>手机号</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="手机号码"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>训练目标</Label>
              <Select
                value={form.goal}
                onValueChange={(v) => setForm({ ...form, goal: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GOALS.map((g) => (
                    <SelectItem key={g} value={g}>{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as Member["status"] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEMBER_STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>负责教练</Label>
            <Select
              value={form.coachId}
              onValueChange={(v) => setForm({ ...form, coachId: v })}
              disabled={!!lockedCoachId}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择教练" />
              </SelectTrigger>
              <SelectContent>
                {coaches.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>剩余课时</Label>
              <Input
                type="number"
                min={0}
                value={form.remainingSessions}
                onChange={(e) =>
                  setForm({
                    ...form,
                    remainingSessions: Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>成交概率 (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={Math.round(form.dealProbability * 100)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dealProbability: Number(e.target.value) / 100,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>累计消费 (¥)</Label>
              <Input
                type="number"
                min={0}
                value={form.totalSpent}
                onChange={(e) =>
                  setForm({ ...form, totalSpent: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="mb-3 text-sm font-medium">体测信息</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>身高 (cm)</Label>
                <Input
                  type="number"
                  min={100}
                  max={250}
                  value={form.height}
                  onChange={(e) =>
                    setForm({ ...form, height: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>体重 (kg)</Label>
                <Input
                  type="number"
                  min={30}
                  max={200}
                  step={0.1}
                  value={form.weight}
                  onChange={(e) =>
                    setForm({ ...form, weight: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>体脂率 (%)</Label>
                <Input
                  type="number"
                  min={5}
                  max={50}
                  step={0.1}
                  value={form.bodyFat}
                  onChange={(e) =>
                    setForm({ ...form, bodyFat: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>肌肉量 (kg)</Label>
                <Input
                  type="number"
                  min={10}
                  max={60}
                  step={0.1}
                  value={form.muscleMass}
                  onChange={(e) =>
                    setForm({ ...form, muscleMass: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              自动计算 BMI：{bmi}
            </p>
          </div>

          <div className="space-y-2">
            <Label>入会日期</Label>
            <Input
              type="date"
              value={form.joinDate}
              onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit">{isEdit ? "保存" : "新增"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
