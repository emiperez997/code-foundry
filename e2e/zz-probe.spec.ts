import { test } from "@playwright/test"
import { createTestUser, registerAndLogin } from "./helpers/auth"
for (let i = 0; i < 8; i++) test("probe " + i, async ({ page }) => {
  test.setTimeout(60000)
  await registerAndLogin(page, createTestUser())
  await page.goto("/courses/real-world-auth")
  await page.getByRole("button", { name: /empezar curso/i }).click()
  await page.waitForURL(/\/modules\//)
  await page.waitForLoadState("networkidle")
  await page.getByRole("button", { name: /marcar completado/i }).click()
  const ok = await page.getByRole("button", { name: /marcar pendiente/i }).waitFor({ timeout: 8000 }).then(() => true, () => false)
  console.log("RUN", i, ok ? "OK" : "STUCK")
})
