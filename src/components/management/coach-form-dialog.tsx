"use client";

import { useEffect, useState } from "react";
import type { Coach } from "@/types";
import { GOALS } from "@/lib/constants";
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

export type CoachFormData = {
  name: string;
  specialty: string;
  revenue: number;
  renewalRate: number;
  rating: number;
  memberCount: number;
  avatar?: string;
};

const defaultForm: CoachFormData = {
  name: "",
  specialty: GOALS[0],
  revenue: 0,
  renewalRate: 0.7,
  rating: 4.5,
  memberCount: 0,
  avatar: "",
};

interface CoachFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coach?: Coach | null;
  onSubmit: (data: CoachFormData) => void;
}

export function CoachFormDialog({
  open,
  onOpenChange,
  coach,
  onSubmit,
}: CoachFormDialogProps) {
  const [form, setForm] = useState<CoachFormData>(defaultForm);
  const isEdit = !!coach;

  useEffect(() => {
    if (open) {
      if (coach) {
        setForm({
          name: coach.name,
          specialty: coach.specialty,
          revenue: coach.revenue,
          renewalRate: coach.renewalRate,
          rating: coach.rating,
          memberCount: coach.memberCount,
          avatar: coach.avatar,
        });
      } else {
        setForm(defaultForm);
      }
    }
  }, [open, coach]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑教练" : "新增教练"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>姓名</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="教练姓名"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>专长</Label>
            <Select
              value={form.specialty}
              onValueChange={(v) => setForm({ ...form, specialty: v })}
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>成交金额 (¥)</Label>
              <Input
                type="number"
                min={0}
                value={form.revenue}
                onChange={(e) =>
                  setForm({ ...form, revenue: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>续课率 (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={Math.round(form.renewalRate * 100)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    renewalRate: Number(e.target.value) / 100,
                  })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>评分</Label>
              <Input
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>会员数</Label>
              <Input
                type="number"
                min={0}
                value={form.memberCount}
                onChange={(e) =>
                  setForm({ ...form, memberCount: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>头像 URL（可选）</Label>
            <Input
              value={form.avatar || ""}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://..."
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
