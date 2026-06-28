import Link from "next/link"
import Image from "next/image"
import { createPublicClient } from "@/lib/supabase/server"
import type { Category } from "@/lib/types"

import { fallbackCategories, categoryImages } from "@/lib/constants"
import { CategoryGridContent } from "./category-grid-content"

export async function CategoryGrid() {
  const supabase = createPublicClient()

  let categories = fallbackCategories

  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_featured", true)
      .order("name")
      .limit(3)

    if (!error && data && data.length > 0) {
      categories = data.map(cat => ({
        ...cat,
        image_url: categoryImages[cat.slug] || categoryImages.aretes
      }))
    }
  } catch {
    // Falls back to constant
  }

  return <CategoryGridContent categories={categories} />
}

