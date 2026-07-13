# 📖 Glossary — Core Terminology & Concept Definitions

This document defines the key terms, visual elements, and database identifiers used throughout the Nezus storefront and CMS platform.

---

## 1. Storefront Terminology

* **Nezus Experience Studio**: The visual, drag-and-drop headless CMS and page builder located under `/admin/studio` used to manage layouts, styling, and settings.
* **Slot Pattern**: A React design pattern that passes server-rendered, SEO-friendly components (e.g. `<Hero />`, `<Lookbook />`) as props (slots) to a client component wrapper that dynamically reorders them.
* **NovareseStd**: The brand typeface configured as the default font for all storefront text.
* **Swarovski Logo Transition**: A scroll-triggered animation that fades out the large brand logo on the homepage hero and fades in the navigation menu logo.
* **WhatsApp Redirect**: A conversion flow step that translates completed order details into a pre-formatted WhatsApp template message, prompting the user to send it to customer support to finalize payment.
* **Guest Checkout**: A purchase path that allows visitors to complete orders without registering for an account.

---

## 2. Headless CMS Terminology

* **Published Config**: The active storefront layout, spacing, and theme configuration stored in the `studio_config` table.
* **Draft Config**: A work-in-progress layout state saved in `studio_drafts` to prevent edits from affecting the live storefront.
* **Theme Preset**: A predefined design configuration (e.g., Luxury Black, Rose Gold, Minimal) stored in `studio_themes` containing colors, fonts, and borders.
* **Scheduled Publish**: An automation queue entry in `studio_scheduled_publishes` configured to deploy draft layouts at a future date and time.
* **Snapshot Version**: A backup entry in `studio_versions` containing the full JSON configuration state of a published layout, used for rollbacks.

---

## 3. Database & E-commerce Identifiers

* **Category (Physical Taxonomy)**: The catalog division classification for products (e.g. `Aretes`, `Collares`, `Pulseras`, `Carteras`).
* **Collection (Marketing Taxonomy)**: The promo grouping classification for campaigns (e.g. `Edición Limitada`, `Resplandor Estival`).
* **Order Number**: A unique identifier generated on purchase matching the `NZ-[YYYYMMDD]-[4-digit random suffix]` pattern (e.g. `NZ-20260709-4321`).
* **Verified Purchase**: A review flag set to true if the reviewing user has a matching product purchase recorded in the `orders` and `order_items` tables.
