# Feature: Grilla de Catálogo y Filtros

---

## Objetivo
Implementar la grilla de catálogo de joyas y sus filtros dinámicos (categoría, material y rango de precios con debouncer), combinando renderizado estático inicial (ISR) con consultas parametrizadas fluidas en cliente.

---

## Contexto
Permite al cliente explorar cómodamente la colección completa de bisutería de lujo artesanal fina.

---

## Referencias
* Product Specification: [product-catalog.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/product-catalog.md)
* Technical Design: [products.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/products.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Filtrado dinámico local por categorías y slider de precios debounced a 300ms. Paginación por cursor de 12 ítems fijos por consulta.
* **Fuera de Alcance**: Filtros complejos multi-atributo relacionales que exijan reestructurar esquemas en base de datos.

---

## Dependencias
* RLS de Catálogo de Productos (`F1`)

---

## Archivos involucrados
* `[MODIFICADO]` `features/products/category-grid-content.tsx` (Componente de la grilla pública)
* `[NUEVO]` `app/api/products/filter/route.ts` (API endpoint de filtrado optimizado)

---

## Flujo esperado
1. El Cliente accede a `/tienda`. El servidor sirve el HTML inicial prerenderizado.
2. El Cliente arrastra el Slider de Precios a S/ 250.
3. Se detiene el cursor ➔ tras 300ms de debounce se actualiza la URL del navegador.
4. Se despacha petición `GET /api/products/filter?maxPrice=250`.
5. Se reciben los resultados ➔ la grilla cambia de opacidad suavemente y dibuja las tarjetas.

---

## Casos exitosos
* Filtrado instantáneo mostrando joyas por debajo del precio establecido.

---

## Casos de error
* Falla de red ➔ Error Boundary local muestra alerta beige minimalista ofreciendo botón de reintento.

---

## Estados
* **Loading**: Opacidad de grilla reducida al 50% con indicador de carga sutil.
* **Success**: Dibujo fluido a 60 FPS de tarjetas.
* **Empty**: Mensaje "No se encontraron joyas que coincidan con sus criterios".

---

## Validaciones
* Rangos de precio deben ser enteros positivos mayores que cero.

---

## Reglas de negocio
* El cálculo final de precios de venta para la orden en el checkout se ejecuta de forma independiente en el servidor omitiendo variables manipuladas de cliente.

---

## Requisitos UX
* Transiciones suaves CSS de revelado. Stagger rítmico uniforme al repintar tarjetas. Spacing amplio para respirar visualmente.

---

## Requisitos técnicos
* Paginación indexada por cursores de base de datos para asegurar consultas veloces en PostgreSQL.

---

## Seguridad
* Sanitización obligatoria de parámetros del Query string para prevenir inyecciones SQL en base de datos.

---

## Performance
* Carga diferida (Lazy Loading) de las imágenes de las tarjetas del catálogo por debajo del viewport.

---

## Criterios de aceptación
* [ ] El slider de precios no dispara peticiones hasta transcurridos 300ms del último movimiento.
* [ ] Cero Cumulative Layout Shift (CLS) en repintados de la grilla.

---

## Casos de prueba
* *TC-GC-01*: Validar que al pulsar categorías secuencialmente rápido solo se ejecute la última consulta.

---

## Riesgos
* Lentitud de base de datos bajo tráfico concurrente. Mitigado usando Brotli en respuestas y caché perimetral ISR.

---

## Rollback
* Revertir cambios en la ruta `/tienda` y re-habilitar el catálogo estático previo.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/product-catalog.md`

---

## Estado
Ready
