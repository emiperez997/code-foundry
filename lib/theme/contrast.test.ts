import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const css = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8")

function tokens(selector: string): Record<string, [number, number, number]> {
  const block = css.match(new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))?.[1] ?? ""
  const out: Record<string, [number, number, number]> = {}
  for (const [, name, h, s, l] of block.matchAll(/--([a-z-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/g)) out[name] = [Number(h), Number(s) / 100, Number(l) / 100]
  return out
}

function luminance([h, s, l]: [number, number, number]) {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4))
}
export function contrast(a: [number, number, number], b: [number, number, number]) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// [texto, fondo]: todos son texto y deben cumplir WCAG AA (>= 4.5:1).
const pairs: [string, string][] = [
  ["foreground", "background"], ["card-foreground", "card"], ["popover-foreground", "popover"],
  ["primary-foreground", "primary"], ["primary", "background"], ["primary", "card"],
  ["secondary-foreground", "secondary"], ["muted-foreground", "background"], ["muted-foreground", "muted"], ["muted-foreground", "card"],
  ["accent-foreground", "accent"], ["highlight-foreground", "highlight"],
  ["destructive-foreground", "destructive"], ["destructive-soft-foreground", "destructive-soft"],
  ["success-foreground", "success"], ["success-soft-foreground", "success-soft"],
  ["warning-foreground", "warning"], ["warning-soft-foreground", "warning-soft"],
]

describe.each([[":root"], [".dark"]])("tema %s", (selector) => {
  const theme = tokens(selector)
  it.each(pairs)("%s sobre %s cumple AA", (fg, bg) => {
    expect(theme[fg], fg).toBeDefined()
    expect(theme[bg], bg).toBeDefined()
    expect(contrast(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5)
  })
})
