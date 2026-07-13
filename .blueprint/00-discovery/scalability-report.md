# 📈 Scalability Assessment — Five-Year Roadmap Analysis

This document evaluates the long-term scalability of the Nezus storefront and CMS, identifying system bottlenecks across product growth, internationalization, marketplace features, and multi-tenant scaling.

---

## 1. Growth Capacity Analysis

### 1.1 10,000 Products & 500 Categories
* **Bottleneck**:
  * **Client-Side Querying**: The store catalog queries the full product database client-side without page limits, which will lead to browser lag.
  * **Image Payload**: Hardcoded image widths (`w_1000`) will consume significant bandwidth on mobile grids with thousands of products.
  * **Database Scaling**: Simple indices on foreign keys will not prevent performance degradation during large filter joins without database clustering or caching layers.

### 1.2 Multiple Campaigns & 200+ Pages
* **Bottleneck**:
  * **Dynamic Catch-all Router**: The catch-all dynamic route `app/[slug]/page.tsx` runs database queries on layout generation. Under high traffic, this will place a heavy load on the database.
  * **Exclusion Array Limits**: The static route exclusion list is hardcoded. As new campaigns are launched, manual updates to this array will be required to prevent routing conflicts.

---

## 2. Localization & Multi-Market Support

### 2.1 Multi-Language (i18n)
* **Bottleneck**:
  * **Schema Limitations**: Product names, descriptions, and category metadata are stored as plain text fields in a single language (Spanish).
  * **Routing Gaps**: Next.js lacks localized routing configuration (e.g. `/en/tienda`), meaning additional middleware will be required to manage translated page paths.

### 2.2 Multi-Currency
* **Bottleneck**:
  * **Hardcoded Soles (PEN)**: Pricing calculations and payment methods assume Peruvian Soles.
  * **Exchange Rate Calculations**: The database lacks tables to track real-time exchange rates, and the checkout form does not support currency switching.

---

## 3. Experience & Studio Modules Expansion

### 3.1 Experience, Theme, SEO & Marketing Studios
* **Bottleneck**:
  * **Snapshot Storage Overhead**: Every publish logs a full JSON layout snapshot in `studio_versions`, which will grow database storage requirements over time.
  * **Scheduled Publish Latency**: Checking scheduled publishes on storefront layout loads increases TTFB for visitors.
  * **Client-side SEO Scoring**: Generating SEO audit scores happens entirely on the client, which can slow down editing panels.

### 3.2 AI Integrations
* **Bottleneck**:
  * **Keyword Search Limits**: Search uses SQL `ilike` operations, which do not support semantic search, vector embeddings, or personalized recommendation engines.

---

## 4. Architectural Expansion (PWA, Marketplace, Multi-Tenant)

### 4.1 PWA (Progressive Web App)
* **Bottleneck**:
  * **No Service Workers**: The project lacks service workers and manifest files. Offline shopping and caching are currently unsupported.

### 4.2 Marketplace (Multi-Vendor)
* **Bottleneck**:
  * **Single-Vendor Schema**: Tables like `products` and `orders` assume a single central administrator, lacking vendor scoping fields, seller-specific order tracking, and split payment capabilities.

### 4.3 Multi-Tenant
* **Bottleneck**:
  * **Shared Configurations**: Layout settings inside `studio_config` assume a single storefront instance. Scaling to multi-tenant operations would require adding `tenant_id` columns to all tables and separating asset storage.
