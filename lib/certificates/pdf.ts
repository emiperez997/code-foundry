import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib"
import { CERTIFICATE_ISSUER } from "./config"

/**
 * Helvetica estándar solo codifica WinAnsi. Normalizamos (NFC), quitamos controles y
 * sustituimos lo que no sea Latin-1 imprimible por "?" para que la generación nunca falle.
 */
export function sanitizePdfText(text: string): string {
  let out = ""
  for (const char of text.normalize("NFC").replace(/\s+/g, " ").trim()) {
    const code = char.codePointAt(0) as number
    out += (code >= 0x20 && code <= 0x7e) || (code >= 0xa1 && code <= 0xff) || char === " " ? char : "?"
  }
  return out
}

export type CertificatePdfData = {
  recipientName: string
  courseTitle: string
  issuedAt: Date
  code: string
  verifyUrl: string
  revoked?: boolean
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ""
  const push = (word: string) => {
    // palabras más largas que la línea se parten por caracteres
    let rest = word
    while (font.widthOfTextAtSize(rest, size) > maxWidth && rest.length > 1) {
      let n = rest.length - 1
      while (n > 1 && font.widthOfTextAtSize(rest.slice(0, n), size) > maxWidth) n--
      lines.push(rest.slice(0, n))
      rest = rest.slice(n)
    }
    line = rest
  }
  for (const word of text.split(" ")) {
    const candidate = line ? `${line} ${word}` : word
    if (!line || font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      if (!line && font.widthOfTextAtSize(word, size) > maxWidth) push(word)
      else line = candidate
    } else {
      lines.push(line)
      line = ""
      if (font.widthOfTextAtSize(word, size) > maxWidth) push(word)
      else line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

export async function generateCertificatePdf(data: CertificatePdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle("Certificado CodeFoundry")
  pdf.setProducer(CERTIFICATE_ISSUER)
  const page = pdf.addPage([842, 595]) // A4 apaisado
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const serif = await pdf.embedFont(StandardFonts.TimesRoman)
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold)
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic)
  const { width } = page.getSize()
  const maxWidth = width - 160
  const ink = rgb(0.1, 0.1, 0.12)
  const muted = rgb(0.32, 0.32, 0.36)

  const center = (text: string, y: number, size: number, font: PDFFont, color = ink) =>
    page.drawText(text, { x: (width - font.widthOfTextAtSize(text, size)) / 2, y, size, font, color })

  // Texto que se reduce de tamaño y, si hace falta, se ajusta en líneas.
  const fitted = (raw: string, y: number, start: number, min: number, font: PDFFont): number => {
    const text = sanitizePdfText(raw) || "?"
    let size = start
    while (size > min && font.widthOfTextAtSize(text, size) > maxWidth) size -= 1
    const lines = wrap(text, font, size, maxWidth).slice(0, 3)
    lines.forEach((line, i) => center(line, y - i * (size + 4), size, font))
    return y - lines.length * (size + 4)
  }

  // Paleta Forja: ámbar quemado (primario), ámbar (acento) y fondo crema.
  const burnt = rgb(0xc2 / 255, 0x41 / 255, 0x0c / 255)
  const amber = rgb(0xf5 / 255, 0x9e / 255, 0x0b / 255)
  page.drawRectangle({ x: 0, y: 0, width, height: 595, color: rgb(0xfa / 255, 0xf7 / 255, 0xf2 / 255) })
  // Marco fino doble
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: 595 - 48, borderColor: burnt, borderWidth: 1.5 })
  page.drawRectangle({ x: 32, y: 32, width: width - 64, height: 595 - 64, borderColor: amber, borderWidth: 0.5 })

  center(sanitizePdfText(CERTIFICATE_ISSUER), 520, 20, serifBold, burnt)
  center("CERTIFICADO DE APROBACIÓN", 480, 14, serif, muted)
  center("Se certifica que", 430, 14, serif, muted)
  let y = fitted(data.recipientName, 390, 36, 16, serifBold)
  center("aprobó el curso", y - 12, 14, serif, muted)
  y = fitted(data.courseTitle, y - 50, 26, 14, serifBold)
  const date = data.issuedAt.toISOString().slice(0, 10)
  center(`Fecha de emisión: ${date}`, y - 30, 12, regular, muted)
  center(`Emitido por ${sanitizePdfText(CERTIFICATE_ISSUER)}`, y - 48, 12, regular, muted)

  // Sello con el acento (abajo a la izquierda)
  page.drawCircle({ x: 130, y: 120, size: 38, color: amber })
  page.drawCircle({ x: 130, y: 120, size: 31, borderColor: rgb(1, 1, 1), borderWidth: 1.5 })
  const seal = "CF"
  page.drawText(seal, { x: 130 - serifBold.widthOfTextAtSize(seal, 22) / 2, y: 112, size: 22, font: serifBold, color: ink })

  // Firma (abajo a la derecha)
  page.drawLine({ start: { x: 600, y: 130 }, end: { x: 760, y: 130 }, thickness: 0.8, color: ink })
  const sig = "CodeFoundry"
  page.drawText(sig, { x: 680 - serifItalic.widthOfTextAtSize(sig, 20) / 2, y: 136, size: 20, font: serifItalic, color: burnt })
  page.drawText("Firma", { x: 680 - regular.widthOfTextAtSize("Firma", 9) / 2, y: 117, size: 9, font: regular, color: muted })

  center(`Código de verificación: ${sanitizePdfText(data.code)}`, 95, 12, bold)
  center(`Verifica en: ${sanitizePdfText(data.verifyUrl)}`, 75, 10, regular, muted)
  if (data.revoked) center("CERTIFICADO REVOCADO", 50, 12, bold, rgb(0.6, 0, 0))
  return pdf.save()
}
