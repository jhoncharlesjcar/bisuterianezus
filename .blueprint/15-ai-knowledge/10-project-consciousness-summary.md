# 10-project-consciousness-summary.md: Resumen Consolidado de la Conciencia del Proyecto

Este documento consolida la inducción ejecutiva de **Nezus Bisutería**, resumiendo el ADN del proyecto, las decisiones clave de arquitectura, los principios innegociables y los hallazgos críticos de la auditoría documental.

---

## 🎯 Visión y Esencia de Nezus

Nezus es un **Atelier Digital de Bisutería Fina**. Su canal digital busca evocar la delicadeza física de las joyas y brindar una experiencia de **Lujo Pausado** inspirada en revistas impresas de modas de alta gama (como Cartier o Swarovski). 

Para gobernar este ecosistema, coexisten dos interfaces:
1. **Storefront de cara al Cliente**: Un canal móvil-first, optimizado, rápido, libre de popups e impulsado por videos de campaña (Video Commerce).
2. **Experience Studio**: El CMS visual que otorga total autonomía visual a administradoras no técnicas, custodiando las reglas estéticas de la marca para que la web nunca pierda su aura editorial.

---

## 💎 Los Cinco Principios Innegociables

```
┌────────────────────────────────────────────────────────┐
│               Principios del Ecosistema                │
├────────────────────────────────────────────────────────┤
│  1. Lujo Pausado (Animaciones GPU sin rebotes)         │
│  2. La Regla de Oro de los 30 Segundos                 │
│  3. Invisibilidad Tecnológica para el Administrador    │
│  4. Consistencia Estética Custodiada por Software      │
│  5. Transacciones de Stock Atómicas (SELECT FOR UPDATE)│
└────────────────────────────────────────────────────────┘
```

---

## 🏛️ Decisiones de Arquitectura Nucleares (ADRs)

* **ADR 0001: Exclusividad del CMS Visual**: Se construye Experience Studio a medida acoplado a la grilla y tokens HSL, bloqueando la deformación del layout por usuarios no técnicos.
* **ADR 0002: Bloqueo de Stock FOR UPDATE**: Garantía ACID que bloquea la fila del producto en base de datos para impedir sobreventas de piezas de stock unitario.
* **ADR 0003: Límite de Zustand de 20 Estados**: Límite en la pila de deshacer/rehacer del CMS para preservar el consumo de RAM del navegador y asegurar 60 FPS.
* **ADR 0004: Abstracción de Origen de Video**: Generalización de la columna `source` para soportar Reels, Shorts y videos propios sin acoplar la base de datos a TikTok.

---

## 🚨 Hallazgos Críticos para Resolver de Inmediato

1. **Vulnerabilidad RLS (Crítico)**: La tabla `studio_scheduled_publishes` permite accesos de lectura y modificación a cualquier usuario autenticado (`TO authenticated USING (true)`). Debe restringirse de inmediato a roles administrativos.
2. **Desalineación de Nombres de Carpeta**: La documentación técnica e playbooks de IA apuntan a la carpeta `.specs/` y subcarpetas que han sido renombradas en el repositorio real (la carpeta real es **`.blueprint/`**).
3. **Falta de Definición SQL**: La tabla `studio_pages` es consumida por server actions pero no cuenta con su script de creación en la base de datos.
4. **Coexistencia de GSAP y Framer Motion**: Incrementa innecesariamente el bundle JavaScript de Next.js, atentando contra las directrices de rendimiento web.
