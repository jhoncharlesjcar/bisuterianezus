# 08-innovation-framework.md: Marco de Innovación y Evolución Controlada

Este documento define las directrices del Laboratorio de Innovación de Nezus para prototipar y validar nuevas tecnologías en el atelier digital sin romper la estabilidad técnica del producto ni alterar la identidad del atelier.

---

## 🚮 La Regla de Oro del Descarte de Ideas

Para evitar el engrosamiento innecesario del software (feature creep) y mantener la simplicidad refinada, cualquier nueva propuesta de funcionalidad debe ser sometida a la siguiente pregunta de descarte:

> **"¿Esta funcionalidad hace que Nezus sea una marca de lujo más fuerte, más fácil de administrar para una persona sin conocimientos técnicos y más atractiva para sus clientes?"**
> 
> *Si la respuesta ante cualquiera de las tres condiciones es **NO**, la propuesta debe descartarse de forma inmediata y definitiva.*

---

## 🔬 Flujo de Innovación y Prototipado Seguro

Cuando una idea supere la Regla de Oro del Descarte, su integración en el codebase de Nezus debe realizarse de forma secuencial y controlada:

```
┌────────────────────────────────────────────────────────┐
│              Fases de Integración de Experimentos      │
├────────────────────────────────────────────────────────┤
│  Fase 1: Prototipado Aislado (Feature Flags)           │
│  Fase 2: Auditoría UX & Rendimiento (Core Web Vitals)  │
│  Fase 3: Refactorización y Consolidación Arquitectónica│
│  Fase 4: Lanzamiento Controlado (Canary Deployments)   │
└────────────────────────────────────────────────────────┘
```

### 1. Fase 1: Prototipado Aislado
* **Implementación con Feature Flags**: Toda nueva característica experimental (ej: previsualización en Realidad Aumentada de aretes o búsqueda semántica) debe estar oculta tras banderas de características (feature flags).
* **Desacoplamiento de Código**: Los scripts o librerías pesadas necesarias para el experimento se cargan de forma dinámica (`dynamic imports`) y condicional, asegurando que los clientes tradicionales no descarguen código experimental.

### 2. Fase 2: Auditoría UX & Rendimiento
* **Medición de Core Web Vitals**: El experimento se despliega para un grupo selecto de usuarios (usuarios beta o personal interno). Se mide el impacto en el TTFB, el LCP y la estabilidad visual (CLS).
* **Ajuste de Luxury Motion**: Se valida que los efectos visuales del prototipo cumplan estrictamente con las reglas de `AGENTS.md` (sin rebotes, aceleración GPU, reveals por clip-path).

### 3. Fase 3: Consolidación Arquitectónica
* **Trazabilidad Documental**: Antes de retirar el feature flag y consolidar el código en producción, se deben actualizar los diagramas y las especificaciones técnicas en `.blueprint/` correspondientes a la característica.
* **RLS y Atomicidad**: Validar que los endpoints expuestos cuenten con Row Level Security activado y validaciones de transacciones de stock atómicas si interactúan con compras.

---

## 📈 Roadmap Tecnológico Controlado

* **Corto Plazo (Año 1-2)**: Estabilización transaccional del checkout, optimización móvil y visual builder básico (Experience Studio v2.0).
* **Mediano Plazo (Año 3-4)**: Integración de lookbooks interactivos de Video Commerce multicanal y asistentes de SEO/redacción con IA en el panel de control.
* **Largo Plazo (Año 5)**: Previsualizaciones estables en Realidad Aumentada (AR) y expansión a canales headless unificados con tiendas físicas.
