import { expect, test } from "@playwright/test"

test("el modo oscuro respeta la preferencia del sistema y persiste la elección", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" })
  const page = await context.newPage()
  await page.goto("/")
  await expect(page.locator("html")).toHaveClass(/dark/)

  await page.getByRole("button", { name: "Cambiar a modo claro" }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)

  await page.reload()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
  await expect(page.getByRole("button", { name: "Cambiar a modo oscuro" })).toHaveAttribute("aria-pressed", "false")
  await context.close()
})
