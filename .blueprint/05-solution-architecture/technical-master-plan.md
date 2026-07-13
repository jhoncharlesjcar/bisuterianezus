# Plan Maestro Técnico Nezus (Technical Master Plan)

Este documento representa la síntesis y consolidación de la arquitectura de solución, estándares y estrategia técnica global para Nezus Bisutería, actuando como la guía de referencia obligatoria para cualquier implementación futura.

---

## 1. Resumen de la Arquitectura Completa

Nezus Bisutería se estructura bajo un diseño de arquitectura serverless por capas desacopladas, asegurando la separación clara de responsabilidades y facilitando la evolución del e-commerce:

```
┌──────────────────────────────────────────────────────────┐
│             Capa de Presentación (Storefront)            │
│  → Renderizado híbrido en el borde de red (Edge CDN).    │
│  → Animaciones optimizadas por aceleración de hardware.   │
└────────────────────────────┬─────────────────────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│              Capa de Aplicación (Servicios)              │
│  → Orquestación de casos de uso (Checkout, Borradores).  │
│  → Zustand Store e integradores de red desacoplados.    │
└────────────────────────────┬─────────────────────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│           Capa de Infraestructura (Servidores)          │
│  → Persistencia PostgreSQL relacional en la nube.        │
│  → Triggers SQL de inventario y RLS para protección.     │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Decisiones Arquitectónicas Justificadas

* **Renderizado Híbrido (ISR + CSR)**:
  * *Decisión*: La Home y las fichas de detalle se renderizan de forma estática en el servidor (ISR) con revalidación bajo demanda; el checkout y el perfil privado se procesan de forma dinámica en el navegador (CSR).
  * *Justificación*: Maximiza la velocidad de carga de cara al cliente (TTFB < 200ms) y optimiza el posicionamiento orgánico (SEO), al tiempo que resguarda la privacidad de datos personales de compras.
* **Transacciones Controladas por Servidor**:
  * *Decisión*: El cálculo final de importes y existencias se procesa de forma obligatoria en la API de backend, omitiendo el RLS del cliente mediante privilegios administrativos restringidos.
  * *Justificación*: Previene la manipulación de precios de las joyas y asegura la integridad atómica del stock mediante triggers lógicos en la base de datos PostgreSQL, blindando el comercio.

---

## 3. Componentes y Dependencias Críticas

* **Zustand Editor Store (CMS)**: Orquesta la previsualización y el historial de cambios del Experience Studio en memoria local de forma rápida, sirviendo como núcleo del constructor visual.
* **Transaction Route Handler (API)**: Procesa el registro de órdenes de compra y el enlace de contacto con WhatsApp de ventas, sirviendo como motor financiero principal.
* **Database Triggers (DB)**: Ejecutan de manera autónoma las deducciones de stock de productos y los hitos de tracking de envíos en base de datos.
* **Dependencia Crítica de Infraestructura**: Conectividad redundante e inmediata con la nube de persistencia relacional. Caídas de conectividad detienen el funcionamiento de la tienda y la edición del CMS.

---

## 4. Prioridades de Implementación y Mitigación de Riesgos

### 4.1 Prioridades Técnicas
1. **Seguridad y RLS**: Corregir políticas RLS vulnerables en las tablas del CMS programado e inyectar validaciones sintácticas en inputs de enlaces.
2. **Robustez Transaccional**: Incorporar bloques transaccionales atómicos en el endpoint de creación de pedidos de API para evitar stocks inconsistentes en fallos de red a mitad del bucle.
3. **Carga Diferida de Assets**: Implementar el Lazy Loading de videos MP4 pesados de campaña y carruseles inferiores del catálogo para cumplir las cuotas de Core Web Vitals en móviles.

### 4.2 Mitigación de Riesgos
* **Riesgo de Inconsistencias**: Resuelto mediante el libro contable de existencias `inventory_logs` que registra cada movimiento físico de stock (venta, restock, merma) para auditorías.
* **Riesgo de Enlaces Rotos**: Mitigado por diálogos de confirmación críticos antes de alterar slugs de páginas publicadas en vivo en el Experience Studio.

---

## 5. Estrategia de Crecimiento a Cinco Años (Escalabilidad)

Para soportar la evolución de Nezus Bisutería hacia volúmenes masivos de ventas y herramientas avanzadas de marketing, la arquitectura define tres pilares de expansión:
1. **Expansión Internacional (Multi-Idioma y Divisa)**: Soporte para tablas relacionales de tipos de cambio de divisas y traducción de catálogos mediante esquemas de columnas estructuradas JSONB en PostgreSQL.
2. **Búsquedas de Precisión con Inteligencia Artificial**: Integración de la extensión vectorial en la base de datos PostgreSQL para búsquedas semánticas y recomendaciones inteligentes basadas en gustos.
3. **Multi-Tenant (Atelier Corporativo)**: Soporte para múltiples sub-sitios de marca compartiendo la misma base de código física incorporando discriminadores lógicos de inquilinos en las consultas SQL.
