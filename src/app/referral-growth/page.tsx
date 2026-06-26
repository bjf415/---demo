import { Gift, Users, TrendingUp, Flame } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getReferralStats, referralActivities } from "@/data/mock-data";
import { formatCurrency } from "@/lib/utils";

const stats = getReferralStats();

const iconMap = {
  flame: Flame,
  users: Users,
  gift: Gift,
};

export default function ReferralGrowthPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">转介绍增长中心</h1>
        <p className="mt-1 text-muted-foreground">
          激活老会员转介绍，降低获客成本，提升会员粘性
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="推荐人数"
          value={stats.totalReferrals.toString()}
          icon={<Users className="size-4" />}
        />
        <StatCard
          title="转介绍收入"
          value={formatCurrency(stats.referralRevenue)}
          icon={<TrendingUp className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">转介绍排行榜</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>排名</TableHead>
                  <TableHead>会员</TableHead>
                  <TableHead>推荐人数</TableHead>
                  <TableHead>带来收入</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.topReferrers.map((referrer, index) => (
                  <TableRow key={referrer.name}>
                    <TableCell>
                      <Badge variant={index < 3 ? "warning" : "outline"}>
                        {index + 1}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-7">
                          <AvatarImage
                            src={`https://i.pravatar.cc/150?img=${index + 20}`}
                          />
                          <AvatarFallback>{referrer.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{referrer.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{referrer.count} 人</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(referrer.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">AI 推荐活动</h2>
          {referralActivities.map((activity) => {
            const Icon = iconMap[activity.icon as keyof typeof iconMap] || Gift;
            return (
              <Card key={activity.id} className="transition-shadow hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="size-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{activity.title}</h3>
                        <Badge variant="secondary">{activity.duration}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                      <div className="mt-3 flex items-center gap-4 text-sm">
                        <span className="text-success font-medium">
                          {activity.expectedROI}
                        </span>
                        <span className="text-muted-foreground">
                          {activity.participants} 人参与
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
