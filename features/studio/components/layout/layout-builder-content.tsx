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
import { GripVertical } from 'lucide-react'
import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import type { SectionConfig, SectionId } from '@/features/studio/types/section.types'
import { cn } from '@/lib/utils'

const SECTION_LABELS: Record<SectionId, string> = {
  hero:         'Hero',
  about:        'Sobre Nosotros',
  lookbook:     'Lookbook',
  collections:  'Colecciones',
  promotions:   'Promociones',
  videoCommerce: 'Video Commerce',
  products:     'Productos',
  testimonials: 'Testimonios',
  newsletter:   'Newsletter',
  instagram:    'Instagram',
  footer:       'Footer',
}

function SortableItem({ section, displayIndex }: { section: SectionConfig; displayIndex: number }) {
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
      className={cn(
        "flex items-center gap-2.5 px-3 py-3 mx-2 rounded border transition-all",
        isDragging
          ? "bg-white/10 border-white/20 shadow-lg shadow-black/40 z-50"
          : "bg-white/3 border-white/6 hover:bg-white/5 hover:border-white/10"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="text-white/20 hover:text-white/60 cursor-grab active:cursor-grabbing transition-colors touch-none"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      {/* Visibility indicator */}
      <div className={cn(
        "w-1.5 h-4 rounded-full shrink-0",
        section.visible ? "bg-[#D4AF37]/60" : "bg-white/10"
      )} />

      <span className={cn(
        "flex-1 text-[11px] font-medium tracking-wide",
        section.visible ? "text-white/70" : "text-white/25"
      )}>
        {SECTION_LABELS[section.id]}
      </span>

      <span className="text-[9px] text-white/20 font-mono">#{displayIndex}</span>
    </div>
  )
}

export function LayoutBuilderContent() {
  const { config, updateConfig } = useStudioStore()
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

  return (
    <div className="pb-8">
      <p className="px-4 pt-5 pb-1 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
        Orden de Secciones
      </p>
      <p className="px-4 pb-4 text-[10px] text-white/20 leading-relaxed">
        Arrastra para reorganizar la página principal.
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
            {sections.map((section, idx) => (
              <SortableItem key={section.id} section={section} displayIndex={idx + 1} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
