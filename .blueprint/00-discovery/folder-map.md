# 📂 Folder Map — Nezus Project Directory Structure

This document outlines the organization and purpose of directories and files in the Nezus e-commerce workspace.

---

## 1. Directory Tree Representation

```bash
nezus-website-main/
├── .agents/                 # AI Agent instructions, brand rules, and custom skills
│   └── skills/              # Custom motion, brand, and design skills (e.g. nezus-motion)
├── .specs/                  # Project specifications and discovery audits
│   └── 00-discovery/        # Technical, functional, and UX audits (This directory)
├── app/                     # Next.js App Router (pages, APIs, and route configurations)
│   ├── [slug]/              # Catch-all dynamic route for custom landings (Experience Studio)
│   ├── admin/               # Back-office administration panel
│   │   ├── audit/           # Audit logs and operation history
│   │   ├── config/          # Global storefront parameters and configurations
│   │   ├── cupones/         # Discount coupons management
│   │   ├── pedidos/         # Customer order lookup and status updates
│   │   ├── productos/       # Catalog manager (add, edit, stock adjustments)
│   │   ├── resenas/         # User reviews moderator (approve/reject workflow)
│   │   ├── studio/          # Nezus Experience Studio drag-and-drop CMS shell
│   │   └── usuarios/        # Customer profiles and roles manager
│   ├── api/                 # Endpoint Route Handlers (Auth, orders, webhooks)
│   ├── buscar/              # Storefront search page
│   ├── checkout/            # Checkout form page (totals, shipping address, payment methods)
│   ├── club-nezus/          # Loyalty club and subscribers benefits landing
│   ├── login/               # Authentication sign-in portal
│   ├── registro/            # Authentication sign-up portal
│   ├── tienda/              # Main Catalog page (filtering, sorting, and product grid)
│   ├── producto/            # Product detail catch-all route ([slug] subfolder)
│   └── layout.tsx           # Global layouts (injects CSS variables, scripts, and context providers)
├── components/              # Shared components
│   ├── animations/          # Motion scripts and page transitions
│   ├── layout/              # Structural components (header, footer, storefront section wrappers)
│   └── ui/                  # Reusable UI primitives (buttons, carousels, cards, sheets, etc.)
├── features/                # Domain-Driven Feature Modules
│   ├── brand/               # Editorial visual sections (Lookbook, About, Octagon, Testimonials)
│   ├── cart/                # Shopping cart slide-out sheet (CartSheet component)
│   ├── products/            # Catalog features (ProductCard, ProductDetails, SearchFilters, Reviews)
│   └── studio/              # CMS / EMS Engine (Zustand store, actions, components, builders)
├── lib/                     # Utilities, contexts, constants, and shared types
│   ├── supabase/            # Client, server, and middleware Supabase client factories
│   ├── auth-context.tsx     # Session, user profile, and register/login state machine
│   ├── cart-context.tsx     # Shopping bag actions and localStorage synchronization
│   ├── wishlist-context.tsx # Favorites loader and backend persistent states
│   └── types.ts             # Global TypeScript interface declarations (Product, Order, Category, etc.)
├── public/                  # Static assets (logos, icons, placeholders, local typography files)
└── supabase/                # Database migrations, seed data, and schema definitions
    ├── migrations/          # Incremental database structures
    ├── schema.sql           # Core database schema (products, reviews, orders, profiles)
    └── studio_schema.sql    # Experience Studio CMS database schema (drafts, media, configurations)
```

---

## 2. Separation of Concerns & Architectural Fit

* **Modular Domain Features (`/features`)**:
  Domain logical units are self-contained. For example, `features/studio` encapsulates all widgets, state management (Zustand), and actions necessary for Experience Studio, preventing bleed into the global `/components` space.
* **Presentational vs Logical Division**:
  * `/components/ui` houses raw, atomic presentation elements (Radix + Tailwind CSS v4 custom classes).
  * `/features` connects these atomic components to domain-specific business logic (e.g. `ProductCard` utilizing `Heart` from UI and `useWishlist` context).
* **Routing Isolation (`/app`)**:
  Pages only act as route entry points. They load context or execute async server calls, delegating rendering to `/features` or `/components/layout`.
