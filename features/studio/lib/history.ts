// features/studio/lib/history.ts
// Undo/redo history of the Studio. Pure, so the store and the tests share it.

import type { HistoryEntry } from '../types/studio.types'

/** Steps kept. Each one holds only the module that changed, so this stays small. */
export const MAX_HISTORY = 100

/**
 * Edits to the same module closer than this are one step: dragging a slider or typing a
 * word fires dozens of updates, and each used to take a step (20 in all), so one drag
 * wiped out everything that could be undone.
 */
export const MERGE_WINDOW_MS = 1000

export interface HistoryState {
  history: HistoryEntry[]
  historyIndex: number
  /** When the last edit was recorded; 0 after undo/redo so the next edit starts a new step */
  lastEditAt: number
}

export function recordEdit(state: HistoryState, entry: HistoryEntry): HistoryState {
  const { history, historyIndex, lastEditAt } = state
  const last = history[historyIndex]
  const atEnd = historyIndex === history.length - 1

  if (
    last &&
    atEnd &&
    last.key === entry.key &&
    last.description === entry.description &&
    entry.timestamp - lastEditAt < MERGE_WINDOW_MS
  ) {
    // Same gesture: keep where it started, move where it ends
    const merged = { ...last, after: entry.after, timestamp: entry.timestamp }
    return { history: [...history.slice(0, -1), merged], historyIndex, lastEditAt: entry.timestamp }
  }

  // Undone steps are dropped once a new edit branches off
  const next = [...history.slice(0, historyIndex + 1), entry].slice(-MAX_HISTORY)
  return { history: next, historyIndex: next.length - 1, lastEditAt: entry.timestamp }
}
