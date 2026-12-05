'use client'
// features/studio/components/sections/section-content-editors.tsx
// Content of Sobre Nosotros, Lookbook and Testimonios in the section properties panel.
// What is typed is stored as is in section.customProps; the storefront cleans it when reading
// (features/studio/lib/section-content.ts) and keeps the original texts for empty fields.

import { useId } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import {
  ABOUT_DEFAULTS,
  IMAGE_HOSTS,
  LOOKBOOK_DEFAULT_STORIES,
  LOOKBOOK_INTRO_DEFAULT,
  MAX_LOOKBOOK_STORIES,
  MAX_STORY_LINKS,
  MAX_TESTIMONIALS,
  TESTIMONIALS_INTRO_DEFAULT,
  TESTIMONIAL_DEFAULTS,
  safeHref,
  safeImage,
} from '@/features/studio/lib/section-content'
import { cn } from '@/lib/utils'

type Props = Record<string, unknown>
type OnChange = (patch: Props) => void

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/85 placeholder:text-white/35 focus:outline-none focus:border-white/40'
const labelClass = 'block text-[10px] text-white/60 mb-1.5 uppercase tracking-wider'
const iconButton =
  'h-7 w-7 flex items-center justify-center rounded text-white/60 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent'

const asString = (v: unknown) => (typeof v === 'string' ? v : '')
const asList = (v: unknown): Props[] =>
  Array.isArray(v) ? v.filter((x): x is Props => !!x && typeof x === 'object' && !Array.isArray(x)) : []

// ---------------------------------------------------------------------------
// Fields
// ---------------------------------------------------------------------------

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  maxLength = 120,
  hint,
  warning,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  multiline?: boolean
  maxLength?: number
  hint?: string
  warning?: string | null
}) {
  const id = useId()
  const describedBy = warning ? `${id}-warn` : hint ? `${id}-hint` : undefined
  return (
    <div className="py-1.5">
      <label htmlFor={id} className={labelClass}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          maxLength={maxLength}
          rows={4}
          placeholder={placeholder}
          aria-describedby={describedBy}
          aria-invalid={warning ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, 'resize-y leading-relaxed')}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-describedby={describedBy}
          aria-invalid={warning ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, warning && 'border-amber-400/60')}
        />
      )}
      {warning ? (
        <p id={`${id}-warn`} className="mt-1 text-[10px] text-amber-300 leading-snug">{warning}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[10px] text-white/55 leading-snug">{hint}</p>
      ) : null}
    </div>
  )
}

const IMAGE_WARNING = `Esta imagen no se mostrará: usa una ruta del sitio (/images/…) o una URL https de ${IMAGE_HOSTS.map((h) => h.replace('*.', '')).join(', ')}. Mientras tanto se ve la anterior.`
const LINK_WARNING = 'Enlace no válido: usa una página del sitio (/tienda…), un ancla (#contacto) o una URL https. Mientras tanto se usa el anterior.'

function ImageField({ label, value, onChange, fallback }: { label: string; value: string; onChange: (v: string) => void; fallback: string }) {
  const valid = value ? safeImage(value) : null
  const shown = valid ?? fallback
  return (
    <div>
      <Field
        label={label}
        value={value}
        onChange={onChange}
        placeholder={fallback}
        maxLength={800}
        hint="Ruta del sitio o URL de Cloudinary / Supabase. Vacío: la imagen actual."
        warning={value && !valid ? IMAGE_WARNING : null}
      />
      {shown && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shown} alt="" className="mt-1 h-20 w-full object-cover rounded border border-white/10" />
      )}
    </div>
  )
}

function LinkField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <Field
      label={label}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={500}
      warning={value && !safeHref(value) ? LINK_WARNING : null}
    />
  )
}

