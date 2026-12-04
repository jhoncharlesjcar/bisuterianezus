"use client"

// Browser translators (Google Translate, Edge, Safari) wrap text nodes in <font> tags,
// and React then crashes with "Failed to execute 'removeChild'". The DOM patch below is
// only installed once the page is actually being translated, so in normal use real
// rendering bugs still surface instead of being silently swallowed.

import { useEffect } from "react"

const TRANSLATED = /\btranslated-(ltr|rtl)\b/

function installPatch() {
  const w = window as Window & { __nezusDomPatched?: boolean }
  if (w.__nezusDomPatched) return
  w.__nezusDomPatched = true

  const origRemove = Node.prototype.removeChild
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child && child.parentNode !== this) return child
    return origRemove.call(this, child) as T
  }

  const origInsert = Node.prototype.insertBefore
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) return newNode
    return origInsert.call(this, newNode, referenceNode) as T
  }
}

export function DomGuard() {
  useEffect(() => {
    const html = document.documentElement
    // Google Translate adds "translated-ltr" and changes <html lang>; others change lang too
    const isTranslated = () => TRANSLATED.test(html.className) || (html.lang !== "" && !/^es/i.test(html.lang))
    if (isTranslated()) {
      installPatch()
      return
    }
    const observer = new MutationObserver(() => {
      if (isTranslated()) {
        installPatch()
        observer.disconnect()
      }
    })
    observer.observe(html, { attributes: true, attributeFilter: ["class", "lang", "_msttexthash"] })
    return () => observer.disconnect()
  }, [])

  return null
}
