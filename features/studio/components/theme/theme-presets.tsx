'use client'
// features/studio/components/theme/theme-presets.tsx

import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2, Check, Sparkles } from 'lucide-react'
import { listPresets, createPreset, deletePreset } from '@/features/studio/actions/theme.actions'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { StudioThemePreset } from '@/features/studio/types/studio.types'
import { cn } from '@/lib/utils'

export function ThemePresets() {
  const [presets, setPresets] = useState<StudioThemePreset[]>([])
  const [loading, setLoading] = useState(true)
  const [newPresetName, setNewPresetName] = useState('')
  const [saving, setSaving] = useState(false)
  const { config, updateConfig } = useStudioStore()
  const activeColors = config.theme.colors

  const load = useCallback(async () => {
    setLoading(true)
    const data = await listPresets()
    setPresets(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleApply = useCallback((preset: StudioThemePreset) => {
    updateConfig('theme', preset.config, `Applied preset: ${preset.name}`)
  }, [updateConfig])

  const handleSave = useCallback(async () => {
    if (!newPresetName.trim()) return
    setSaving(true)
    const previewColor = activeColors.primary
    const res = await createPreset(newPresetName.trim(), config.theme, previewColor)
    if (res.success) {
      setNewPresetName('')
      await load()
    } else {
      alert(res.error || 'Error al guardar el preset')
    }
    setSaving(false)
  }, [newPresetName, config.theme, activeColors.primary, load])

  const handleDelete = useCallback(async (id: string, name: string) => {
    if (!confirm(`¿Eliminar el preset personalizado "${name}"?`)) return
    const res = await deletePreset(id)
    if (res.success) {
      await load()
    } else {
      alert(res.error || 'Error al eliminar')
    }
  }, [load])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <div className="w-4 h-4 border border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="px-4 py-2 space-y-4">
      {/* Preset Grid */}
      <div className="grid grid-cols-2 gap-2">
        {presets.map((preset) => {
          // Check if active theme matches this preset (basic color comparison)
          const isActive = 
            config.theme.colors.primary.toLowerCase() === preset.config.colors.primary.toLowerCase() &&
            config.theme.colors.background.toLowerCase() === preset.config.colors.background.toLowerCase()

          return (
            <button
              key={preset.id}
              onClick={() => handleApply(preset)}
              className={cn(
                "flex flex-col items-start p-2.5 rounded border text-left transition-all relative group",
                isActive
                  ? "bg-white/10 border-[#D4AF37]"
                  : "bg-white/3 border-white/6 hover:bg-white/5 hover:border-white/10"
              )}
            >
              {/* Preview bubble */}
              <div className="flex gap-1.5 mb-2 items-center">
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white/10"
                  style={{ backgroundColor: preset.previewColor }}
                />
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white/10"
                  style={{ backgroundColor: preset.config.colors.background }}
                />
              </div>

              <span className="text-[10px] font-semibold text-white/80 truncate w-full">{preset.name}</span>
              <span className="text-[8px] text-white/30 uppercase tracking-widest mt-0.5">
                {preset.isSystem ? 'Sistema' : 'Usuario'}
              </span>

              {/* Status or Delete icon */}
              {isActive && (
                <div className="absolute top-1.5 right-1.5 text-[#D4AF37]">
                  <Check className="w-3 h-3" />
                </div>
              )}

              {!preset.isSystem && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(preset.id, preset.name)
                  }}
                  className="absolute top-1.5 right-1.5 text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded"
                  title="Eliminar preset"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              )}
            </button>
          )
        })}
      </div>

      {/* Save current theme as preset */}
      <div className="border-t border-white/6 pt-3 space-y-2">
        <label className="block text-[9px] text-white/40 uppercase tracking-wider">Guardar actual como preset</label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={newPresetName}
            onChange={(e) => setNewPresetName(e.target.value)}
            placeholder="Ej: Oro Rosa Otoñal"
            disabled={saving}
            className="flex-1 bg-white/5 border border-white/10 rounded px-2.5 py-1 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20"
          />
          <button
            onClick={handleSave}
            disabled={saving || !newPresetName.trim()}
            className={cn(
              "flex items-center justify-center w-7 h-7 rounded shrink-0 transition-colors",
              newPresetName.trim() && !saving
                ? "bg-[#D4AF37] text-black hover:bg-[#C9A84C]"
                : "bg-white/5 text-white/20 cursor-not-allowed"
            )}
            title="Guardar Preset"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
