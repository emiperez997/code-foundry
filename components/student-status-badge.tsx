import type { SubmissionStatus } from "@/app/generated/prisma/client"
import { Badge } from "@/components/ui/badge"
import { studentStatusLabels } from "@/lib/evaluation/rubric"

const styles: Record<SubmissionStatus, string> = {
  APPROVED: "border-transparent bg-success text-success-foreground hover:bg-success",
  CHANGES_REQUESTED: "border-transparent bg-destructive-soft text-destructive-soft-foreground hover:bg-destructive-soft",
  SUBMITTED: "border-transparent bg-warning-soft text-warning-soft-foreground hover:bg-warning-soft",
  IN_REVIEW: "border-transparent bg-warning-soft text-warning-soft-foreground hover:bg-warning-soft",
}

export function StudentStatusBadge({ status, className = "" }: { status: SubmissionStatus; className?: string }) {
  return <Badge className={`w-fit ${styles[status]} ${className}`}>{studentStatusLabels[status]}</Badge>
}
