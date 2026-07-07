import Link from "next/link"
import Image from "next/image"
import { createPublicClient } from "@/lib/supabase/server"
import type { Category } from "@/lib/types"
import { getPublishedConfig } from "@/features/studio/actions/config.actions"

import { fallbackCategories, categoryImages } from "@/lib/constants"
import { CategoryGridContent } from "./category-grid-content"

export async function CategoryGrid() {
  const supabase = createPublicClient()

  let categories: Category[] = []

  try {
    const [studioConfig, { data: dbCategories, error }] = await Promise.all([
      getPublishedConfig(),
      supabase.from("categories").select("*")
    ])

    const featuredIds = studioConfig?.categories?.featuredIds || []

    if (!error && dbCategories && dbCategories.length > 0) {
      const mapped = dbCategories.map(cat => ({
        ...cat,
        image_url: categoryImages[cat.slug] || categoryImages.aretes
      }))

      if (featuredIds.length > 0) {
        categories = featuredIds
          .map(id => mapped.find(c => c.id === id))
          .filter((c): c is Category => !!c)
      } else {
        categories = mapped.filter(c => c.is_featured).slice(0, 4)
      }
    }
  } catch (error) {
    console.error("Error loading categories for grid:", error)
  }

  if (categories.length === 0) {
    categories = fallbackCategories.slice(0, 4)
  }

  return <CategoryGridContent categories={categories} />
}

