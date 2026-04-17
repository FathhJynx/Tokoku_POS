import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type DashboardMetric } from "@/lib/types";
import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "text-slate-600",
  positive: "text-success",
  warning: "text-warning"
};

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  return (
    <Card className="border-white/70 bg-white/90">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-3xl font-semibold">{metric.value}</p>
        <p className={cn("flex items-center gap-2 text-sm", toneClasses[metric.tone])}>
          <ArrowRight className="h-4 w-4" />
          {metric.delta}
        </p>
      </CardContent>
    </Card>
  );
}
