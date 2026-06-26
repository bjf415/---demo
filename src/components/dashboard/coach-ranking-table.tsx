"use client";

import { useEffect, useState } from "react";
import { Trophy, Star } from "lucide-react";
import { useData } from "@/context/data-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatPercent } from "@/lib/utils";

export function CoachRankingTable() {
  const { getCoachRanking, ready } = useData();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const coaches = getCoachRanking();
  const showData = mounted && ready;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Trophy className="size-5 text-warning" />
          <CardTitle className="text-base">教练排行榜</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {!showData ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>教练</TableHead>
                <TableHead>成交金额</TableHead>
                <TableHead>续课率</TableHead>
                <TableHead>评分</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coaches.map((coach, index) => (
                <TableRow key={coach.id}>
                  <TableCell>
                    <Badge
                      variant={
                        index === 0
                          ? "warning"
                          : index === 1
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {index + 1}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarImage src={coach.avatar} alt={coach.name} />
                        <AvatarFallback>{coach.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{coach.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {coach.specialty}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(coach.revenue)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">
                      {formatPercent(coach.renewalRate)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="size-4 fill-warning text-warning" />
                      <span className="font-medium">
                        {coach.rating.toFixed(1)}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
