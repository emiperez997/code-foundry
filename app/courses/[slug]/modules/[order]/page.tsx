import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { positiveOrder } from "@/lib/auth/validation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getCourseStatus } from "@/lib/certificates/status";
import { CourseStatus } from "@/components/course-status";
import { ModuleProgressForm } from "@/components/module-progress-form";
import { LessonContent } from "@/components/lesson-content";
import { getLesson } from "@/lib/courses/lessonCache";

function loadLessonSafely(slug: string, order: number) {
  try {
    return getLesson(slug, order);
  } catch (error) {
    // Invalid lessons are caught by the seed/CI validation; never break the page.
    console.error(`[module page] Lección inválida para ${slug}/${order}`, error);
    return null;
  }
}

type Props = { params: Promise<{ slug: string; order: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, order } = await params;
  const orderNum = positiveOrder(order);
  if (orderNum === null) return {};

  const course = await prisma.course.findUnique({ where: { slug, isPublished: true } });
  if (!course) return {};

  const mod = await prisma.module.findUnique({
    where: { courseId_order: { courseId: course.id, order: orderNum } },
  });
  if (!mod) return {};

  return {
    title: `${mod.title} — ${course.title}`,
  };
}

export default async function ModulePage({ params }: Props) {
  const { slug, order } = await params;
  const orderNum = positiveOrder(order);
  if (orderNum === null) notFound();

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect(`/login?callbackUrl=${encodeURIComponent(`/courses/${slug}/modules/${orderNum}`)}`);

  const course = await prisma.course.findUnique({
    where: { slug, isPublished: true },
    include: { modules: { orderBy: { order: "asc" }, include: { assignment: { select: { id: true, title: true } } } } },
  });
  if (!course) notFound();

  const mod = course.modules.find((m) => m.order === orderNum);
  if (!mod) notFound();

  const canSubmit = mod.assignment ? (await prisma.user.findUnique({ where: { id: userId }, select: { roles: true } }))?.roles.includes("STUDENT") : false;
  const enrolled = canSubmit && await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: course.id } } });

  const progress = userId
    ? await prisma.progress.findUnique({
        where: { userId_moduleId: { userId, moduleId: mod.id } },
      })
    : null;
  const isCompleted = !!progress;

  const isEnrolledInCourse = !!(await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: course.id } }, select: { id: true } }));
  const courseStatus = isEnrolledInCourse ? await getCourseStatus(userId, course.id) : null;

  const lesson = loadLessonSafely(slug, orderNum);
  if (!lesson) console.warn(`[module page] ${slug}/${orderNum} no tiene lección; se muestra el contexto del módulo.`);

  const totalModules = course.modules.length;
  const prevModule = course.modules.find((m) => m.order === orderNum - 1);
  const nextModule = course.modules.find((m) => m.order === orderNum + 1);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      {/* Back to course */}
      <Button variant="ghost" size="sm" className="-ml-2 mb-6" asChild>
        <Link href={`/courses/${slug}`}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          {course.title}
        </Link>
      </Button>

      {/* Module header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs">
            Módulo {mod.order} / {totalModules}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {course.level}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{mod.title}</h1>
      </div>

      <Separator className="mb-8" />

      {/* Module content */}
      {lesson ? (
        <LessonContent markdown={lesson.body} />
      ) : (
        <div className="rounded-lg border bg-muted/30 p-6">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium text-sm text-muted-foreground uppercase tracking-wide mb-2">
                Contexto del módulo
              </p>
              <p className="text-base leading-relaxed">{mod.description}</p>
            </div>
          </div>
        </div>
      )}

      <Separator className="my-8" />

      {mod.assignment && canSubmit && <div className="mb-8"><Button variant="outline" asChild><Link href={enrolled ? `/assignments/${mod.assignment.id}` : `/courses/${slug}`}>{enrolled ? `Ver entrega: ${mod.assignment.title}` : "Inscribirme para entregar"}</Link></Button><p className="mt-2 text-sm text-muted-foreground">La aprobación de esta entrega es independiente del avance de lectura.</p></div>}

      <div
        className={`mb-8 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
          isCompleted ? "border-success/30 bg-success-soft" : "bg-muted/30"
        }`}
      >
        <div>
          <h2 className="text-sm font-medium">Lectura de este módulo</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {isCompleted
              ? "Lectura completada. Puedes marcarlo pendiente si quieres repasarlo."
              : "Cuando lo termines, marca este módulo como leído."}
          </p>
        </div>

        <ModuleProgressForm
          key={isCompleted ? "completed" : "pending"}
          moduleId={mod.id}
          slug={slug}
          order={mod.order}
          isCompleted={isCompleted}
        />
      </div>

      {courseStatus ? <div className="mb-8"><CourseStatus status={courseStatus} courseSlug={slug} /></div> : null}

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {prevModule ? (
            <Button variant="outline" size="sm" className="min-h-11" asChild>
              <Link href={`/courses/${slug}/modules/${prevModule.order}`}>
                <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                Módulo anterior
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/courses/${slug}`}>
                <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                Volver al curso
              </Link>
            </Button>
          )}
        </div>

        <span className="text-xs text-muted-foreground">
          {mod.order} de {totalModules}
        </span>

        <div>
          {nextModule ? (
            <Button size="sm" className="min-h-11" asChild>
              <Link href={`/courses/${slug}/modules/${nextModule.order}`}>
                Siguiente módulo
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <Button variant="secondary" size="sm" asChild>
              <Link href={`/courses/${slug}`}>
                Finalizar curso
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Module index sidebar hint */}
      <div className="mt-10">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Módulos del curso
        </h2>
        <ol className="flex flex-col gap-1">
          {course.modules.map((m) => (
            <li key={m.id}>
              <Link
                href={`/courses/${slug}/modules/${m.order}`}
                aria-current={m.order === orderNum ? "page" : undefined}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted ${
                  m.order === orderNum
                    ? "bg-muted font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <span className="w-4 text-right text-xs tabular-nums">
                  {m.order}
                </span>
                <span className="truncate">{m.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
