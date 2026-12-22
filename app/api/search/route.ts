import { NextRequest, NextResponse } from "next/server"
import { createPublicClient } from "@/lib/supabase/server"
import type { SearchFilters } from "@/lib/types"
import { sanitizeSearchQuery } from "@/lib/security-utils"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

export async function GET(request: NextRequest) {
    try {
        const ip = getClientIp(request)
        const rateLimit = await checkRateLimit(`search:${ip}`, { maxRequests: 30, windowSeconds: 60 })
        if (!rateLimit.success) {
            return NextResponse.json({ error: "Demasiadas peticiones. Intenta de nuevo en unos segundos." }, { status: 429 })
        }
        const searchParams = request.nextUrl.searchParams
        const supabase = createPublicClient()

        // Parse filters
        const query = sanitizeSearchQuery(searchParams.get("q") || "")
        const categories = searchParams.get("categories")?.split(",").filter(Boolean) || []
        const minPrice = searchParams.get("minPrice") ? Number.parseFloat(searchParams.get("minPrice")!) : undefined
        const maxPrice = searchParams.get("maxPrice") ? Number.parseFloat(searchParams.get("maxPrice")!) : undefined
        const inStock = searchParams.get("inStock") === "true" ? true : searchParams.get("inStock") === "false" ? false : undefined
        const sortBy = searchParams.get("sortBy") as SearchFilters["sortBy"] || "newest"
        const page = Number.parseInt(searchParams.get("page") || "1")
        const perPage = Number.parseInt(searchParams.get("perPage") || "12")

        const productFields = "*, category:categories!products_category_id_fkey(*)"
        const byRating = sortBy === "rating_desc"
        let queryBuilder = supabase
            .from("products")
            .select(byRating ? "id,reviews(rating)" : productFields, { count: "exact" })

        // Text search
        if (query) {
            queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%,sku.ilike.%${query}%`)
        }

        // The shop lists both base categories and collections in the same picker.
        if (categories.length > 0) {
            if (!categories.every(id => /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id))) {
                return NextResponse.json({ error: "Categoría no válida" }, { status: 400 })
            }
            const ids = categories.join(",")
            queryBuilder = queryBuilder.or(`category_id.in.(${ids}),collection_id.in.(${ids})`)
        }

        // Price filters
        if (minPrice !== undefined) {
            queryBuilder = queryBuilder.gte("price", minPrice)
        }
        if (maxPrice !== undefined) {
            queryBuilder = queryBuilder.lte("price", maxPrice)
        }

        // Stock filter
        if (inStock !== undefined) {
            queryBuilder = queryBuilder.eq("in_stock", inStock)
        }

        // Sorting
        switch (sortBy) {
            case "price_asc":
                queryBuilder = queryBuilder.order("price", { ascending: true })
                break
            case "price_desc":
                queryBuilder = queryBuilder.order("price", { ascending: false })
                break
            case "name_asc":
                queryBuilder = queryBuilder.order("name", { ascending: true })
                break
            case "name_desc":
                queryBuilder = queryBuilder.order("name", { ascending: false })
                break
            case "newest":
                queryBuilder = queryBuilder.order("created_at", { ascending: false })
                break
            default:
                queryBuilder = queryBuilder.order("created_at", { ascending: false })
        }

        // Pagination
        const from = (page - 1) * perPage
        const to = from + perPage - 1
        // Equal prices and creation dates need a stable order between pages.
        queryBuilder = queryBuilder.order("id")
        if (byRating) {
            // Rank all matches before pagination, fetching full cards only for this page.
            const ranking: { id: string; score: number }[] = []
            queryBuilder = queryBuilder.eq("reviews.status", "approved")
            do {
                const { data, count, error } = await queryBuilder.range(ranking.length, ranking.length + 499)
                if (error) throw error
                if (!data?.length) break
                for (const { id, reviews } of data as { id: string; reviews: { rating: number }[] }[]) {
                    const sum = reviews.reduce((total, review) => total + review.rating, 0)
                    ranking.push({ id, score: sum / (reviews.length || 1) })
                }
                if (ranking.length >= (count ?? 0)) break
            } while (true)
            const ids = ranking.sort((a, b) => b.score - a.score).slice(from, to + 1).map(row => row.id)
            const { data, error } = ids.length
                ? await supabase.from("products").select(productFields).in("id", ids)
                : { data: [], error: null }
            if (error) throw error
            const products = data?.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
            return NextResponse.json({ products, total: ranking.length, page, per_page: perPage, total_pages: Math.ceil(ranking.length / perPage) })
        }

        const { data: products, error, count } = await queryBuilder.range(from, to)
        if (error) throw error

        return NextResponse.json({
            products: products || [],
            total: count || 0,
            page,
            per_page: perPage,
            total_pages: Math.ceil((count || 0) / perPage),
        })
    } catch (error) {
        console.error("Search error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
