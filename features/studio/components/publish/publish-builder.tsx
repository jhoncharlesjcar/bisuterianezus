'use client'
// features/studio/components/publish/publish-builder.tsx

import React, { useEffect, useState, useCallback } from 'react'
import { Calendar, Upload, Clock, Trash2, CheckCircle2, XCircle } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { publishConfig } from '@/features/studio/actions/config.actions'
import { getScheduledPublishes, schedulePublish, cancelScheduledPublish } from '@/features/studio/actions/publish.actions'
import type { ScheduledPublish } from '@/features/studio/types/publish.types'
import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { useConfirm } from "@/components/admin/confirm-dialog"

export function PublishBuilder() {
  const [confirm, confirmDialog] = useConfirm()
  const { config, isDirty, isPublishing, setIsPublishing, setPublishedConfig, markClean } = useStudioStore()
  
  const [scheduled, setScheduled] = useState<ScheduledPublish[]>([])
  const [loadingScheduled, setLoadingScheduled] = useState(true)

  // Publish immediate inputs
  const [labelImmediate, setLabelImmediate] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Schedule inputs
  const [scheduleDate, setScheduleDate] = useState('')
  const [labelSchedule, setLabelSchedule] = useState('')
  const [scheduling, setScheduling] = useState(false)

  const loadScheduled = useCallback(async () => {
    setLoadingScheduled(true)
    const list = await getScheduledPublishes()
    setScheduled(list)
    setLoadingScheduled(false)
  }, [])

  useEffect(() => {
    loadScheduled()
  }, [loadScheduled])

  const handleImmediatePublish = async () => {
    setErrorMessage('')
    setSuccessMessage('')
    setIsPublishing(true)
    try {
      const result = await publishConfig(config, labelImmediate)
      if (result.success) {
        setPublishedConfig(config)
        markClean()
        setSuccessMessage('¡Sitio web publicado con éxito!')
        setLabelImmediate('')
        loadScheduled()
      } else {
        setErrorMessage(result.error || 'Ocurrió un error al publicar.')
      }
    } catch (err) {
      setErrorMessage('Ocurrió un error al procesar tu solicitud.')
    } finally {
      setIsPublishing(false)
    }
  }

  const handleSchedulePublish = async () => {
    if (!scheduleDate) {
      setErrorMessage('Por favor selecciona una fecha y hora.')
      return
    }

    setErrorMessage('')
    setSuccessMessage('')
    setScheduling(true)

    try {
      const targetDate = new Date(scheduleDate).toISOString()
      const result = await schedulePublish(targetDate, labelSchedule, config)
      if (result.success) {
        setSuccessMessage(`Publicación programada correctamente para el ${format(new Date(targetDate), "dd/MM/yyyy 'a las' HH:mm", { locale: es })}.`)
        setScheduleDate('')
        setLabelSchedule('')
        loadScheduled()
      } else {
        setErrorMessage(result.error || 'No se pudo programar la publicación.')
      }
    } catch (err) {
      setErrorMessage('Error al programar.')
    } finally {
      setScheduling(false)
    }
  }

  const handleCancelPublish = async (id: string) => {
    if (!(await confirm({ title: "¿Cancelar esta publicación programada?", description: "Los cambios no se publicarán en la fecha prevista. Tus borradores no se pierden.", confirmLabel: "Cancelar publicación", cancelLabel: "Mantener", tone: "danger" }))) return
    const result = await cancelScheduledPublish(id)
    if (result.success) {
      loadScheduled()
      setSuccessMessage('Publicación cancelada correctamente.')
    } else {
      setErrorMessage('Error al cancelar la publicación programada.')
    }
  }

  return (
    <div className="pb-8 space-y-6">
      {/* Messages */}
      {errorMessage && (
        <div className="mx-4 p-3 bg-red-950/30 border border-red-900/50 rounded text-red-400 text-[11px] leading-relaxed">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="mx-4 p-3 bg-green-950/30 border border-green-900/50 rounded text-green-400 text-[11px] leading-relaxed">
          {successMessage}
        </div>
      )}

      {/* Immediate Publish Section */}
      <div className="space-y-4">
        <p className="px-4 pt-5 pb-1 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
          Publicación Inmediata
        </p>
        
        <div className="mx-4 p-4 bg-white/3 border border-white/6 rounded-lg space-y-4">
          <p className="text-[10px] text-white/55 leading-normal">
            Esta acción guardará un historial de versión y publicará todo el borrador actual inmediatamente en el sitio web de producción.
          </p>

          <div>
            <label htmlFor="publish-label-de-version-opcional" className="block text-[8px] text-white/55 uppercase tracking-widest mb-1.5 font-bold">Label de Versión (Opcional)</label>
            <input id="publish-label-de-version-opcional"
              type="text"
              value={labelImmediate}
              onChange={(e) => setLabelImmediate(e.target.value)}
              placeholder="Ej: Campaña Invierno 2026"
              className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none"
            />
          </div>

          <button
            onClick={handleImmediatePublish}
            disabled={isPublishing || !isDirty}
            className="w-full flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#C9A84C] text-black h-9 rounded text-[10px] uppercase tracking-widest font-bold transition-all disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {isPublishing ? 'Publicando...' : 'Publicar Ahora'}
          </button>
          {!isDirty && !isPublishing && (
            <p className="text-[9px] text-white/55 text-center">No hay cambios sin publicar.</p>
          )}
        </div>
      </div>

      {/* Scheduled Publish Section */}
      <div className="space-y-4">
        <p className="px-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
          Programar Lanzamiento
        </p>

        <div className="mx-4 p-4 bg-white/3 border border-white/6 rounded-lg space-y-4">
          <p className="text-[10px] text-white/55 leading-normal">
            Elige fecha y hora (la de tu equipo). Se publican solo los módulos que cambiaste respecto a lo publicado ahora; lo demás no se toca. Se aplica en el minuto elegido y la tienda lo muestra en un máximo de 5 minutos.
          </p>

          <div>
            <label htmlFor="schedule-date" className="block text-[8px] text-white/55 uppercase tracking-widest mb-1.5 font-bold">Fecha y Hora</label>
            <input
              id="schedule-date"
              type="datetime-local"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 focus:outline-none cursor-pointer scheme-dark"
            />
          </div>

          <div>
            <label htmlFor="publish-nombre-del-evento" className="block text-[8px] text-white/55 uppercase tracking-widest mb-1.5 font-bold">Nombre del Evento</label>
            <input id="publish-nombre-del-evento"
              type="text"
              value={labelSchedule}
              onChange={(e) => setLabelSchedule(e.target.value)}
              placeholder="Ej: Lanzamiento Navidad"
              className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none"
            />
          </div>

          <button
            onClick={handleSchedulePublish}
            disabled={scheduling || !scheduleDate}
            className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white h-9 rounded text-[10px] uppercase tracking-widest font-bold transition-all disabled:opacity-50"
          >
            <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
            {scheduling ? 'Programando...' : 'Programar Publicación'}
          </button>
        </div>
      </div>

      {/* Queue Section */}
      <div className="space-y-4">
        <p className="px-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
          Historial & Cola de Publicación
        </p>

        <div className="mx-4 space-y-2">
          {loadingScheduled ? (
            <div className="flex justify-center py-6">
              <div className="w-4 h-4 border border-white/20 border-t-white/60 rounded-full animate-spin" />
            </div>
          ) : scheduled.length === 0 ? (
            <p className="text-[10px] text-white/55 italic text-center py-4">No hay publicaciones programadas.</p>
          ) : (
            scheduled.map((pub) => (
              <div
                key={pub.id}
                className="bg-white/2 border border-white/6 rounded p-3 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-white/80 font-medium truncate">{pub.label}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[9px] text-white/55">
                      <Clock className="w-3 h-3 text-[#D4AF37]" />
                      <span>
                        {format(new Date(pub.publishAt), "dd MMM yyyy, HH:mm", { locale: es })}
                      </span>
                    </div>
                  </div>

                  <span className={cn(
                    "text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider",
                    pub.status === 'pending' && "bg-[#D4AF37]/20 text-[#D4AF37]",
                    pub.status === 'published' && "bg-green-500/10 text-green-400",
                    pub.status === 'cancelled' && "bg-white/5 text-white/55",
                    pub.status === 'failed' && "bg-red-500/10 text-red-400"
                  )}>
                    {pub.status === 'pending' && 'Pendiente'}
                    {pub.status === 'published' && 'Publicado'}
                    {pub.status === 'cancelled' && 'Cancelado'}
                    {pub.status === 'failed' && 'Falló'}
                  </span>
                </div>

                {pub.changedModules && pub.changedModules.length > 0 && (
                  <p className="text-[9px] text-white/55">Cambia: {pub.changedModules.join(', ')}</p>
                )}
                {pub.status === 'failed' && pub.lastError && (
                  <p role="alert" className="text-[9px] text-red-400">{pub.lastError}</p>
                )}

                {pub.status === 'pending' && (
                  <div className="flex justify-end border-t border-white/4 pt-2">
                    <button
                      onClick={() => handleCancelPublish(pub.id)}
                      className="flex items-center gap-1 text-[9px] text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
      {confirmDialog}
    </div>
  )
}
