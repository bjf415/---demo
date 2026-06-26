import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { GrowthStrategy } from "@/types";

interface AIInsightPanelProps {
  strategy: GrowthStrategy;
  title?: string;
}

export function AIInsightPanel({ strategy, title = "AI 经营建议" }: AIInsightPanelProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="size-4 text-primary" />
          </div>
          <CardTitle className="text-base">{title}</CardTitle>
          <Badge
            variant={strategy.priority === "high" ? "danger" : "warning"}
            className="ml-auto"
          >
            {strategy.priority === "high" ? "重点关注" : "建议关注"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            AI 发现
          </p>
          <ul className="space-y-2">
            {strategy.insights.map((insight, i) => (
              <li
                key={i}
                className="flex gap-2 text-sm leading-relaxed text-foreground/80"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                {insight}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            建议行动
          </p>
          <ul className="space-y-2">
            {strategy.recommendations.map((rec, i) => (
              <li
                key={i}
                className="rounded-lg bg-primary/5 px-3 py-2 text-sm leading-relaxed text-primary"
              >
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
