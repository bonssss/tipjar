import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-muted text-foreground",
  success: "bg-success/12 text-success",
  warning: "bg-warning/14 text-warning",
  destructive: "bg-destructive/12 text-destructive",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof TONES }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-sm font-semibold", TONES[tone], className)}
      {...props}
    />
  );
}

const STATUS: Record<string, { label: string; tone: keyof typeof TONES }> = {
  COMPLETED: { label: "Paid", tone: "success" },
  PENDING: { label: "Pending", tone: "warning" },
  FAILED: { label: "Failed", tone: "destructive" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
  REQUESTED: { label: "Requested", tone: "warning" },
  PAID: { label: "Sent", tone: "success" },
  REJECTED: { label: "Not sent", tone: "destructive" },
};

export function StatusBadge({ status }: { status: string }) {
  const { label, tone } = STATUS[status] ?? { label: status, tone: "neutral" as const };
  return <Badge tone={tone}>{label}</Badge>;
}
