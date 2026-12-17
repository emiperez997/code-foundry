import type { SubmissionStatus } from "@/app/generated/prisma/client"
import { StudentStatusBadge } from "@/components/student-status-badge"
import { Card, CardContent } from "@/components/ui/card"

type Props = { submission: { status: SubmissionStatus; feedback: string | null } }

export function StatusBanner({ submission }: Props) {
  if (submission.status === "APPROVED") {
    return <Card className="border-success/40 bg-muted/50 shadow-none"><CardContent className="space-y-2 pt-6">
      <StudentStatusBadge status="APPROVED" />
      <p role="status" className="font-medium">¡Muy bien! Esta entrega está aprobada.</p>
      {submission.feedback && <div><p className="text-sm font-medium">Comentario final del profesor</p><p className="whitespace-pre-wrap text-sm">{submission.feedback}</p></div>}
    </CardContent></Card>
  }
  if (submission.status === "CHANGES_REQUESTED") {
    return <Card className="border-destructive/40 bg-destructive-soft text-destructive-soft-foreground shadow-none"><CardContent className="space-y-2 pt-6">
      <StudentStatusBadge status="CHANGES_REQUESTED" />
      <section aria-labelledby="que-cambiar"><h2 id="que-cambiar" className="font-semibold">Qué cambiar</h2>
        <p className="whitespace-pre-wrap text-sm">{submission.feedback || "Tu profesor te dejó observaciones en el detalle del intento."}</p></section>
      <p className="text-sm">Con estos ajustes ya estás cerca. Cuando termines, reenviá tu trabajo más abajo.</p>
    </CardContent></Card>
  }
  return <Card className="border-warning/50 bg-warning-soft text-warning-soft-foreground shadow-none"><CardContent className="space-y-2 pt-6">
    <StudentStatusBadge status={submission.status} />
    <p role="status" className="text-sm">Tu entrega está pendiente de revisión. Te mostraremos acá la devolución cuando esté lista.</p>
  </CardContent></Card>
}
