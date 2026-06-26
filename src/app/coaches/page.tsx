"use client";

import { useState } from "react";
import { Plus, Pencil, Search, Trash2, UserCog } from "lucide-react";
import { useData } from "@/context/data-context";
import { CoachFormDialog } from "@/components/management/coach-form-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Coach } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

const COACH_COL_BOX = "mx-auto w-[112px]";

export default function CoachesPage() {
  const { coaches, members, addCoach, updateCoach, deleteCoach } = useData();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoach, setEditingCoach] = useState<Coach | null>(null);
  const [deletingCoach, setDeletingCoach] = useState<Coach | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = coaches.filter(
    (c) =>
      c.name.includes(search) ||
      c.specialty.includes(search)
  );

  const handleAdd = () => {
    setEditingCoach(null);
    setDialogOpen(true);
  };

  const handleEdit = (coach: Coach) => {
    setEditingCoach(coach);
    setDialogOpen(true);
  };

  const handleSubmit = (data: {
    name: string;
    specialty: string;
    revenue: number;
    renewalRate: number;
    rating: number;
    memberCount: number;
    avatar?: string;
  }) => {
    if (editingCoach) {
      updateCoach(editingCoach.id, data);
    } else {
      addCoach(data);
    }
  };

  const handleDeleteRequest = (coach: Coach) => {
    setDeleteError(null);
    setDeletingCoach(coach);
  };

  const handleConfirmDelete = () => {
    if (!deletingCoach) return;
    const ok = deleteCoach(deletingCoach.id);
    if (!ok) {
      setDeleteError("该教练名下仍有会员，且暂无其他教练可接管，请先新增教练后再删除。");
      return;
    }
    setDeletingCoach(null);
    setDeleteError(null);
  };

  const deletingMemberCount = deletingCoach
    ? members.filter((m) => m.coachId === deletingCoach.id).length
    : 0;
  const reassignCoach = deletingCoach
    ? coaches.find((c) => c.id !== deletingCoach.id)
    : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">教练管理</h1>
          <p className="mt-1 text-muted-foreground">
            管理健身房教练信息，共 {coaches.length} 位教练
          </p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="size-4" />
          新增教练
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <UserCog className="size-5 text-primary" />
              教练列表
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜索姓名或专长..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table className="table-fixed w-full">
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <div className={`${COACH_COL_BOX} text-center`}>教练</div>
                </TableHead>
                <TableHead className="text-center">专长</TableHead>
                <TableHead className="text-center">成交金额</TableHead>
                <TableHead className="text-center">续课率</TableHead>
                <TableHead className="text-center">评分</TableHead>
                <TableHead className="text-center">会员数</TableHead>
                <TableHead className="text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((coach) => (
                <TableRow key={coach.id}>
                  <TableCell>
                    <div className={COACH_COL_BOX}>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-8 shrink-0">
                          <AvatarImage src={coach.avatar} alt={coach.name} />
                          <AvatarFallback>{coach.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="truncate font-medium">{coach.name}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="max-w-full truncate">
                      {coach.specialty}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center font-medium tabular-nums">
                    {formatCurrency(coach.revenue)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="success">
                      {formatPercent(coach.renewalRate)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {coach.rating.toFixed(1)}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {coach.memberCount} 人
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(coach)}
                        aria-label={`编辑 ${coach.name}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteRequest(coach)}
                        aria-label={`删除 ${coach.name}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CoachFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        coach={editingCoach}
        onSubmit={handleSubmit}
      />

      <Dialog
        open={deletingCoach !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingCoach(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除教练</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  确定要删除教练「{deletingCoach?.name}」吗？删除后无法恢复。
                </p>
                {deletingMemberCount > 0 && reassignCoach && (
                  <p>
                    该教练名下有 {deletingMemberCount} 位会员，将自动转给教练「
                    {reassignCoach.name}」。
                  </p>
                )}
                {deleteError && (
                  <p className="text-destructive">{deleteError}</p>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDeletingCoach(null);
                setDeleteError(null);
              }}
            >
              取消
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
