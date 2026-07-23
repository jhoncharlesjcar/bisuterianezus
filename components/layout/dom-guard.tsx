"use client"

import { useEffect } from "react"

export function DomGuard() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      const origRemove = Node.prototype.removeChild
      Node.prototype.removeChild = function <T extends Node>(child: T): T {
        if (child && child.parentNode !== this) {
          return child
        }
        return origRemove.call(this, child) as T
      }

      const origInsert = Node.prototype.insertBefore
      Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
        if (referenceNode && referenceNode.parentNode !== this) {
          return newNode
        }
        return origInsert.call(this, newNode, referenceNode) as T
      }
    }
  }, [])

  return null
}
