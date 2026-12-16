/**
 * e2e/auth.spec.ts
 *
 * Tests for registration, login, and route protection.
 */

import { test, expect } from "@playwright/test"
import { cleanupTestUsers } from "./helpers/cleanup"
import { createTestUser, loginUser, registerAndLogin } from "./helpers/auth"

test.describe("Authentication", () => {
  let user: ReturnType<typeof createTestUser>

  test.beforeEach(() => {
    user = createTestUser()
  })

  test.afterAll(() => {
    cleanupTestUsers()
  })

  test("user can register and is signed in on the catalog", async ({ page }) => {
    await registerAndLogin(page, user)

    await expect(page).toHaveURL(/\/courses$/)
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible()
  })

  test("user can log in with the registered credentials", async ({ page }) => {
    await registerAndLogin(page, user)
    await page.context().clearCookies()

    await loginUser(page, user)

    await page.waitForURL(/\/courses$/)
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible()
  })

  test("shows error on login with wrong password", async ({ page }) => {
    await registerAndLogin(page, user)
    await page.context().clearCookies()

    await loginUser(page, { ...user, password: "wrongpassword" })

    await expect(
      page.getByText("Email o contraseña incorrectos."),
    ).toBeVisible()
  })

  test("unauthenticated user is redirected to login when accessing a module", async ({
    page,
  }) => {
    await page.goto("/courses/real-world-auth/modules/1")

    await expect(page).toHaveURL(/\/login/)
  })

  test("navbar shows Dashboard link after login", async ({ page }) => {
    await registerAndLogin(page, user)

    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible()
  })
})
