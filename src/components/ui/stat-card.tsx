/**
 * ============================================================
 *  STAT CARD COMPONENT
 * ============================================================
 *  Reusable stat display for dashboards
 * ============================================================
 */
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor = "text-blue-600",
  iconBg = "bg-blue-50",
  trend,
  className,
}: StatCardProps) {
  return (
    <div className={cn("rounded-xl border bg-white p-6 shadow-sm hover:shadow-md transition-shadow", className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className={cn("rounded-lg p-3", iconBg)}>
          <Icon className={cn("h-6 w-6", iconColor)} />
        </div>
      </div>
      {trend && (
        <div className={cn("flex items-center gap-1 mt-3 text-sm", trend.positive !== false ? "text-emerald-600" : "text-red-600")}>
          {trend.positive !== false ? "↑" : "↓"}
          <span>{trend.value} {trend.label}</span>
        </div>
      )}
    </div>
  );
}
