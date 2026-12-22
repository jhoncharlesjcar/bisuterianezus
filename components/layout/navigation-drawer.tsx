"use client"

import { useRef, useState, type ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Heart, MapPin, Menu, User, X } from "lucide-react"
import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp } from "@icons-pack/react-simple-icons"
import { useStoreContact } from "@/hooks/use-site-config"
import { categoryHref, splitMenuCategories } from "@/lib/catalog"
import { cn } from "@/lib/utils"
import type { Category } from "@/lib/types"
import type { HeaderConfig } from "@/features/studio/types/header.types"
import { MegaMenu } from "./mega-menu"

const icons = { instagram: SiInstagram, facebook: SiFacebook, tiktok: SiTiktok }
const row = "flex min-h-16 w-full items-center justify-between gap-4 text-left lg:min-h-12"
const utility = "flex min-h-11 items-center gap-3 text-sm hover:underline underline-offset-4"

interface Props {
  open: boolean
  onOpenChange: (value: boolean) => void
  headerConfig: HeaderConfig
  categories: Category[]
  announcement: ReactNode
  wishlistCount: number
  signedIn: boolean
  isAdmin: boolean
  handleSignOut: () => Promise<void>
}

export function NavigationDrawer({
  open, onOpenChange, headerConfig, categories, announcement,
  wishlistCount, signedIn, isAdmin, handleSignOut,
}: Props) {
  const contact = useStoreContact()
  const { main, collections } = splitMenuCategories(categories)
  const [shopOpen, setShopOpen] = useState(false)
  const shopButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  function changeOpen(value: boolean) {
    if (value) setShopOpen(false)
    onOpenChange(value)
  }

  function goBack() {
    setShopOpen(false)
    requestAnimationFrame(() => shopButton.current?.focus())
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger
        aria-label="Abrir menú"
        className="-ml-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-lg leading-tight md:-ml-1"
      >
        <Menu className="size-6 md:size-9" strokeWidth={1.1} aria-hidden />
        <span className="hidden md:inline">Menú</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/40 store-overlay" />
        <Dialog.Content
          className={cn(
            "fixed inset-y-0 left-0 z-[71] flex h-dvh w-full flex-col bg-white font-sans text-base font-normal leading-[1.4] tracking-[0.025rem] text-black",
            "store-drawer",
            shopOpen ? "lg:w-[820px]" : "lg:w-[410px]"
          )}
          aria-describedby={undefined}
          onOpenAutoFocus={event => {
            event.preventDefault()
            closeButton.current?.focus()
          }}
          onEscapeKeyDown={event => {
            if (shopOpen) {
              event.preventDefault()
              goBack()
            }
          }}
          onClick={event => {
            if ((event.target as Element).closest("a")) changeOpen(false)
          }}
        >
          <Dialog.Title className="sr-only">Navegación principal</Dialog.Title>
          <div className="flex h-[57px] shrink-0 items-center border-b border-black/10 px-1.5 lg:px-[21px]">
            {shopOpen && (
              <button type="button" onClick={goBack} className="flex min-h-11 items-center gap-1 pl-2 text-[13px] font-semibold lg:hidden">
                <ChevronLeft size={18} strokeWidth={1.25} aria-hidden /> Volver
              </button>
            )}
            <Dialog.Close ref={closeButton} className="ml-auto grid size-11 place-items-center lg:ml-0" aria-label="Cerrar menú">
              <X size={24} strokeWidth={1.1} aria-hidden />
            </Dialog.Close>
          </div>
          <nav aria-label="Navegación principal" className="flex min-h-0 flex-1">
            <div className={cn(
              "flex w-full shrink-0 flex-col overflow-y-auto overscroll-contain px-[21px] pb-4 lg:w-[410px] lg:px-[34px] lg:pt-[13px]",
              shopOpen && "max-lg:hidden"
            )}>
              <Link className={cn(row, "shrink-0")} href="/"><span className="store-label">Inicio</span></Link>
              <button
                type="button"
                className={cn(row, "shrink-0", shopOpen && "font-semibold")}
                ref={shopButton}
                aria-expanded={shopOpen}
                aria-controls={shopOpen ? "menu-tienda" : undefined}
                onClick={() => setShopOpen(!shopOpen)}
              >
                <span className="store-label">Tienda</span>
                <ChevronRight size={21} strokeWidth={1.1} aria-hidden />
              </button>
              {main.map(category => (
                <Link key={category.slug} className={cn(row, "shrink-0")} href={categoryHref(category.slug)}>
                  <span className="store-label">{category.name}</span>
                </Link>
              ))}
              {headerConfig.showClubNezus && <Link className={cn(row, "shrink-0")} href="/club-nezus"><span className="store-label">Club Nezus</span></Link>}
              <Link className={cn(row, "shrink-0")} href="/nosotros"><span className="store-label">Nosotros</span></Link>
              <div className="mt-auto shrink-0 pt-9">
                {headerConfig.showWishlist && (
                  <Link href="/favoritos" className={utility}>
                    <Heart size={20} strokeWidth={1.15} aria-hidden />
                    Favoritos ({wishlistCount})
                  </Link>
                )}
                {headerConfig.showUser && (
                  <Link href={signedIn ? "/perfil" : "/login"} className={utility}>
                    <User size={20} strokeWidth={1.15} aria-hidden />
                    {signedIn ? "Mi cuenta" : "Iniciar sesión"}
                  </Link>
                )}
                {isAdmin && <Link href="/admin" className={utility}>Panel Admin</Link>}
                {signedIn && (
                  <button className={utility} onClick={() => { changeOpen(false); void handleSignOut() }}>
                    Cerrar sesión
                  </button>
                )}
                <a href="#contacto" className={utility}>
                  <MapPin size={20} strokeWidth={1.15} aria-hidden />Contacto
                </a>
              </div>
              <div className="mt-3 flex shrink-0 items-center gap-1 border-t border-black/10 pt-2">
                {contact.socials.map(social => {
                  const Icon = icons[social.network]
                  return (
                    <a key={social.network} className="grid size-11 place-items-center hover:opacity-60"
                      href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
                      <Icon size={16} aria-hidden />
                    </a>
                  )
                })}
                <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                  className="grid size-11 place-items-center hover:opacity-60">
                  <SiWhatsapp size={16} aria-hidden />
                </a>
              </div>
              <div className="-mx-[21px] -mb-4 mt-3 shrink-0 lg:hidden">{announcement}</div>
            </div>
            {shopOpen && <MegaMenu main={main} collections={collections} />}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
