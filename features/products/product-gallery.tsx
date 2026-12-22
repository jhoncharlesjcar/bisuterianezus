"use client"

import { useRef, useState, type ReactNode } from "react"
import Image from "next/image"
import * as Dialog from "@radix-ui/react-dialog"
import { cn, optimizeCloudinaryUrl } from "@/lib/utils"
import { PhotoViewer } from "./photo-viewer"

export interface GalleryImage {
  src: string
  alt: string
}

interface GalleryProps {
  images: GalleryImage[]
  badge?: ReactNode
  firstImagePosition?: string
}

export function ProductGallery({ images, badge, firstImagePosition }: GalleryProps) {
  const track = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState("")
  const count = images.length
  if (!count) return null

  function showPhoto(index: number, animate = false) {
    const el = track.current
    if (!el) return
    setActive(index)
    // The same photos form a native horizontal carousel on mobile and a grid on desktop.
    if (el.scrollWidth > el.clientWidth) {
      el.scrollTo({
        left: el.clientWidth * index,
        behavior: animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
      })
    }
  }

  function view(index: number) {
    const image = track.current?.querySelectorAll("img")[index]
    setPreview(image?.complete && image.naturalWidth ? image.currentSrc : "")
    showPhoto(index)
    setOpen(true)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div role="group" aria-label="Galería del producto" className="relative bg-white">
        <div
          ref={track}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-2 lg:gap-[5px] lg:overflow-visible lg:bg-[#efede4]"
          onScroll={({ currentTarget: el }) => {
            if (!open && el.clientWidth && el.scrollWidth > el.clientWidth) {
              setActive(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))))
            }
          }}
        >
          {images.map((photo, i) => {
            const wide = i === 0 || (i === count - 1 && count % 2 === 0)
            return (
              <button
                type="button" key={photo.src}
                aria-label={i === 0 ? "Ver fotos en pantalla completa" : `Ampliar foto ${i + 1} de ${count}`}
                aria-haspopup="dialog"
                onClick={event => {
                  opener.current = event.currentTarget
                  view(i)
                }}
                onFocus={() => {
                  if (track.current && track.current.scrollWidth > track.current.clientWidth) showPhoto(i)
                }}
                className={cn("relative block aspect-square w-full min-w-0 shrink-0 cursor-zoom-in snap-center overflow-hidden bg-white focus-visible:-outline-offset-4!", wide && "lg:col-span-2")}
              >
                <Image
                  src={optimizeCloudinaryUrl(photo.src, "1:1")}
                  alt={photo.alt}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  draggable={false}
                  sizes={wide ? "(max-width: 1023px) 100vw, (max-width: 1920px) 58vw, 1110px" : "(max-width: 1023px) 100vw, (max-width: 1920px) 29vw, 552px"}
                  className="select-none object-cover"
                  style={i === 0 && firstImagePosition ? { objectPosition: firstImagePosition } : undefined}
                />
              </button>
            )
          })}
        </div>
        {badge}
        {count > 1 && (
          <div className="flex min-h-[60px] flex-wrap items-center justify-center px-3 lg:hidden" role="group" aria-label="Seleccionar foto">
            {images.map((photo, i) => (
              <button key={photo.src} type="button" aria-label={`Ver foto ${i + 1} de ${count}`}
                aria-pressed={active === i} onClick={() => showPhoto(i, true)}
                className="grid h-11 w-7 place-items-center text-black">
                <span className={cn("size-2.5 rounded-full border border-black motion-safe:transition-colors motion-safe:duration-300", active === i && "bg-black")} />
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <PhotoViewer
          photo={images[active]} preview={preview} index={active} count={count}
          onStep={step => view((active + step + count) % count)}
          onReturn={() => {
            const el = track.current
            const mobile = el && el.scrollWidth > el.clientWidth
            const target = mobile ? el.querySelectorAll("button")[active] : opener.current
            target?.focus({ preventScroll: true })
          }}
        />
      )}
    </Dialog.Root>
  )
}
