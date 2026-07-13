# 💻 Coding Standards — Code Guidelines

This document outlines the coding standards, TypeScript patterns, and development guidelines in the Nezus codebase.

---

## 1. React & Next.js Standards

* **React 19 Component Declarations**:
  * Functional components must use named exports rather than default exports.
  * Suffix indicators (`"use client"` or `"use server"`) must be placed at the very top of files to define component rendering scopes.
* **Server vs. Client Components Separation**:
  * Fetch operations and database mutations must run in Server Components or Server Actions, reducing client-side javascript load.
  * User interactions, event listeners, and local states (such as form hooks, drawers, and context providers) must run in Client Components.
* **Iframe Sandbox Restrictions**:
  * Storefront previews running in an iframe inside Nezus Experience Studio must use sandbox parameters:
    ```html
    sandbox="allow-same-origin allow-scripts"
    ```
  * Iframe pointer events must be disabled (`pointer-events: none`) when in layout design mode to prevent navigation clicks.

---

## 2. TypeScript & Data Types Constraints

* **Interface Definitions**:
  * Data types must be declared as interfaces or types in [lib/types.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/types.ts).
  * The `any` type is prohibited. Decoupled JSON attributes must use `Record<string, unknown>` or `JSONB` structures.
* **Component Prop Interfaces**:
  * Props passed to React components must use explicit TypeScript definitions (e.g. `interface ProductCardProps { product: Product }`).

---

## 3. Database & Network Guidelines

* **Bypass RLS for Guest Checkout**:
  * Guest purchases are processed using `supabaseAdmin` initialized with the service role key, bypassing client RLS constraints securely.
  * Bypassing RLS is restricted to `/api/*` handlers running on the server; client components are prohibited from accessing the service role key.
* **Supabase Browser Client Memoization**:
  * Client components must memoize the Supabase browser client to prevent duplicate client initialization on re-renders:
    ```typescript
    const supabase = useMemo(() => createClient(), [])
    ```
* **Strict Input Sanitization**:
  * CMS layout parameters must be sanitized using helper routines (such as `sanitizeObject` in [config.actions.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/actions/config.actions.ts)) before database storage to prevent Stored XSS attacks.
* **Error Boundaries**:
  * Critical components must wrap operations in Try/Catch blocks or React Error Boundaries to prevent database or connection drops from crashing the storefront layout.
