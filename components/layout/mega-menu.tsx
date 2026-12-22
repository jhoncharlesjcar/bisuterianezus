import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { categoryHref } from "@/lib/catalog"
import type { Category } from "@/lib/types"

type Props = { main: Category[]; collections: Category[] }

export function MegaMenu({ main, collections }: Props) {
  const pathname = usePathname()
  const firstLink = useRef<HTMLAnchorElement>(null)
  useEffect(() => { firstLink.current?.focus({ preventScroll: true }) }, [])
  const row = "flex min-h-16 items-center gap-3 wrap-anywhere aria-[current=page]:font-semibold lg:min-h-12"

  return (
    <div id="menu-tienda" className="w-full min-w-0 overflow-y-auto overscroll-contain px-[21px] pb-8 lg:border-l lg:border-black/10 lg:px-[34px] lg:pt-[13px]">
      <Link ref={firstLink} className={row} href="/tienda">
        <span className="store-label">Ver toda la tienda</span>
      </Link>
      {main.map(category => (
        <Link key={category.slug} href={categoryHref(category.slug)} aria-current={pathname === categoryHref(category.slug) ? "page" : undefined} className={row}>
          <span className="store-label">{category.name}</span>
        </Link>
      ))}
      {collections.length > 0 && (
        <>
          <h3 className="mt-[21px] border-t border-black/10 pt-6 pb-2 font-sans text-base font-semibold tracking-[0.025rem]">
            Colecciones especiales
          </h3>
          {collections.map(category => (
            <Link key={category.slug} href={categoryHref(category.slug)} className={row}>
              <span className="store-label">{category.name}</span>
            </Link>
          ))}
        </>
      )}
    </div>
  )
}
