# Matriz de Riesgos y Mitigación (04-risk-matrix.md)

Este documento identifica los riesgos técnicos y operativos críticos para cada Épica de **Nezus Bisutería**, calificándolos según probabilidad e impacto, y definiendo medidas preventivas y planes de acción alternativos.

---

## 1. Escala de Riesgo

* **Probabilidad**: Baja, Media, Alta.
* **Impacto**: Bajo, Medio, Alto, Crítico.
* **Severidad**: Calculada en base a la intersección de ambos factores (Baja/Media/Alta/Crítica).

---

## 2. Matriz Detallada de Riesgos por Épica

### Epic 1: Experience Studio (CMS Visual)
* **Riesgo**: Fugas de memoria por acumulación de escuchas de mensajes (`postMessage`) y desbordamientos en el render del Canvas del iframe.
* **Probabilidad**: Media | **Impacto**: Alto | **Severidad**: **Alta**
* **Mitigación**: Implementar un cleanup estricto de listeners en el hook de desmontaje de React (`useEffect` return cleanup).
* **Plan de contingencia**: Error Boundary de React en el Canvas que intercepte fallas, las notifique al panel del Host y ejecute un rollback del estado del Zustand Store al último paso estable (Undo automático).

---

### Epic 2: Storefront Premium
* **Riesgo**: Desajustes de diseño (Cumulative Layout Shift) en la Home y fichas de joyería en dispositivos de pantallas estrechas.
* **Probabilidad**: Baja | **Impacto**: Medio | **Severidad**: **Media**
* **Mitigación**: Definir dimensiones explícitas (`aspect-ratio` o placeholders con skeleton loader) para todos los banners de imágenes y bloques estructurales en CSS.
* **Plan de contingencia**: Desactivar bloques dinámicos sospechosos mediante Feature Flags y servir layouts estáticos simplificados de reserva en CSS.

---

### Epic 3: Catálogo Inteligente
* **Riesgo**: Degradación del rendimiento de base de datos PostgreSQL por búsquedas relacionales complejas y filtros anidados sobre campos JSONB.
* **Probabilidad**: Media | **Impacto**: Alto | **Severidad**: **Alta**
* **Mitigación**: Crear índices B-Tree específicos y limitar la paginación a nivel de base de datos a 12 ítems fijos con cursores secuenciales (evitando `OFFSET` pesado).
* **Plan de contingencia**: Desviar consultas repetitivas de búsqueda a un caché temporal en memoria perimetral (Vercel Edge Cache) por 5 minutos.

---

### Epic 4: Video Commerce
* **Riesgo**: Bloqueo masivo de autoreproducción de bucles de pasarela por políticas de ahorro de batería en navegadores móviles (iOS Safari / Android Chrome).
* **Probabilidad**: Alta | **Impacto**: Medio | **Severidad**: **Alta**
* **Mitigación**: Forzar en el código del servidor las propiedades inalterables `muted={true}`, `autoPlay={true}`, `loop={true}`, `playsInline={true}`.
* **Plan de contingencia**: El Lazy Video Player inicia tapado por la imagen poster (portada) en alta resolución y solo expone el video tras detectar evento de carga exitosa (`onCanPlayThrough`). Si se bloquea, se oculta el video manteniendo la portada beige intacta.

---

### Epic 5: Checkout y Pedidos
* **Riesgo**: Race conditions (compra concurrente de la misma joya de stock único) y manipulación del total de compra en el navegador.
* **Probabilidad**: Media | **Impacto**: Crítico | **Severidad**: **Crítica**
* **Mitigación**: Transacciones SQL en PostgreSQL con aislamiento y reevaluación de stock en el backend, recalculando precios usando datos exclusivos del servidor, omitiendo los inputs modificables del frontend.
* **Plan de contingencia**: Si se detecta discrepancia de stock en el proceso de inserción, la transacción se cancela (rollback de base de datos), se desbloquea el checkout en el cliente y se le expone una alerta beige detallando qué joya se ha agotado.

---

### Epic 6: SEO Platform
* **Riesgo**: Generación lenta de `sitemap.xml` dinámico que cause timeout o sobrecargue la base de datos de producción ante solicitudes automatizadas de crawlers de búsqueda.
* **Probabilidad**: Baja | **Impacto**: Alto | **Severidad**: **Media**
* **Mitigación**: Implementar regeneración incremental estática (ISR) en la ruta del sitemap configurando una revalidación mínima de 6 horas.
* **Plan de contingencia**: Generar el archivo sitemap de forma estática durante el proceso de build de producción diario y servirlo como archivo plano desde el directorio `public/`.

---

### Epic 7: Motion Language (Animaciones)
* **Riesgo**: Ralentización visual y saltos en transiciones en móviles antiguos por animar propiedades CSS no aceleradas por hardware (ej. `margin`, `height`, `left`).
* **Probabilidad**: Alta | **Impacto**: Medio | **Severidad**: **Alta**
* **Mitigación**: Prohibir por convención de código la animación de cualquier propiedad de distribución que force recalcular el flujo del documento. Utilizar exclusivamente `transform: translate3d/scale` y `opacity`.
* **Plan de contingencia**: Detectar soporte CSS y APIs de rendimiento. Si se activa la consulta de medios `prefers-reduced-motion` o el framerate de renderizado cae de 30 FPS, inhabilitar de inmediato las animaciones JS aplicando transiciones estáticas instantáneas CSS.

---

### Epic 8: Analytics
* **Riesgo**: Retardo en las transiciones de páginas y clics del cliente si el script recolector de eventos ejecuta peticiones HTTP síncronas bloqueando el hilo de ejecución principal.
* **Probabilidad**: Baja | **Impacto**: Medio | **Severidad**: **Baja**
* **Mitigación**: Despachar las analíticas utilizando el método nativo no bloqueante `navigator.sendBeacon` o mediante tareas programadas de baja prioridad (`requestIdleCallback`).
* **Plan de contingencia**: Desactivar el tracker de eventos temporalmente mediante un flag global en el cliente ante picos masivos de tráfico.

---

### Epic 9: Campañas de Marketing & Cupones
* **Riesgo**: Canje de cupones caducados o duplicación ilícita por diferencias de zonas horarias entre clientes y servidores.
* **Probabilidad**: Media | **Impacto**: Alto | **Severidad**: **Alta**
* **Mitigación**: Almacenar y evaluar fechas de cupones estrictamente bajo marcas temporales UTC del servidor de base de datos Supabase.
* **Plan de contingencia**: Habilitar un script de desactivación masiva automática en base de datos para anular cupones conflictivos de inmediato si se reporta un canje anómalo en producción.

---

### Epic 10: Performance
* **Riesgo**: Carga inicial pesada (hidratación lenta) del Storefront por incluir librerías del editor visual en el paquete general de producción para clientes de la tienda.
* **Probabilidad**: Media | **Impacto**: Alto | **Severidad**: **Alta**
* **Mitigación**: Aislamiento estricto y carga diferida (Dynamic Imports con Next.js) de todas las herramientas de edición y sus correspondientes dependencias JSX/CSS.
* **Plan de contingencia**: Auditorías automatizadas en CI/CD que bloqueen el merge de ramas si el peso del bundle inicial supera los límites recomendados.
