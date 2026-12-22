"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import Image from "next/image"
import * as Dialog from "@radix-ui/react-dialog"
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "@/lib/utils"
import type { GalleryImage } from "./product-gallery"

type Point = { x: number; y: number }
type View = Point & { scale: number }
const initial: View = { x: 0, y: 0, scale: 1 }
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

function center(a: Point, b: Point) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function distance(a: Point, b: Point) {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

interface PhotoViewerProps {
  photo: GalleryImage
  preview: string
  index: number
  count: number
  onStep: (step: number) => void
  onReturn: () => void
}

export function PhotoViewer({ photo, preview, index, count, onStep, onReturn }: PhotoViewerProps) {
  const stage = useRef<HTMLButtonElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const start = useRef<Point | null>(null)
  const moved = useRef(false)
  const [view, setView] = useState(initial)
  const zoomed = view.scale > 1

  // Clamp against the contained photograph, excluding the white margins.
  function limit(next: View): View {
    const el = stage.current
    const img = image.current
    if (!el || !img || next.scale <= 1) return initial
    const width = el.clientWidth
    const height = el.clientHeight
    const ratio = img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1
    const fitWidth = Math.min(width, height * ratio)
    const fitHeight = fitWidth / ratio
    return {
      scale: next.scale,
      x: clamp(next.x, Math.max(0, (fitWidth * next.scale - width) / 2)),
      y: clamp(next.y, Math.max(0, (fitHeight * next.scale - height) / 2)),
    }
  }

  useEffect(() => {
    const reset = () => {
      pointers.current.clear()
      setView(initial)
    }
    window.addEventListener("resize", reset)
    return () => window.removeEventListener("resize", reset)
  }, [])

  // Keep the detail under the pointer (or between two fingers) in the same place.
  function magnify(factor: number, from: Point, to = from) {
    const el = stage.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    setView(previous => {
      const scale = Math.min(4, Math.max(1, previous.scale * factor))
      const ratio = scale / previous.scale
      return limit({
        scale,
        x: to.x - cx - (from.x - cx - previous.x) * ratio,
        y: to.y - cy - (from.y - cy - previous.y) * ratio,
      })
    })
  }

  function toggle(point?: Point) {
    if (zoomed) setView(initial)
    else magnify(2, point ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 })
  }

  function step(direction: number) {
    if (count < 2) return
    pointers.current.clear()
    setView(initial)
    onStep(direction)
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || pointers.current.size >= 2) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, point)
    moved.current = pointers.current.size > 1
    start.current = moved.current ? null : point
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const points = pointers.current
    const previous = points.get(event.pointerId)
    if (!previous) return
    const point = { x: event.clientX, y: event.clientY }
    const other = [...points.entries()].find(([id]) => id !== event.pointerId)?.[1]
    points.set(event.pointerId, point)
    if (other) {
      const before = distance(previous, other)
      if (before > 0) magnify(distance(point, other) / before, center(previous, other), center(point, other))
    } else {
      if (start.current && distance(point, start.current) > 5) moved.current = true
      if (zoomed && moved.current) magnify(1, previous, point)
    }
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    if (!pointers.current.delete(event.pointerId)) return
    const origin = start.current
    if (origin && !zoomed && event.type === "pointerup") {
      const dx = event.clientX - origin.x
      const dy = event.clientY - origin.y
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        moved.current = true
        step(dx > 0 ? -1 : 1)
      }
    }
    start.current = null
  }

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[100] bg-white store-overlay" />
      <Dialog.Content
        className="fixed inset-0 z-[101] isolate overflow-hidden bg-white text-black outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
        onCloseAutoFocus={event => { event.preventDefault(); onReturn() }}
        onKeyDown={event => {
          if (event.ctrlKey || event.metaKey || event.altKey) return
          const { key } = event
          if (key === "+" || key === "=" || key === "-" || key === "0") {
            event.preventDefault()
            if (key === "0") setView(initial)
            else magnify(key === "-" ? 0.5 : 2, { x: window.innerWidth / 2, y: window.innerHeight / 2 })
          } else if (key.startsWith("Arrow")) {
            event.preventDefault()
            if (!zoomed) {
              if (key === "ArrowLeft" || key === "ArrowRight") step(key === "ArrowLeft" ? -1 : 1)
            } else {
              const dx = key === "ArrowLeft" ? 60 : key === "ArrowRight" ? -60 : 0
              const dy = key === "ArrowUp" ? 60 : key === "ArrowDown" ? -60 : 0
              setView(current => limit({ ...current, x: current.x + dx, y: current.y + dy }))
            }
          }
        }}
      >
        <Dialog.Title className="sr-only">Fotos del producto</Dialog.Title>
        <Dialog.Description className="sr-only">
          Usa las flechas para cambiar de foto o desplazar la ampliación. Usa más y menos para ajustar el zoom, cero para restablecer y Escape para cerrar.
        </Dialog.Description>
        <span className="sr-only" role="status">Foto {index + 1} de {count}. {photo.alt}</span>
        <Dialog.Close aria-label="Cerrar"
          className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] z-20 grid size-[55px] place-items-center rounded-full bg-[#e9e8e7]/95 transition-colors hover:bg-[#dddcd9] focus-visible:rounded-full!">
          <X className="size-6" strokeWidth={1} />
        </Dialog.Close>

        <button type="button" ref={stage}
          className={cn("absolute inset-0 size-full touch-none select-none overflow-hidden focus-visible:-outline-offset-4!", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
          aria-label={zoomed ? "Restablecer tamaño de la foto" : "Ampliar detalle de la foto"}
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onClick={event => {
            if (event.detail === 0) toggle()
            else if (!moved.current && event.detail === 1) toggle({ x: event.clientX, y: event.clientY })
          }}
        >
          <span className="pointer-events-none absolute inset-0 bg-contain bg-center bg-no-repeat"
            style={{
              backgroundImage: preview ? `url("${preview}")` : undefined,
              transform: `translate3d(${view.x}px,${view.y}px,0) scale(${view.scale})`,
            }}>
            <Image key={photo.src} ref={image} src={photo.src} alt={photo.alt} fill
              draggable={false} loading="eager" fetchPriority="high" sizes="(max-width: 768px) 200vw, 1600px"
              className="object-contain" />
          </span>
        </button>

        {count > 1 && [-1, 1].map(direction => {
          const Arrow = direction < 0 ? ChevronLeft : ChevronRight
          return (
            <button key={direction} type="button" aria-label={direction < 0 ? "Foto anterior" : "Foto siguiente"}
              onClick={() => step(direction)}
              className={cn("absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border-[6px] border-transparent bg-white/95 bg-clip-padding text-black/80 lg:size-28 lg:rounded-none lg:border-0 lg:bg-transparent lg:text-black/55 lg:hover:text-black",
                direction < 0 ? "left-[10px] lg:-left-5" : "right-[10px] lg:-right-5")}>
              <Arrow className="size-4 stroke-[1.3] lg:size-28 lg:stroke-[0.35] lg:drop-shadow-[0_0_2px_white]" aria-hidden />
            </button>
          )
        })}
        <button type="button" onClick={() => toggle()} aria-label={zoomed ? "Reducir" : "Ampliar"}
          className="absolute bottom-[max(16px,env(safe-area-inset-bottom))] right-5 z-10 grid size-11 place-items-center rounded-full bg-[#e9e8e7]/95 hover:bg-[#dddcd9] focus-visible:rounded-full!">
          {zoomed ? <ZoomOut strokeWidth={1.2} size={21} /> : <ZoomIn strokeWidth={1.2} size={21} />}
        </button>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
