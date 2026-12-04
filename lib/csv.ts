/**
 * CSV for spreadsheets used in Peru: ";" separated, UTF-8 with BOM so Excel shows accents,
 * and cells that start like a formula (=, +, -, @) neutralised against formula injection.
 */

export const CSV_BOM = "﻿"

/** Quotes a CSV cell and neutralises spreadsheet formula injection */
export function csvCell(value: unknown): string {
    let text = value === null || value === undefined ? "" : String(value)
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
}

export function toCsv(rows: unknown[][], separator = ";"): string {
    return CSV_BOM + rows.map((r) => r.map(csvCell).join(separator)).join("\r\n")
}

/**
 * Parses CSV text (RFC 4180 quoting, CRLF or LF). The separator is detected from the
 * header line: ";" (Excel in Spanish), "," or tab. Empty trailing lines are dropped.
 */
export function parseCsv(input: string): string[][] {
    const text = input.replace(/^﻿/, "")
    const firstLine = text.split(/\r?\n/, 1)[0] ?? ""
    const count = (ch: string) => firstLine.split(ch).length - 1
    const separator = [";", ",", "\t"].sort((a, b) => count(b) - count(a))[0]

    const rows: string[][] = []
    let row: string[] = []
    let cell = ""
    let quoted = false

    for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (quoted) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    cell += '"'
                    i++
                } else {
                    quoted = false
                }
            } else {
                cell += ch
            }
            continue
        }
        if (ch === '"') {
            quoted = true
        } else if (ch === separator) {
            row.push(cell)
            cell = ""
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n") i++
            row.push(cell)
            rows.push(row)
            row = []
            cell = ""
        } else {
            cell += ch
        }
    }
    if (cell !== "" || row.length > 0) {
        row.push(cell)
        rows.push(row)
    }
    return rows.filter((r) => r.some((c) => c.trim() !== ""))
}

/** Undoes csvCell's formula guard: "'-5" back to "-5" */
export function cleanCell(value: string | undefined): string {
    const v = (value ?? "").trim()
    return /^'[=+\-@]/.test(v) ? v.slice(1) : v
}
