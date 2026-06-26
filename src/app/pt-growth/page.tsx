"use client";

import Link from "next/link";
import { Pencil, ExternalLink } from "lucide-react";
import { useScopedMembers } from "@/lib/auth/member-scope";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { formatPercent } from "@/lib/utils";

const statusMap = {
  potential: { label: "潜在客户", variant: "secondary" as const },
  active: { label: "活跃会员", variant: "success" as const },
  at_risk: { label: "流失风险", variant: "warning" as const },
  churned: { label: "已流失", variant: "danger" as const },
};

export default function PTGrowthPage() {
  const scopedMembers = useScopedMembers();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">私教增长中心</h1>
          <p className="mt-1 text-muted-foreground">
            AI 智能分析客户成交概率，助力私教转化（共 {scopedMembers.length} 位客户）
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/customers">
            <ExternalLink className="size-4" />
            客户管理
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">客户列表</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>姓名</TableHead>
                <TableHead>目标</TableHead>
                <TableHead>课程剩余</TableHead>
                <TableHead>成交概率</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="w-16">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scopedMembers.map((member) => {
                const status = statusMap[member.status];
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
                    <TableCell>{member.goal}</TableCell>
                    <TableCell>{member.remainingSessions} 节</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={member.dealProbability * 100}
                          className="h-2 w-20"
                        />
                        <span className="text-sm font-medium">
                          {formatPercent(member.dealProbability)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button asChild variant="ghost" size="icon">
                        <Link href={`/customers?edit=${member.id}`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
