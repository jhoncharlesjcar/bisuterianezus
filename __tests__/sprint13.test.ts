import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { MAX_HISTORY, MERGE_WINDOW_MS, recordEdit, type HistoryState } from "@/features/studio/lib/history"
import type { HistoryEntry } from "@/features/studio/types/studio.types"

const edit = (key: string, before: unknown, after: unknown, timestamp: number, description = `Updated ${key}`) =>
    ({ key, before, after, timestamp, description }) as unknown as HistoryEntry

const empty: HistoryState = { history: [], historyIndex: -1, lastEditAt: 0 }

describe("Studio undo history", () => {
    it("turns a slider drag (many quick edits of one module) into one step", () => {
        let s = empty
        for (let i = 1; i <= 30; i++) s = recordEdit(s, edit("header", i - 1, i, 1000 + i * 16))
        expect(s.history).toHaveLength(1)
        expect(s.history[0].before).toBe(0)
        expect(s.history[0].after).toBe(30)
    })

    it("starts a new step after a pause, on another module or another field", () => {
        let s = recordEdit(empty, edit("header", 0, 1, 1000))
        s = recordEdit(s, edit("header", 1, 2, 1000 + MERGE_WINDOW_MS + 1))
        s = recordEdit(s, edit("footer", "a", "b", 3000))
        s = recordEdit(s, edit("footer", "b", "c", 3100, "Changed slogan"))
        expect(s.history.map((e) => e.after)).toEqual([1, 2, "b", "c"])
        expect(s.historyIndex).toBe(3)
    })

    it("does not merge into a step that was undone and redone", () => {
        let s = recordEdit(empty, edit("header", 0, 1, 1000))
        s = { ...s, lastEditAt: 0 } // undo + redo reset it in the store
        s = recordEdit(s, edit("header", 1, 2, 1100))
        expect(s.history).toHaveLength(2)
    })

    it("drops undone steps when a new edit branches off, and keeps the last 100", () => {
        let s = recordEdit(empty, edit("header", 0, 1, 1000))
        s = recordEdit(s, edit("footer", 0, 1, 5000))
        s = { ...s, historyIndex: 0, lastEditAt: 0 } // undo the footer change
        s = recordEdit(s, edit("seo", 0, 1, 9000))
        expect(s.history.map((e) => e.key)).toEqual(["header", "seo"])

        let long = empty
        for (let i = 0; i < MAX_HISTORY + 15; i++) long = recordEdit(long, edit("header", i, i + 1, i * 10_000))
        expect(long.history).toHaveLength(MAX_HISTORY)
        expect(long.history[0].before).toBe(15)
        expect(long.historyIndex).toBe(MAX_HISTORY - 1)
    })
})

describe("Studio reset", () => {
    const actions = readFileSync(join(process.cwd(), "features/studio/actions/config.actions.ts"), "utf8")
    const reset = actions.slice(actions.indexOf("export async function resetConfigToDefaults"))

    it("keeps a version of the live design before publishing the defaults", () => {
        const backup = reset.indexOf("studio_versions")
        const publish = reset.indexOf("publishConfig(DEFAULT_STUDIO_CONFIG")
        expect(backup).toBeGreaterThan(-1)
        expect(publish).toBeGreaterThan(backup)
        expect(reset).toMatch(/if \(backupError\)[\s\S]*return \{ success: false/)
    })

    it("no longer deletes the published config or other admins' drafts", () => {
        expect(reset).not.toMatch(/from\('studio_config'\)\.delete/)
        expect(reset).not.toMatch(/from\('studio_drafts'\)\.delete/)
    })
})

function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) return sourceFiles(path)
        return /\.(ts|tsx)$/.test(name) ? [path] : []
    })
}

describe("Panel and Studio dialogs", () => {
    it("use the panel's own dialogs and notices, never the browser's", () => {
        const files = ["app/admin", "components/admin", "features/studio"].flatMap((d) => sourceFiles(join(process.cwd(), d)))
        const native = files.filter((f) => /(?<![\w.])(alert|prompt)\(|window\.(alert|confirm|prompt)\(/.test(readFileSync(f, "utf8")))
        expect(native).toEqual([])
    })
})
