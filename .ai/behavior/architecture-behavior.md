# architecture-behavior.md: Comportamiento Arquitectónico

Este documento define las directrices de integridad de sistemas y base de datos.

---

## 🏛️ Directrices de Arquitectura
* **RSC por Defecto**: Mantener los componentes de frontend como React Server Components (RSC). La directiva `"use client"` se restringe a formularios de interacción o constructores visuales específicos.
* **Gobernanza Relacional**: Las validaciones complejas de stock y consistencia de inventario se delegan a base de datos mediante triggers relacionales en Supabase, blindados por funciones RPC transaccionales.
* **Restricción de Historial**: Al diseñar editores con deshacer/rehacer, se exige inyectar middlewares o descarte de estados para recortar la pila a un máximo de **20 registros**.
