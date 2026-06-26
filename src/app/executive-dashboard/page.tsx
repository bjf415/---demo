import { TrendingUp, Users, RefreshCw, UserMinus, Sparkles } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { RevenueChart } from "@/components/shared/revenue-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getExecutiveMetrics } from "@/data/mock-data";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function ExecutiveDashboardPage() {
  const metrics = getExecutiveMetrics();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">经营驾驶舱</h1>
        <p className="mt-1 text-muted-foreground">
          全局经营数据洞察，AI 驱动战略决策
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="私教成交率"
          value={formatPercent(metrics.avgConversionRate)}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          title="续课率"
          value={formatPercent(metrics.avgRenewalRate)}
          icon={<RefreshCw className="size-4" />}
        />
        <StatCard
          title="流失率"
          value={formatPercent(metrics.avgChurnRate)}
          icon={<UserMinus className="size-4" />}
        />
        <StatCard
          title="预测下月收入"
          value={formatCurrency(metrics.predictedRevenue)}
          icon={<Sparkles className="size-4" />}
          className="xl:col-span-2"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">收入趋势</CardTitle>
            <p className="text-sm text-muted-foreground">最近 90 天</p>
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={metrics.revenueTrend}
              dataKey="revenue"
              secondaryKey="renewalRevenue"
              type="area"
              height={300}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">获客趋势</CardTitle>
            <p className="text-sm text-muted-foreground">最近 90 天</p>
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={metrics.leadsTrend}
              dataKey="leads"
              secondaryKey="visitors"
              type="bar"
              height={300}
              color="#2563EB"
              secondaryColor="#10B981"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">关键指标趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                label: "月均私教收入",
                value: formatCurrency(
                  Math.round(
                    metrics.revenueTrend.reduce((s, d) => s + d.ptRevenue, 0) / 3
                  )
                ),
                desc: "近3个月平均",
                icon: TrendingUp,
              },
              {
                label: "月均新增线索",
                value: Math.round(
                  metrics.leadsTrend.reduce((s, d) => s + d.leads, 0) / 3
                ).toString(),
                desc: "近3个月平均",
                icon: Users,
              },
              {
                label: "月均续课收入",
                value: formatCurrency(
                  Math.round(
                    metrics.revenueTrend.reduce((s, d) => s + d.renewalRevenue, 0) / 3
                  )
                ),
                desc: "近3个月平均",
                icon: RefreshCw,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border bg-muted/30 p-6 text-center"
                >
                  <Icon className="mx-auto mb-3 size-8 text-primary" />
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-1 text-2xl font-bold">{item.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
