"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { SkuStatus } from "@/types";

const statusConfig: Record<
  SkuStatus,
  { label: string; variant: "complete" | "warning" | "missing"; progress: number }
> = {
  complete: { label: "Vollständig", variant: "complete", progress: 100 },
  warning: { label: "Warnung", variant: "warning", progress: 65 },
  missing: { label: "Fehlend", variant: "missing", progress: 25 },
};

interface StatusBadgeProps {
  status: SkuStatus;
  showProgress?: boolean;
  className?: string;
}

export function StatusBadge({ status, showProgress = false, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Badge variant={config.variant}>{config.label}</Badge>
      {showProgress && (
        <Progress value={config.progress} className="h-1.5 w-16" />
      )}
    </div>
  );
}
