/**
 * e2e/progress.spec.ts
 *
 * Tests for the critical flow: enroll → complete module → dashboard tracking.
 * Also covers regression cases for progress persistence and navigation.
 */

import { test, expect } from "@playwright/test"
import { cleanupTestUsers } from "./helpers/cleanup"
import { createTestUser, registerAndLogin } from "./helpers/auth"
import { setModuleProgress } from "./helpers/progress"

const COURSE_SLUG = "real-world-auth"
const FIRST_MODULE = 1

test.describe("Progress tracking (critical flow)", () => {
  let user: ReturnType<typeof createTestUser>

  test.beforeEach(async ({ page }) => {
    user = createTestUser()
    await registerAndLogin(page, user)
  })

  test.afterAll(() => {
    cleanupTestUsers()
  })

  test("completing a module marks it as completed in the module list", async ({
    page,
  }) => {
    // Enroll first
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)

    await setModuleProgress(page, "completed")
  })

  test("completed module appears in course detail with completed badge", async ({
    page,
  }) => {
    // Enroll and complete first module
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)
    await setModuleProgress(page, "completed")

    // Go back to course detail
    await page.goto(`/courses/${COURSE_SLUG}`)

    await expect(page.getByText("Leído", { exact: true }).first()).toBeVisible()
  })

  test("progress appears in dashboard under En progreso", async ({ page }) => {
    // Enroll
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)

    // Go to dashboard
    await page.goto("/dashboard")

    await expect(
      page.getByRole("heading", { name: "En progreso" }),
    ).toBeVisible()
    await expect(
      page.getByRole("heading", { level: 3, name: /autenticación para una aplicación real/i }),
    ).toBeVisible()
  })

  test("progress persists after navigating away and back", async ({ page }) => {
    // Enroll and complete first module
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)
    await setModuleProgress(page, "completed")

    // Navigate away
    await page.goto("/")

    // Come back to the module
    await page.goto(
      `/courses/${COURSE_SLUG}/modules/${FIRST_MODULE}`,
    )

    await expect(
      page.getByRole("button", { name: /marcar pendiente/i }),
    ).toBeVisible()
  })

  test("module can be marked as pending after being completed", async ({
    page,
  }) => {
    // Enroll and complete
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)
    await setModuleProgress(page, "completed")
    await setModuleProgress(page, "pending")
  })

  test("dashboard shows Aprobados section", async ({ page }) => {
    // Las secciones solo se muestran con al menos una inscripción
    await page.goto(`/courses/${COURSE_SLUG}`)
    await page.getByRole("button", { name: /empezar curso/i }).click()
    await page.waitForURL(/\/modules\//)
    await page.goto("/dashboard")

    await expect(
      page.getByRole("heading", { name: "Aprobados" }),
    ).toBeVisible()
  })
})
