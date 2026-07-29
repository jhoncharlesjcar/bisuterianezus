# Registro de Trabajo & Auditoría Integral - Nezus Bisutería

**Fecha:** 22 de Julio de 2026  
**Proyecto:** Nezus Bisutería Fina  
**Estado:** ✅ Verificado y Compilado (0 Errores en TypeScript)

---

## 📌 Resumen de Cambios e Implementaciones del Día

### 1. 🐛 Corrección de Pantalla en Blanco en Celulares (Error de Hidratación & Extensiones)
- **Problema**: Extensiones del navegador que alteran el DOM (como inspectores de fuentes/temas) provocaban la excepción `Uncaught NotFoundError: Failed to execute 'removeChild' on 'Node'`, desarmando el árbol VDOM de React y dejando la pantalla en blanco en móviles.
- **Solución**:
  - Se creó el componente cliente aislado [`components/layout/dom-guard.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/dom-guard.tsx) que intercepta de forma segura en `useEffect` las llamadas a `removeChild` e `insertBefore` fuera del ciclo de React.
  - Se eliminaron etiquetas `<script>` raw del `<head>` en [`app/layout.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx), garantizando coincidencia 100% entre HTML del servidor y cliente (SSR -> Hydration).

---

### 2. 🛍️ Corrección de Categoría "Carteras" & Menú Móvil
- **Problema**: La categoría "Carteras" no se mostraba en la lista desplegable del panel administrativo ni en el menú de navegación móvil.
- **Solución**:
  - **Select Component**: Se modificó [`components/ui/select.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/select.tsx) reemplazando `h-[var(--radix-select-trigger-height)]` por `h-auto max-h-80`, evitando que el menú desplegable se recortara en celulares.
  - **API & Navegación**: Se unificaron las categorías de la base de datos con `fallbackCategories` en [`app/api/categories/route.ts`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/categories/route.ts), [`components/layout/header.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx) y [`app/tienda/tienda-content.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/tienda-content.tsx).
  - **Vista vacía elegante**: Se vincularon los productos curados en vista previa con distintivo "Próximamente" e integración del modal de lista de espera en la categoría Carteras.

---

### 3. 🔒 Auditoría de Seguridad & Backend APIs
- **Rate Limiting por IP**: Se aplicó protección contra scraping y ataques de fuerza bruta usando `@upstash/ratelimit` / `lib/rate-limit.ts` en:
  - `/api/search` (30 req/min)
  - `/api/categories` (60 req/min)
  - `/api/coupons/validate` (10 req/min)
  - `/api/orders` (5 req/min)
- **Validación de Métodos de Pago**: Se restringió el campo `payment_method` en `/api/orders` a los métodos autorizados (`izypay`, `whatsapp`, `yape_plin`, `transferencia`, `contraentrega`).
- **Validación de UUID**: En la API administrativa `/api/admin/products` se exige formato UUID válido en peticiones DELETE.
- **Moderación de Reseñas**: Se cambió el estado inicial de las nuevas reseñas a `status: "pending"` en `/api/reviews`.

---

### 4. 📱 UX/UI Móvil & Tablet
- **Touch Targets (44×44px)**: En [`features/products/product-card.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx), se ajustaron las dimensiones de los botones de navegación de imágenes y favoritos a `44x44px` (`w-11 h-11`) para evitar toques accidentales en móviles.
- **Filtros en Búsqueda Móvil**: En [`app/buscar/page.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/buscar/page.tsx), se ocultó el sidebar rígido en celulares y se agregó un botón con drawer desplegable (`Sheet`).
- **Ajuste de Modales en Tablets**: En [`features/products/quick-view-modal.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/quick-view-modal.tsx), se fijó la altura máxima a `max-h-[85vh]` con desplazamiento vertical interno.
- **Grilla de Productos Relacionados**: En [`features/products/product-details.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx), se ajustó la grilla a `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`.

---

### 5. 💎 Mejoras Gratuitas de Alto Impacto ($0 Costo)
- **🗺️ Mapa Interactivo de Tienda Física**:
  - Creado [`components/brand/store-map.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/brand/store-map.tsx) embebiendo OpenStreetMap (100% gratuito, sin clave API de Google Maps).
  - Incluye dirección (*Jr. José Gálvez 444 stand N°25, Magdalena del Mar, Lima*), horarios, teléfono y enlace directo a Google Maps. E integrado en [`app/nosotros/page.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/nosotros/page.tsx).
- **🖼️ Tarjetas Open Graph para WhatsApp**:
  - Configurados metadatos dinámicos en [`app/producto/[slug]/page.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/producto/%5Bslug%5D/page.tsx) (`og:type`, `og:image`, precio en Soles `S/ xx.xx`, siteName e idioma `es_PE`).
- **📱 Soporte Viewport iOS**:
  - Exportado objeto `viewport` con `viewportFit: "cover"` en [`app/layout.tsx`](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx) para optimizar pantallas con notch/dynamic island.

---

## 🔬 Verificación
- **Compilación de TypeScript**: `pnpm exec tsc --noEmit` completado con **0 errores**.

---

## 📌 Actualización de Cambios Recientes (Julio 2026)

### 1. ⚡ Despliegue en Vercel & Cron Jobs (`vercel.json`)
- **Límite de Vercel Hobby**: Se ajustó `vercel.json` para ejecutar `/api/cron/scheduled-publishes` a la medianoche `0 0 * * *`, solucionando el rechazo de build provocado por cron jobs de frecuencia menor a 24 horas en cuentas gratuitas Hobby.

### 2. 📜 Desactivación de Lenis Scroll en Admin & Experience Studio
- **Rutas Admin**: Se evitó la inicialización de Lenis Smooth Scroll en `/admin` y subrutas.
- **Paneles de Editor**: Se incluyó el atributo `data-lenis-prevent` en los paneles de herramientas y previsualización para impedir bloqueos del scroll vertical en laptops y monitores táctiles.

### 3. 👜 Rutas Dedicadas & Categoría Carteras
- **Páginas Dedicadas**: Creación de las rutas estáticas `/aretes`, `/collares`, `/pulseras` y `/carteras` con SSG/SSR y SEO optimizado.
- **Categoría Carteras**: Inclusión de `CARTERAS` en los endpoints de la API de productos y panel administrativo.
- **Diseño Unificado**: Adaptación de la vista de Carteras al catálogo con badge de "Próximamente" e integración del modal de lista de espera.

### 4. 🧹 Formateo Canónico de Tailwind v4 y ESLint 9
- **Clases Canónicas**: Actualización de selectores utilitarios obsoletos a la sintaxis nativa de Tailwind CSS v4.
- **Linting**: Corrección de advertencias ESLint en `app/tienda/tienda-content.tsx` y `features/studio/components/categories/categories-builder.tsx`.

