'use client'

import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Eye, EyeOff, GripVertical } from 'lucide-react'
import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { SECTION_LABELS, type SectionConfig, type SectionId } from '@/features/studio/types/section.types'
import { cn } from '@/lib/utils'

function SortableItem({
  section,
  isSelected,
  onSelect,
  onToggle,
}: {
  section: SectionConfig
  isSelected: boolean
  onSelect: () => void
  onToggle: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  })

  const style = {
    transform:  CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-2.5 px-3 py-2.5 mx-2 rounded border transition-all cursor-pointer group",
        isDragging
          ? "bg-white/10 border-white/20 shadow-lg shadow-black/40 z-50"
          : isSelected
            ? "bg-white/10 border-white/15"
            : "bg-white/3 border-white/6 hover:bg-white/5 hover:border-white/10"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        aria-label="Arrastrar para reordenar"
        className="text-white/20 hover:text-white/60 cursor-grab active:cursor-grabbing transition-colors touch-none"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <div className={cn(
        "w-1.5 h-4 rounded-full shrink-0",
        section.visible ? "bg-[#D4AF37]/60" : "bg-white/10"
      )} />

      <span className={cn(
        "flex-1 text-[11px] font-medium tracking-wide",
        section.visible ? "text-white/70" : "text-white/25 line-through"
      )}>
        {SECTION_LABELS[section.id] ?? section.id}
      </span>

      <button
        onClick={(e) => { e.stopPropagation(); onToggle() }}
        className={cn(
          "w-6 h-6 flex items-center justify-center rounded transition-all",
          section.visible ? "text-white/40 hover:text-white" : "text-white/20 hover:text-white/60"
        )}
        title={section.visible ? 'Ocultar sección' : 'Mostrar sección'}
      >
        {section.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      </button>
    </div>
  )
}

export function SectionOrderList() {
  const { config, updateConfig, selectedSectionId, setSelectedSection } = useStudioStore()
  const sections = [...config.sections.sections].sort((a, b) => a.order - b.order)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    })
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = sections.findIndex((s) => s.id === active.id)
    const newIndex = sections.findIndex((s) => s.id === over.id)
    const reordered = arrayMove(sections, oldIndex, newIndex).map((s, i) => ({
      ...s,
      order: i,
    }))

    const next = { sections: reordered }
    updateConfig('sections', next, 'Reordered sections')
    saveDraft('sections', next).catch(() => null)
  }, [sections, updateConfig])

  const toggleVisibility = useCallback((id: SectionId) => {
    const updated = config.sections.sections.map((s) =>
      s.id === id ? { ...s, visible: !s.visible } : s
    )
    const next = { sections: updated }
    updateConfig('sections', next, `Toggle visibility: ${id}`)
    saveDraft('sections', next).catch(() => null)
  }, [config.sections, updateConfig])

  return (
    <div>
      <p className="px-4 pt-5 pb-1 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
        Secciones del Sitio
      </p>
      <p className="px-4 pb-4 text-[10px] text-white/20 leading-relaxed">
        Arrastra para reordenar, usa el ojo para mostrar u ocultar y haz clic para editar.
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-1.5">
            {sections.map((section) => (
              <SortableItem
                key={section.id}
                section={section}
                isSelected={selectedSectionId === section.id}
                onSelect={() => setSelectedSection(selectedSectionId === section.id ? null : section.id)}
                onToggle={() => toggleVisibility(section.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
