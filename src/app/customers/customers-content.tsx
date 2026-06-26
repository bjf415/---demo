"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Pencil, Search, Users } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useData } from "@/context/data-context";
import { canAccessMember, useScopedMembers } from "@/lib/auth/member-scope";
import { MemberFormDialog } from "@/components/management/member-form-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Member } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

const statusMap = {
  potential: { label: "潜在客户", variant: "secondary" as const },
  active: { label: "活跃会员", variant: "success" as const },
  at_risk: { label: "流失风险", variant: "warning" as const },
  churned: { label: "已流失", variant: "danger" as const },
};

export default function CustomersContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const scopedMembers = useScopedMembers();
  const { coaches, addMember, updateMember, getCoachById } = useData();
  const dialogCoaches =
    user?.role === "coach" && user.coachId
      ? coaches.filter((c) => c.id === user.coachId)
      : coaches;
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (editId) {
      const member = scopedMembers.find((m) => m.id === editId);
      if (member && canAccessMember(user, member)) {
        setEditingMember(member);
        setDialogOpen(true);
      }
    }
  }, [searchParams, scopedMembers, user]);

  const filtered = scopedMembers.filter(
    (m) =>
      m.name.includes(search) ||
      m.phone.includes(search) ||
      m.goal.includes(search)
  );

  const handleAdd = () => {
    setEditingMember(null);
    setDialogOpen(true);
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setDialogOpen(true);
  };

  const handleSubmit = (data: Parameters<typeof addMember>[0]) => {
    if (editingMember) {
      updateMember(editingMember.id, data);
    } else {
      addMember(data);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">客户管理</h1>
          <p className="mt-1 text-muted-foreground">
            管理健身房客户信息，共 {scopedMembers.length} 位客户
          </p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="size-4" />
          新增客户
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-5 text-primary" />
              客户列表
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜索姓名、手机或目标..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>姓名</TableHead>
                <TableHead>手机号</TableHead>
                <TableHead>目标</TableHead>
                <TableHead>负责教练</TableHead>
                <TableHead>剩余课时</TableHead>
                <TableHead>成交概率</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>累计消费</TableHead>
                <TableHead className="w-24">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((member) => {
                const status = statusMap[member.status];
                const coach = getCoachById(member.coachId);
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Link
                        href={`/pt-growth/${member.id}`}
                        className="flex items-center gap-3"
                      >
                        <Avatar className="size-8">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback>{member.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium hover:text-primary">
                          {member.name}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.phone}
                    </TableCell>
                    <TableCell>{member.goal}</TableCell>
                    <TableCell>{coach?.name || "-"}</TableCell>
                    <TableCell>{member.remainingSessions} 节</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={member.dealProbability * 100}
                          className="h-2 w-16"
                        />
                        <span className="text-sm">
                          {formatPercent(member.dealProbability)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(member.totalSpent)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(member)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <MemberFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={editingMember}
        coaches={dialogCoaches}
        lockedCoachId={
          user?.role === "coach" ? user.coachId : undefined
        }
        onSubmit={handleSubmit}
      />
    </div>
  );
}
