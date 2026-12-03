'use client'
// features/studio/lib/use-draft-autosave.ts
// One place saves Studio drafts: debounced, only the keys that changed, with a real
// saved / error state for the topbar and a warning before leaving with unsaved work.

import { useCallback, useEffect, useRef } from 'react'
import { useStudioStore } from '../store/studio-store'
import { saveDraft } from '../actions/draft.actions'
import { STUDIO_CONFIG_KEYS } from './config-defaults'
import type { StudioConfig } from '../types/studio.types'

const DEBOUNCE_MS = 1200

type Snapshot = Partial<Record<keyof StudioConfig, string>>

function snapshotOf(config: StudioConfig): Snapshot {
  const snap: Snapshot = {}
  for (const key of STUDIO_CONFIG_KEYS) snap[key] = JSON.stringify(config[key])
  return snap
}

function friendlyError(raw?: string): string {
  if (!raw) return 'No se pudo guardar el borrador.'
  if (/auth|autoriz|permission|denied|jwt/i.test(raw)) return 'Tu sesión expiró. Vuelve a iniciar sesión para guardar.'
  if (/fetch|network|failed to fetch/i.test(raw)) return 'Sin conexión. Reintentaremos al volver la conexión.'
  return 'No se pudo guardar el borrador. Reintenta en unos segundos.'
}

export function useDraftAutosave() {
  const saved = useRef<Snapshot>(snapshotOf(useStudioStore.getState().config))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlight = useRef<Promise<boolean> | null>(null)

  /** Saves every key that differs from the last saved copy. Resolves to true when all saved. */
  const flush = useCallback(async (): Promise<boolean> => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    if (inFlight.current) await inFlight.current

    const { config, setSaveState, setLastSavedAt } = useStudioStore.getState()
    const current = snapshotOf(config)
    const changed = STUDIO_CONFIG_KEYS.filter((k) => current[k] !== saved.current[k])
    if (changed.length === 0) {
      if (useStudioStore.getState().saveState === 'pending') setSaveState('saved')
      return true
    }

    setSaveState('saving')
    const run = (async () => {
      for (const key of changed) {
        try {
          const result = await saveDraft(key, config[key])
          if (!result.success) {
            setSaveState('error', friendlyError(result.error))
            return false
          }
          saved.current[key] = current[key]
        } catch (e) {
          setSaveState('error', friendlyError(String(e)))
          return false
        }
      }
      setLastSavedAt(new Date())
      // Edits made while saving are picked up by the next debounce
      const stillChanged = STUDIO_CONFIG_KEYS.some(
        (k) => JSON.stringify(useStudioStore.getState().config[k]) !== saved.current[k]
      )
      setSaveState(stillChanged ? 'pending' : 'saved')
      return true
    })()
    inFlight.current = run
    try {
      return await run
    } finally {
      inFlight.current = null
    }
  }, [])

  /** After publishing, the published config is the new baseline: nothing left to save. */
  const markSaved = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    saved.current = snapshotOf(useStudioStore.getState().config)
    useStudioStore.getState().setSaveState('idle')
  }, [])

  // Debounced save on every config change
  useEffect(() => {
    const unsubscribe = useStudioStore.subscribe(
      (state) => state.config,
      (config) => {
        // Same content in a new object (a reload of the same config) is not an edit
        const current = snapshotOf(config)
        if (STUDIO_CONFIG_KEYS.every((k) => current[k] === saved.current[k])) return
        useStudioStore.getState().setSaveState('pending')
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => { void flush() }, DEBOUNCE_MS)
      }
    )
    return () => {
      unsubscribe()
      if (timer.current) clearTimeout(timer.current)
    }
  }, [flush])

  // Retry after a failure when the connection comes back
  useEffect(() => {
    const onOnline = () => {
      if (useStudioStore.getState().saveState === 'error') void flush()
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [flush])

  // Warn before closing the tab while changes are not saved yet
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const { saveState } = useStudioStore.getState()
      if (saveState === 'pending' || saveState === 'saving' || saveState === 'error') {
        void flush()
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [flush])

  return { flush, markSaved }
}
