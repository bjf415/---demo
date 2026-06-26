import {
  UserPlus,
  Users,
  DollarSign,
  RefreshCw,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { RevenueChart } from "@/components/shared/revenue-chart";
import { AIInsightPanel } from "@/components/shared/ai-insight-panel";
import { CoachRankingTable } from "@/components/dashboard/coach-ranking-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDashboardOverview,
  getRevenueTrend,
} from "@/data/mock-data";
import { generateGrowthStrategy } from "@/services/mock-ai";
import { formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const overview = getDashboardOverview();
  const revenueTrend = getRevenueTrend(30);
  const strategy = await generateGrowthStrategy();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">经营概览</h1>
        <p className="mt-1 text-muted-foreground">
          今日经营数据一览，AI 助您洞察增长机会
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="今日新增线索"
          value={overview.todayNewLeads.toString()}
          change={overview.leadsChange}
          icon={<UserPlus className="size-4" />}
        />
        <StatCard
          title="今日到店人数"
          value={overview.todayVisitors.toString()}
          change={overview.visitorsChange}
          icon={<Users className="size-4" />}
        />
        <StatCard
          title="今日私教成交金额"
          value={formatCurrency(overview.todayPtRevenue)}
          change={overview.ptRevenueChange}
          icon={<DollarSign className="size-4" />}
        />
        <StatCard
          title="今日续课金额"
          value={formatCurrency(overview.todayRenewalRevenue)}
          change={overview.renewalRevenueChange}
          icon={<RefreshCw className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">私教收入趋势</CardTitle>
            <p className="text-sm text-muted-foreground">最近 30 天</p>
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={revenueTrend}
              dataKey="revenue"
              secondaryKey="renewal"
              type="line"
              height={320}
            />
          </CardContent>
        </Card>

        <AIInsightPanel strategy={strategy} />
      </div>

      <CoachRankingTable />
    </div>
  );
}
