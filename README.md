# 💎 Nezus Bisutería Artesanal Fina

> **Plataforma E-commerce de Lujo** construida con Next.js, React y Supabase.

---

## 🚀 Tecnologías Principales

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS v4.
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage).
- **Animaciones**: Framer Motion (Experiencia Premium).
- **UI Components**: Radix UI + Lucide Icons.
- **Integración**: Checkout personalizado vía WhatsApp.

---

## 📂 Estructura del Proyecto

```bash
├── app/          # Rutas y Endpoints (App Router)
├── features/     # Módulos de Negocio (Cart, Products, Auth, Brand)
├── components/   # Reutilizables (UI, Layout)
├── lib/          # Configuración, Contextos, Constantes y Utils
└── public/       # Activos Estáticos y Fuentes
```

---

## 🛠️ Configuración de Desarrollo

1. **Clonar el repositorio.**
2. **Instalar dependencias**:
   ```bash
   npm install
   ```
3. **Configurar variables de entorno**:
   Crea un archivo `.env.local` con las credenciales de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key
   ```
4. **Ejecutar en desarrollo**:
   ```bash
   npm run dev
   ```

---

## 🎨 Rediseño Editorial y Fluidez Visual (v1.4) - *Últimas Mejoras*

Se han implementado directrices de diseño UX/UI de nivel Senior para transformar el sitio en una experiencia visual continua, equilibrada y de alta costura:

### 1. Sistema Tipográfico Unificado (`NovareseStd`)
- **Implementación Global**: Configurado como la fuente tipográfica predeterminada (`font-sans` y `font-serif`) mediante la directiva `@theme` en Tailwind CSS v4.
- **Coherencia**: Todo el contenido base, descripciones y títulos del proyecto heredan la fuente elegante NovareseStd, eliminando inconsistencias tipográficas anteriores.

### 2. Transición de Logo Estilo Swarovski
- **Efecto Scroll**: El logotipo central gigante del Hero se desvanece y se desplaza suavemente hacia arriba (translate-Y) al hacer scroll sin sufrir deformaciones por escala.
- **Fusión en Header**: En sincronía con el desvanecimiento del logo central, el logotipo del menú de navegación de la esquina izquierda aparece limpiamente reemplazándolo.

### 3. Layout Continuo de Ancho Completo (Full-Bleed)
- **Nosotros & Promociones**: Los bloques "Nosotros" y la colección "Octagon" se expandieron al 100% del ancho de la pantalla (`w-full`), eliminando los márgenes laterales artificiales.
- **Alternancia Dinámica**: Se estructuraron en cuadrículas de 50/50 y se estandarizó una altura mínima de `600px`. Se programaron para alternar su orientación para enriquecer la lectura visual:
  - *Lookbook 3*: Texto (Izquierda) ➔ Imagen (Derecha)
  - *Promociones*: Imagen (Izquierda) ➔ Texto (Derecha)
- **Cero Huecos Blancos**: Los rellenos inferiores se redujeron a `pb-0`, eliminando cualquier franja blanca o separación brusca entre secciones contiguas.

### 4. Cuadrícula de Testimonios Ajustada
- **Distribución Multidispositivo**: Mostrando ahora exactamente **4 testimonios** simultáneos en computadoras de escritorio y **2 testimonios** en dispositivos móviles (en formato de cuadrícula lado a lado).
- **Legibilidad Mobile**: Adaptación especial de paddings, tamaños de avatares y jerarquía de texto para evitar desbordamientos y mantener un diseño impecable en pantallas pequeñas.

### 5. Compresión y Micro-ajustes de Espacios
- **Cabecera**: Reducción del 50% en las alturas del Header y en la separación de enlaces y botones para una barra de navegación más minimalista.
- **Banner del Club**: Reducción del 10% en el alto del banner rosa de suscripción, con un desplazamiento del 10% hacia la izquierda en su emblema octogonal decorativo.

---

## 🛍️ Sistema de Checkout y E-commerce Optimizado (v1.5) - *Nuevas Funcionalidades*

Se ha implementado el flujo de conversión final y optimizaciones críticas de rendimiento, SEO y modularidad visual:

### 1. Flujo Completo de Checkout & Pedidos
- **Creación de Órdenes**: Endpoint `POST /api/orders` para procesar pedidos en base de datos generando un formato personalizado de ticket `NZ-YYYYMMDD-XXXX`.
- **Formulario de Pago y Envío**: Nueva vista interactiva en `/checkout` que consolida el carrito, calcula los totales dinámicamente y recopila los datos del cliente.
- **Confirmación con Enlace WhatsApp**: Vista `/pedido-confirmado` que carga de forma segura los datos de la orden (soporta invitados mediante bypass de auth por UUID/Número de Orden) y crea un enlace de redirección a WhatsApp con formato estético premium detallando el pedido y datos de entrega.

### 2. Rendimiento y DX (Developer Experience)
- **Descomposición del Header**: El archivo monolítico `header.tsx` se dividió extrayendo el cintillo animado de anuncios a `top-ticker.tsx` y el menú dinámico de categorías a `mega-menu.tsx`.
- **Memoización de Supabase Clients**: Envoltura de `createClient()` usando `useMemo` dentro de `auth-context.tsx` y `wishlist-context.tsx` para evitar regeneraciones del cliente en el ciclo de vida del frontend.

### 3. Sincronización del Schema DB (`supabase/schema.sql`)
- **Alineación con TypeScript**: Incorporación de la columna `short_description TEXT` a la tabla `products` y cambio de nombre de la tabla de favoritos a `wishlists` (plural).

### 4. Indexación y SEO Avanzado
- **Robots.txt**: Archivo dinámico `/robots.txt` para controlar el rastreo de bots (excluyendo `/admin` y `/perfil`).
- **Structured Data JSON-LD**: Bloques de datos estructurados de tipo `Organization` en la página de inicio y `Product` / `Offer` en el detalle del producto para rich snippets de Google.

### 5. Ajustes Visuales de la Tienda
- **Estética Editorial**: Peso tipográfico del Hero Carousel reducido a `font-light` para la esencia Swarovski.
- **Botones de Filtro/Orden**: Aumentados un **30%** en tamaño de texto/iconos y un **20%** en ancho horizontal (`px-8` / `px-10`).
- **Reducción de Espacios**: Eliminación del espacio divisorio e intermedio entre la barra de filtros y la cuadrícula.
- **Espacio Lateral Móvil**: Ajuste a `px-1` en el contenedor para posicionar las tarjetas de productos más pegadas a los bordes de la pantalla.
- **Eliminación de Efecto Hover**: Se removió la animación que levantaba las tarjetas en el eje Y al pasar el cursor.

---

## 🏛️ Nueva Arquitectura de Catálogo (v1.3)

Se ha separado la estructura de taxonomía estricta de las campañas de marketing para mejorar el filtrado:
- **Categorías Principales**: Clasificación física estricta (`Aretes`, `Collares`, `Pulseras`, `Carteras`).
- **Colecciones Especiales**: Agrupaciones comerciales promocionales (ej. `Edición Limitada`, `Geometría del Lujo`).
- **Migración de Datos**: Se actualizó la base de datos para que todos los productos respeten su Categoría Principal independientemente de la Colección a la que pertenezcan, resolviendo el problema de exclusión mutua en los filtros.
- **Navegación**: Menús y barra lateral de filtros (Store UI) actualizados para mostrar ambas taxonomías de forma paralela.

---

## ✒️ Autoría
Diseñado y Desarrollado por **Jcar Labs** para Nezus.
