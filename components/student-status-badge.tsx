import type { SubmissionStatus } from "@/app/generated/prisma/client"
import { Badge } from "@/components/ui/badge"
import { studentStatusLabels } from "@/lib/evaluation/rubric"

const styles: Record<SubmissionStatus, string> = {
  APPROVED: "border-transparent bg-green-600 text-white hover:bg-green-600/90",
  CHANGES_REQUESTED: "border-transparent bg-amber-100 text-amber-900 hover:bg-amber-100",
  SUBMITTED: "border-transparent bg-secondary text-secondary-foreground",
  IN_REVIEW: "border-transparent bg-secondary text-secondary-foreground",
}

export function StudentStatusBadge({ status, className = "" }: { status: SubmissionStatus; className?: string }) {
  return <Badge className={`w-fit ${styles[status]} ${className}`}>{studentStatusLabels[status]}</Badge>
}
