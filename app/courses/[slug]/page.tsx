import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { enrollInCourse } from "@/lib/actions/enrollment";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getCourseStatus } from "@/lib/certificates/status";
import { CourseStatus } from "@/components/course-status";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await prisma.course.findUnique({ where: { slug, isPublished: true } });
  if (!course) return {};
  return { title: course.title, description: course.summary };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const session = await auth();
  const userId = session?.user?.id;

  const course = await prisma.course.findUnique({
    where: { slug, isPublished: true },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          progress: {
            where: { userId: userId ?? "" },
            select: { id: true },
          },
        },
      },
      enrollments: {
        where: { userId: userId ?? "" },
        select: { id: true },
      },
    },
  });

  if (!course) notFound();

  const completedModules = course.modules.filter(
    (module) => module.progress.length > 0,
  ).length;
  const totalModules = course.modules.length;
  const isCourseCompleted =
    totalModules > 0 && completedModules === totalModules;
  const isEnrolled = course.enrollments.length > 0;
  const status = userId && isEnrolled ? await getCourseStatus(userId, course.id) : null;
  const certificate = status
    ? await prisma.certificate.findUnique({ where: { userId_courseId: { userId: userId!, courseId: course.id } }, select: { id: true, revokedAt: true } })
    : null;
  const nextModule =
    course.modules.find((module) => module.progress.length === 0) ??
    course.modules[0];

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      {/* Back */}
      <Button variant="ghost" size="sm" className="-ml-2 mb-6" asChild>
        <Link href="/courses">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Todos los cursos
        </Link>
      </Button>

      {/* Course header */}
      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{course.level}</Badge>
          <span className="text-sm text-muted-foreground">
            {totalModules} módulos
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
        <p className="mt-3 text-base text-muted-foreground">{course.summary}</p>
        {status ? (
          <div className="mt-5">
            <CourseStatus status={status} courseSlug={course.slug} hasCertificate={!!certificate} certificateRevoked={!!certificate?.revokedAt} />
          </div>
        ) : null}
      </div>

      <Separator className="mb-8" />

      {/* Module list */}
      <div>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <BookOpen aria-hidden="true" className="h-4 w-4" />
          Módulos
        </h2>

        <ol className="flex flex-col gap-2">
          {course.modules.map((mod) => {
            const isCompleted = mod.progress.length > 0;

            return (
              <li key={mod.id}>
                <Link
                  href={`/courses/${course.slug}/modules/${mod.order}`}
                  className={`group flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 ${
                    isCompleted ? "border-success/30 bg-success-soft/40" : ""
                  }`}
                >
                  {isCompleted ? (
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
                      <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                    </span>
                  ) : (
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium text-muted-foreground group-hover:border-primary group-hover:text-primary">
                      {mod.order}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium leading-snug">{mod.title}</p>
                      {isCompleted ? (
                        <Badge
                          variant="outline"
                          className="text-xs text-success"
                        >
                          Leído
                        </Badge>
                      ) : null}
                    </div>
                    {mod.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {mod.description}
                      </p>
                    )}
                  </div>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Start CTA */}
      <div className="mt-8 flex justify-end">
        {nextModule ? (
          isEnrolled ? (
            <Button
              variant={isCourseCompleted ? "secondary" : "default"}
              className="min-h-11"
              asChild
            >
              <Link
                href={`/courses/${course.slug}/modules/${nextModule.order}`}
              >
                {isCourseCompleted
                  ? "Repasar lectura"
                  : completedModules > 0
                    ? "Continuar curso"
                    : "Empezar curso"}
                <ArrowRight aria-hidden="true" className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <form action={enrollInCourse}>
              <input type="hidden" name="courseId" value={course.id} />
              <input type="hidden" name="slug" value={course.slug} />
              <input
                type="hidden"
                name="nextOrder"
                value={String(nextModule.order)}
              />
              <Button type="submit">Empezar curso</Button>
            </form>
          )
        ) : null}
      </div>
    </div>
  );
}
