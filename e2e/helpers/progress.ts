import { expect, type Page } from "@playwright/test"

// El formulario usa useActionState: un clic antes de la hidratación hace un GET
// nativo y no guarda nada, así que se espera a que la página termine de cargar.
export async function setModuleProgress(page: Page, to: "completed" | "pending") {
  await page.waitForLoadState("networkidle")
  const [action, result] =
    to === "completed" ? [/marcar completado/i, /marcar pendiente/i] : [/marcar pendiente/i, /marcar completado/i]
  await page.getByRole("button", { name: action }).click()
  await expect(page.getByRole("button", { name: result })).toBeVisible()
}
