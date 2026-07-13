# 04-experience-studio-dna.md: ADN de Nezus Experience Studio 3.0

Este documento especifica la arquitectura del constructor visual **Nezus Experience Studio 3.0**, concebido como el sistema operativo visual que unifica la administración del atelier.

---

## 🏗️ Filosofía de Autonomía Custodiada

Nezus Experience Studio 3.0 no es un CMS tradicional; es un **Visual Commerce Operating System** a medida. Su existencia responde a la necesidad de otorgar independencia total de maquetación a administradoras no técnicas, garantizando simultáneamente que el diseño no pueda ser deformado o roto en producción.

---

## ⏱️ La Regla de Oro: Menos de 30 Segundos

> **Toda acción administrativa dentro de la plataforma debe poder ser completada por una persona sin conocimientos técnicos en menos de 30 segundos.**
> 
> Si un flujo —por ejemplo, programar una portada de campaña estacional, asociar productos a un lookbook de video o modificar un color de acento— requiere más de 30 segundos de interacción activa o requiere buscar tutoriales externos, **el diseño de producto se considera fallido y debe reconstruirse**.

---

## ⚙️ Desacoplamiento Técnico de Alto Rendimiento

Para evitar que la carga y complejidad del editor visual degrade la velocidad de la tienda pública de clientes, se implementa una arquitectura desacoplada:

```
┌────────────────────────────────────────────────────────┐
│      Arquitectura Host/Canvas de Experience Studio    │
├────────────────────────────────────────────────────────┤
│  Panel de Administración (Host, Zustand Store)         │
│                        │                               │
│                        ▼ Secure postMessage Payload    │
│  Iframe de Previsualización en Vivo (Canvas, Storefront)│
└────────────────────────────────────────────────────────┘
```

1. **Host (Panel de Control)**: Ejecuta la lógica del editor, los inputs y la gestión de la pila del historial en memoria de Zustand, limitada estrictamente a **MAX_HISTORY = 20** para evitar fugas de memoria y asegurar 60 FPS consistentes.
2. **Canvas (Iframe Aislado)**: Es una instancia del storefront público que se ejecuta bajo el parámetro `preview=true`. Escucha de forma segura los mensajes JSON enviados por `postMessage`. Inyecta los tokens de diseño y re-ordena los slots del DOM en caliente sin recargar la página.
3. **Seguridad Origin-Lock**: El listener del iframe valida de forma obligatoria que el origen de la comunicación coincida exactamente con el dominio seguro de administración, rechazando inyecciones externas de código.
4. **Revalidación Inmediata de Caché Edge**: Al guardar cambios, el Host despacha una señal de revalidación estática de caché (ISR / Edge Revalidation) para actualizar la tienda pública de forma inmediata en los servidores de borde (Vercel/Cloudflare CDN), combinando velocidad de carga instantánea con datos frescos.

---

## 🗂️ Mapeo de Módulos Nucleares del OS

El sistema se compone de **26 módulos nucleares** con responsabilidades específicas:

1. **Dashboard**: Métricas comerciales simplificadas y accesos directos de maquetación.
2. **Brand Studio**: Control unificado de tokens cromáticos y tipografía de lujo aprobada.
3. **Experience Studio**: El canvas interactivo de previsualización en vivo.
4. **Pages**: Gestión visual de rutas dinámicas y landings promocionales.
5. **Products**: Control del catálogo, tallas e integración de alertas de inventario.
6. **Categories**: Jerarquías y descripciones editoriales para el catálogo de joyas.
7. **Collections**: Gestión de portadas y banners vinculados a colecciones.
8. **Campaigns**: Agendador de portadas y layouts para eventos comerciales.
9. **Promotions**: Programador visual de precios de descuento controlados por vigencia.
10. **Video Commerce**: Vinculador de lookbooks de video (hasta 5 joyas por video).
11. **Media Library**: Optimización autónoma de imágenes subidas a formato WebP.
12. **Navigation**: Menús editables visualmente por drag & drop.
13. **Theme System**: Sistema de temas cromáticos dinámicos (HSL).
14. **Motion Studio**: Regulador de efectos y velocidad del Luxury Motion.
15. **SEO Studio**: Gestor invisible que traduce metadatos a preguntas coloquiales.
16. **Analytics**: Monitoreo simple de visualizaciones y conversiones de joyas.
17. **Customers**: Historiales y perfiles del Club Nezus.
18. **Orders**: Control de estados de envío y validación de stock.
19. **Reviews**: Moderación y aprobación previa de comentarios de clientes.
20. **Coupons**: Generación de cupones con límites de uso y fechas estricta.
21. **Notifications**: Plantillas de mensajería para WhatsApp y correo transaccional.
22. **Integrations**: Conectividad segura con Supabase, Cloudinary y pasarelas.
23. **Settings**: Configuración legal de la empresa, teléfonos y ubicaciones.
24. **Publish Center**: Agendador horaria de publicaciones y previsualización aislada.
25. **Backup & History**: Historial de copias de seguridad de plantillas de base de datos.
26. **AI Assistant**: Auditor de rendimiento, inventario y generador de descripciones.