function ItemHeader({
  title,
  index,
  count,
  onMove,
  onRemove,
}: {
  title: string
  index: number
  count: number
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1">
      <p className="text-[10px] font-semibold text-white/75 truncate">{index + 1}. {title}</p>
      <div className="flex items-center gap-0.5 shrink-0">
        <button type="button" className={iconButton} onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Subir ${title}`}>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button type="button" className={iconButton} onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Bajar ${title}`}>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button type="button" className={cn(iconButton, 'hover:text-red-300')} onClick={onRemove} disabled={count <= 1} aria-label={`Quitar ${title}`}>
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function moveItem<T>(items: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir
  if (j < 0 || j >= items.length) return items
  const next = [...items]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

function AddButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-2 w-full inline-flex items-center justify-center gap-1.5 h-8 rounded border border-dashed border-white/20 text-[10px] uppercase tracking-wider text-white/70 hover:text-white hover:border-white/40 disabled:opacity-40"
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 pt-4">
      <p className="pb-1 text-[9px] font-bold uppercase tracking-[0.3em] text-white/50">{title}</p>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sobre Nosotros
// ---------------------------------------------------------------------------

export function AboutContentEditor({ props, onChange }: { props: Props; onChange: OnChange }) {
  const set = (key: string) => (v: string) => onChange({ [key]: v })
  return (
    <Group title="Contenido">
      <Field label="Texto bajo el título" value={asString(props.intro)} onChange={set('intro')} placeholder={ABOUT_DEFAULTS.intro} multiline maxLength={1200} />
      <ImageField label="Imagen" value={asString(props.image)} onChange={set('image')} fallback={ABOUT_DEFAULTS.image} />
      <Field label="Texto alternativo de la imagen" value={asString(props.imageAlt)} onChange={set('imageAlt')} placeholder={ABOUT_DEFAULTS.imageAlt} maxLength={160} hint="Describe la imagen para quien no la ve." />
      <Field label="Etiqueta" value={asString(props.label)} onChange={set('label')} placeholder={ABOUT_DEFAULTS.label} maxLength={60} />
      <Field label="Titular del bloque" value={asString(props.heading)} onChange={set('heading')} placeholder={ABOUT_DEFAULTS.heading} />
      <Field label="Párrafo" value={asString(props.body)} onChange={set('body')} placeholder={ABOUT_DEFAULTS.body} multiline maxLength={1200} />
      <Field label="Texto del enlace" value={asString(props.ctaLabel)} onChange={set('ctaLabel')} placeholder={ABOUT_DEFAULTS.ctaLabel} maxLength={40} />
      <LinkField label="Destino del enlace" value={asString(props.ctaHref)} onChange={set('ctaHref')} placeholder={ABOUT_DEFAULTS.ctaHref} />
    </Group>
  )
}

// ---------------------------------------------------------------------------
// Lookbook
// ---------------------------------------------------------------------------

const storySeed = (): Props[] =>
  LOOKBOOK_DEFAULT_STORIES.map((s) => ({ ...s, links: s.links.map((l) => ({ ...l })) }))

export function LookbookContentEditor({ props, onChange }: { props: Props; onChange: OnChange }) {
  // Until the Studio saves its own list, the editor starts from the stories the store shows today
  const stories = Array.isArray(props.stories) ? asList(props.stories) : storySeed()
  const setStories = (next: Props[]) => onChange({ stories: next })
  const setStory = (i: number, patch: Props) => setStories(stories.map((s, j) => (j === i ? { ...s, ...patch } : s)))

  return (
    <>
      <Group title="Contenido">
        <Field label="Texto bajo el título" value={asString(props.intro)} onChange={(v) => onChange({ intro: v })} placeholder={LOOKBOOK_INTRO_DEFAULT} multiline maxLength={600} />
      </Group>
      <Group title={`Historias (${stories.length} de ${MAX_LOOKBOOK_STORIES})`}>
        <p className="text-[10px] text-white/55 leading-snug pb-2">
          Cada historia necesita título e imagen para mostrarse. Para ocultar toda la sección usa el ojo de la lista.
        </p>
        {stories.map((story, i) => {
          const title = asString(story.title).trim() || `Historia ${i + 1}`
          const links = asList(story.links)
          const setLink = (k: number, patch: Props) =>
            setStory(i, { links: links.map((l, m) => (m === k ? { ...l, ...patch } : l)) })
          return (
            <fieldset key={i} className="mb-3 rounded border border-white/10 p-3">
              <legend className="sr-only">{title}</legend>
              <ItemHeader
                title={title}
                index={i}
                count={stories.length}
                onMove={(dir) => setStories(moveItem(stories, i, dir))}
                onRemove={() => setStories(stories.filter((_, j) => j !== i))}
              />
              <Field label="Etiqueta" value={asString(story.label)} onChange={(v) => setStory(i, { label: v })} maxLength={60} />
              <Field label="Título" value={asString(story.title)} onChange={(v) => setStory(i, { title: v })} />
              <Field label="Descripción" value={asString(story.description)} onChange={(v) => setStory(i, { description: v })} multiline maxLength={800} />
              <ImageField label="Imagen" value={asString(story.image)} onChange={(v) => setStory(i, { image: v })} fallback="" />
              <Field label="Texto alternativo" value={asString(story.imageAlt)} onChange={(v) => setStory(i, { imageAlt: v })} maxLength={160} hint="Vacío: se usa el título." />
              {links.map((link, k) => (
                <div key={k} className="mt-1 grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                  <Field label={`Enlace ${k + 1}: texto`} value={asString(link.label)} onChange={(v) => setLink(k, { label: v })} maxLength={40} />
                  <LinkField label="Destino" value={asString(link.href)} onChange={(v) => setLink(k, { href: v })} placeholder="/tienda" />
                  <button
                    type="button"
                    className={cn(iconButton, 'mb-2.5 hover:text-red-300')}
                    onClick={() => setStory(i, { links: links.filter((_, m) => m !== k) })}
                    aria-label={`Quitar enlace ${k + 1} de ${title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {links.length < MAX_STORY_LINKS && (
                <AddButton label="Añadir enlace" onClick={() => setStory(i, { links: [...links, { label: '', href: '' }] })} />
              )}
            </fieldset>
          )
        })}
        <AddButton
          label="Añadir historia"
          disabled={stories.length >= MAX_LOOKBOOK_STORIES}
          onClick={() => setStories([...stories, { label: '', title: '', description: '', image: '', imageAlt: '', links: [] }])}
        />
      </Group>
    </>
  )
}

// ---------------------------------------------------------------------------
// Testimonios
// ---------------------------------------------------------------------------

const testimonialSeed = (): Props[] =>
  TESTIMONIAL_DEFAULTS.map(({ initials: _initials, ...t }) => ({ ...t }))

export function TestimonialsContentEditor({ props, onChange }: { props: Props; onChange: OnChange }) {
  const items = Array.isArray(props.items) ? asList(props.items) : testimonialSeed()
  const setItems = (next: Props[]) => onChange({ items: next })
  const setItem = (i: number, patch: Props) => setItems(items.map((t, j) => (j === i ? { ...t, ...patch } : t)))

  return (
    <>
      <Group title="Contenido">
        <Field label="Texto bajo el título" value={asString(props.intro)} onChange={(v) => onChange({ intro: v })} placeholder={TESTIMONIALS_INTRO_DEFAULT} multiline maxLength={600} />
      </Group>
      <Group title={`Testimonios (${items.length} de ${MAX_TESTIMONIALS})`}>
        <p className="text-[10px] text-white/55 leading-snug pb-2">
          Publica solo opiniones reales de clientes y con su permiso. Cada testimonio necesita cita y nombre para mostrarse.
        </p>
        {items.map((item, i) => {
          const name = asString(item.name).trim() || `Testimonio ${i + 1}`
          const rating = Number(item.rating) || 5
          return (
            <fieldset key={i} className="mb-3 rounded border border-white/10 p-3">
              <legend className="sr-only">{name}</legend>
              <ItemHeader
                title={name}
                index={i}
                count={items.length}
                onMove={(dir) => setItems(moveItem(items, i, dir))}
                onRemove={() => setItems(items.filter((_, j) => j !== i))}
              />
              <Field label="Cita" value={asString(item.quote)} onChange={(v) => setItem(i, { quote: v })} multiline maxLength={500} />
              <div className="grid grid-cols-2 gap-2">
                <Field label="Nombre" value={asString(item.name)} onChange={(v) => setItem(i, { name: v })} maxLength={60} />
                <Field label="Ciudad" value={asString(item.location)} onChange={(v) => setItem(i, { location: v })} maxLength={60} />
              </div>
              <Field label="Pieza que compró" value={asString(item.product)} onChange={(v) => setItem(i, { product: v })} maxLength={80} />
              <div className="grid grid-cols-2 gap-2 items-end py-1.5">
                <TestimonialRating value={rating} name={name} onChange={(v) => setItem(i, { rating: v })} />
                <label className="flex items-center gap-2 h-9 text-[11px] text-white/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.verified === true}
                    onChange={(e) => setItem(i, { verified: e.target.checked })}
                    className="h-4 w-4 accent-white"
                  />
                  Compra verificada
                </label>
              </div>
            </fieldset>
          )
        })}
        <AddButton
          label="Añadir testimonio"
          disabled={items.length >= MAX_TESTIMONIALS}
          onClick={() => setItems([...items, { quote: '', name: '', location: '', product: '', rating: 5, verified: false }])}
        />
      </Group>
    </>
  )
}

function TestimonialRating({ value, name, onChange }: { value: number; name: string; onChange: (v: number) => void }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>Valoración</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(inputClass, 'h-9 py-0')}
        aria-label={`Valoración de ${name}`}
      >
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n} className="bg-neutral-900">{n} {n === 1 ? 'estrella' : 'estrellas'}</option>
        ))}
      </select>
    </div>
  )
}
