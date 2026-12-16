"use client"

import { useState, type FormEvent } from "react"
import { reviewSubmission } from "@/lib/actions/evaluation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type Criterion = { id: string; label: string; expected: string; required: boolean }

export function ReviewForm({ submissionId, criteria }: { submissionId: string; criteria: Criterion[] }) {
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [step, setStep] = useState<"closed" | "confirm" | "comment">("closed")
  const [finalComment, setFinalComment] = useState("")
  const ids = JSON.stringify(criteria.map((criterion) => criterion.id))

  async function send(form: FormData) {
    setPending(true)
    setError("")
    try {
      const result = await reviewSubmission({}, form)
      if (result.error) { setError(result.error); return false }
      window.location.reload()
      return true
    } catch {
      setError("No se pudo completar la operación. Intentá nuevamente.")
      return false
    } finally {
      setPending(false)
    }
  }

  async function requestChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    if (!String(form.get("feedback") ?? "").trim()) {
      setError("Para pedir cambios escribí un comentario general que aclare qué criterio no cumple y qué ajustar.")
      return
    }
    form.set("intent", "changes")
    await send(form)
  }

  async function approve() {
    const form = new FormData()
    form.set("submissionId", submissionId)
    form.set("criterionIds", ids)
    form.set("intent", "approve")
    form.set("feedback", finalComment)
    await send(form)
    setStep("closed")
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted/40 p-4">
      <p className="flex-1 text-sm">¿Cumple todo lo esperado? Podés aprobar la entrega en un solo paso.</p>
      <Button type="button" disabled={pending} onClick={() => setStep("confirm")}>Aprobar todo</Button>
    </div>
    <form onSubmit={requestChanges} aria-busy={pending} className="space-y-4">
      <input type="hidden" name="submissionId" value={submissionId} /><input type="hidden" name="criterionIds" value={ids} />
      <fieldset disabled={pending} className="space-y-4">
        <legend className="sr-only">Evaluación por criterios</legend>
        {criteria.map((criterion) => <div key={criterion.id} className="space-y-3 border-b pb-4"><h2 className="font-semibold">{criterion.label} {criterion.required ? "(obligatorio)" : "(opcional)"}</h2><p className="text-sm text-muted-foreground">{criterion.expected}</p>
          <Label htmlFor={`result-${criterion.id}`}>Resultado</Label><NativeSelect id={`result-${criterion.id}`} name={`result-${criterion.id}`} required defaultValue=""><NativeSelectOption value="" disabled>Seleccioná un resultado</NativeSelectOption><NativeSelectOption value="pass">Cumple</NativeSelectOption><NativeSelectOption value="changes">Requiere cambios</NativeSelectOption></NativeSelect>
        </div>)}
        <div className="space-y-2"><Label htmlFor="feedback">Comentario general (obligatorio al pedir cambios)</Label>
          <Textarea id="feedback" name="feedback" maxLength={10000} aria-describedby="feedback-help" />
          <p id="feedback-help" className="text-sm text-muted-foreground">Aclará qué criterio no cumple y qué debería ajustar el alumno. Usá un tono amable.</p></div>
        <Button type="submit" variant="outline">Pedir cambios</Button>
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </form>

    <Dialog open={step === "confirm"} onOpenChange={(open) => !open && setStep("closed")}>
      <DialogContent>
        <DialogHeader><DialogTitle>¿Aprobar esta entrega?</DialogTitle><DialogDescription>Todos los criterios se marcarán como «Cumple» y el alumno verá la entrega como aprobada.</DialogDescription></DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setStep("closed")}>Cancelar</Button>
          <Button type="button" onClick={() => setStep("comment")}>Sí, aprobar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog open={step === "comment"} onOpenChange={(open) => !open && !pending && setStep("closed")}>
      <DialogContent>
        <DialogHeader><DialogTitle>Comentario final</DialogTitle><DialogDescription>Podés dejarle al alumno unas palabras de cierre. Es opcional.</DialogDescription></DialogHeader>
        <div className="space-y-2"><Label htmlFor="final-comment">Comentario final (opcional)</Label><Textarea id="final-comment" maxLength={10000} value={finalComment} onChange={(event) => setFinalComment(event.target.value)} /></div>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={() => setStep("closed")}>Cancelar</Button>
          <Button type="button" disabled={pending} onClick={approve}>{pending ? "Guardando…" : "Aprobar entrega"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
}
