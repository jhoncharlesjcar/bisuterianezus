/**
 * Legal and policy texts typed in Panel → Configuración, turned into blocks for the page.
 * Plain text only (no HTML reaches the page): a blank line starts a new paragraph, lines
 * starting with "-", "•" or "*" form a list, and a short line such as "2. Precios" or
 * "## Precios" becomes a heading.
 */

export type LegalBlock =
    | { type: "heading"; text: string }
    | { type: "paragraph"; text: string }
    | { type: "list"; items: string[] }

export const LEGAL_TEXT_MAX = 20000

const BULLET = /^\s*[-•*]\s+/
const HEADING = /^(?:#{1,3}\s+(.+)|(\d{1,2}\.\s+[^.]{1,80}))$/

export function parseLegalText(raw: string | null | undefined): LegalBlock[] {
    const text = String(raw ?? "").replace(/\r\n/g, "\n").slice(0, LEGAL_TEXT_MAX).trim()
    if (!text) return []

    const blocks: LegalBlock[] = []
    for (const chunk of text.split(/\n\s*\n/)) {
        const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean)
        if (lines.length === 0) continue

        // A heading line may open a paragraph or a list without a blank line in between
        const heading = lines[0].match(HEADING)
        if (heading && lines[0].length <= 90) {
            blocks.push({ type: "heading", text: (heading[1] ?? heading[2]).trim() })
            lines.shift()
            if (lines.length === 0) continue
        }

        if (lines.every((l) => BULLET.test(l))) {
            blocks.push({ type: "list", items: lines.map((l) => l.replace(BULLET, "")) })
        } else {
            blocks.push({ type: "paragraph", text: lines.join("\n") })
        }
    }
    return blocks
}
