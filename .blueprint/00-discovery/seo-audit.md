# 🔍 SEO Audit — Search Visibility & Semantic Web Optimization

This document reviews indexability, title tags, schema markups, sitemaps, and search engines compatibility for Nezus.

---

## 1. Dynamic Metadata & Crawler Controls

* **Global Metadata Generation**:
  * Root layout ([layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)) builds meta objects based on values from the database (via `getPublishedConfig()`).
  * Fallbacks are defined for descriptions and titles:
    * Site Name: `Nezus Bisutería`
    * Description: `Bisutería Nezus - Accesorios de bisutería fina artesanal`
    * OG Image: `/og-image.jpg`
    * Keywords: `["bisutería", "aretes", "collares", "pulseras", "joyería artesanal", "Perú", "accesorios"]`
* **Static Page Title Consistency**:
  * Dynamic metadata generation handles product pages (`/producto/[slug]`) by extracting details directly from database product entries.
* **Crawler Exclusions**:
  * Implemented in [robots.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/robots.ts).
  * Excludes crawler bots from `/admin/*` and `/perfil/*` paths to protect private structures and user data.
  * Correctly points crawlers to `https://nezusbisuteria.com/sitemap.xml`.

---

## 2. Dynamic XML Sitemap Configuration

The sitemap generator ([sitemap.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/sitemap.ts)) queries the database dynamically:
1. **Static Entries**: Registers primary routes (`/`, `/tienda`, `/nosotros`, `/club-nezus`) with a daily change frequency and high priority (1.0 for home, 0.8 for others).
2. **Product Pages**: Maps in-stock products (`eq('in_stock', true)`) to their slug routes, setting the priority to 0.6 and extracting the `updated_at` timestamp.
3. **Category Pages**: Maps category landing paths (`/tienda?category=[slug]`) with a priority of 0.7.

---

## 3. Structured Data JSON-LD Audit

Semantics are declared via JSON-LD schemas in two places:
1. **Homepage Organization Schema** ([app/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/page.tsx)):
   * Declares `@type: Organization`
   * URL: `https://nezusbisuteria.com`
   * Social handles: Instagram, Facebook, and TikTok.
   * Contact details: WhatsApp hotline phone and country code limits (PE).
2. **Product Page Schema** ([app/producto/[slug]/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/producto/%5Bslug%5D/page.tsx)):
   * Declares `@type: Product`
   * Maps properties: `name`, `image`, `description`, `sku`, and `offers`.
   * Enforces condition (`NewCondition`) and maps stock states to schema identifiers (`InStock` / `OutOfStock`).

---

## 4. Key SEO Opportunities

1. **Self-Referential Canonical Tags**:
   * Pages do not explicitly output canonical tags. This can result in search engines indexing duplicate entries for sorting and filter combinations (e.g. `/tienda?category=aretes` vs `/tienda?category=aretes&sort=price-asc`).
2. **Lack of BreadcrumbList Schemas**:
   * Breadcrumbs exist visually but lack corresponding Schema.org `BreadcrumbList` structured data. Adding this would enable rich Google snippets in search results.
3. **Product Image Alt Attribute Gaps**:
   * Standard product grids load images using decorative placeholders or static text fallbacks (e.g., `alt={`Joya Nezus: ${product.name}`}`) instead of customized SEO descriptions.
