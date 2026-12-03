'use client'
// features/studio/store/studio-store.ts
// Central Zustand store for all Studio state

import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { StudioConfig, StudioModule, ViewportSize, HistoryEntry, StudioVideo } from '../types/studio.types'
import { DEFAULT_STUDIO_CONFIG } from '../lib/config-defaults'

const MAX_HISTORY = 20

export type SaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error'

interface StudioState {
  // ─── Config ─────────────────────────────────────────────────────────────
  config: StudioConfig
  publishedConfig: StudioConfig | null
  isDirty: boolean                 // config !== publishedConfig
  isPublishing: boolean
  isSaving: boolean
  lastSavedAt: Date | null
  /** Draft auto-save: 'pending' = changes waiting for the debounce, 'error' = last save failed */
  saveState: SaveState
  saveError: string | null

  // ─── History (Undo/Redo) ─────────────────────────────────────────────────
  history: HistoryEntry[]
  historyIndex: number             // pointer into history array

  // ─── UI State ────────────────────────────────────────────────────────────
  activeModule: StudioModule
  viewport: ViewportSize
  selectedSectionId: string | null
  panelOpen: boolean

  // ─── Video Commerce ──────────────────────────────────────────────────────
  studioVideos: StudioVideo[]
  activeVideoId: string | null

  // ─── Actions: Config ──────────────────────────────────────────────────────
  updateConfig: <K extends keyof StudioConfig>(
    key: K,
    value: StudioConfig[K],
    description?: string
  ) => void
  setConfig: (config: StudioConfig) => void
  setPublishedConfig: (config: StudioConfig) => void
  resetToDraft: () => void

  // ─── Actions: History ─────────────────────────────────────────────────────
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // ─── Actions: Publishing ──────────────────────────────────────────────────
  setIsPublishing: (v: boolean) => void
  setIsSaving:     (v: boolean) => void
  setLastSavedAt:  (d: Date)    => void
  setSaveState:    (state: SaveState, error?: string | null) => void
  markClean:       ()            => void

  // ─── Actions: UI ──────────────────────────────────────────────────────────
  setActiveModule:    (m: StudioModule) => void
  setViewport:        (v: ViewportSize) => void
  setSelectedSection: (id: string | null) => void
  setPanelOpen:       (open: boolean) => void

  // ─── Actions: Video Commerce ─────────────────────────────────────────────
  setStudioVideos: (videos: StudioVideo[]) => void
  setActiveVideoId: (id: string | null) => void
  addStudioVideo: (video: StudioVideo) => void
  updateStudioVideo: (id: string, updates: Partial<StudioVideo>) => void
  deleteStudioVideo: (id: string) => void
}

export const useStudioStore = create<StudioState>()(
  subscribeWithSelector((set, get) => ({
    // ── Initial State ─────────────────────────────────────────────────────
    config:          DEFAULT_STUDIO_CONFIG,
    publishedConfig: null,
    isDirty:         false,
    isPublishing:    false,
    isSaving:        false,
    lastSavedAt:     null,
    saveState:       'idle',
    saveError:       null,

    history:      [],
    historyIndex: -1,

    activeModule:      'theme',
    viewport:          'desktop',
    selectedSectionId: null,
    panelOpen:         true,

    studioVideos:      [],
    activeVideoId:     null,

    // ── Config Actions ────────────────────────────────────────────────────
    updateConfig: (key, value, description = `Updated ${key}`) => {
      const { config, history, historyIndex } = get()
      const before = config[key]

      // Prune future history if we branched
      const trimmedHistory = history.slice(0, historyIndex + 1)

      const entry: HistoryEntry = {
        timestamp:   Date.now(),
        key,
        before,
        after:       value,
        description,
      }

      const newHistory = [...trimmedHistory, entry].slice(-MAX_HISTORY)

      set({
        config:       { ...config, [key]: value },
        history:      newHistory,
        historyIndex: newHistory.length - 1,
        isDirty:      true,
      })
    },

    setConfig: (config) => set({ config, isDirty: true }),

    setPublishedConfig: (config) =>
      set({ publishedConfig: config, isDirty: false }),

    resetToDraft: () => {
      const { publishedConfig } = get()
      if (publishedConfig) {
        set({ config: publishedConfig, isDirty: false, history: [], historyIndex: -1 })
      }
    },

    // ── History Actions ───────────────────────────────────────────────────
    undo: () => {
      const { config, history, historyIndex } = get()
      if (historyIndex < 0) return
      const entry = history[historyIndex]
      set({
        config:       { ...config, [entry.key]: entry.before },
        historyIndex: historyIndex - 1,
        isDirty:      true,
      })
    },

    redo: () => {
      const { config, history, historyIndex } = get()
      if (historyIndex >= history.length - 1) return
      const entry = history[historyIndex + 1]
      set({
        config:       { ...config, [entry.key]: entry.after },
        historyIndex: historyIndex + 1,
        isDirty:      true,
      })
    },

    canUndo: () => get().historyIndex >= 0,
    canRedo: () => get().historyIndex < get().history.length - 1,

    // ── Publishing Actions ────────────────────────────────────────────────
    setIsPublishing: (v) => set({ isPublishing: v }),
    setIsSaving:     (v) => set({ isSaving: v }),
    setLastSavedAt:  (d) => set({ lastSavedAt: d }),
    setSaveState:    (saveState, error = null) => set({ saveState, saveError: error }),
    markClean:       ()  => set({ isDirty: false }),

    // ── UI Actions ────────────────────────────────────────────────────────
    setActiveModule:    (m)    => set({ activeModule: m }),
    setViewport:        (v)    => set({ viewport: v }),
    setSelectedSection: (id)   => set({ selectedSectionId: id }),
    setPanelOpen:       (open) => set({ panelOpen: open }),

    // ── Video Commerce Actions ────────────────────────────────────────────
    setStudioVideos:    (videos)  => set({ studioVideos: videos }),
    setActiveVideoId:   (id)      => set({ activeVideoId: id }),
    addStudioVideo:     (video)   => set((state) => ({ studioVideos: [video, ...state.studioVideos] })),
    updateStudioVideo:  (id, updates) => set((state) => ({
      studioVideos: state.studioVideos.map((v) => v.id === id ? { ...v, ...updates } : v)
    })),
    deleteStudioVideo:  (id)      => set((state) => ({
      studioVideos: state.studioVideos.filter((v) => v.id !== id),
      activeVideoId: state.activeVideoId === id ? null : state.activeVideoId
    })),
  }))
)
