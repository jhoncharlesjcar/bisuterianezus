# Manifiesto de Calidad (00-quality-manifest.md)

Este documento establece los pilares fundamentales del aseguramiento de calidad en **Nezus Bisutería**, asumiendo una política de cero tolerancia a fallas de seguridad, sobreventa o regresiones visuales.

---

## 1. Misión de Quality Assurance (QA)

Nuestra misión es certificar que cada pieza de código inyectada materialice fielmente la visión de lujo, artesanía y solidez técnica de Nezus. La calidad de la experiencia digital tiene prioridad absoluta sobre la rapidez de entrega.

---

## 2. Pautas del Control de Calidad

* **Cero Tolerancia a Vulnerabilidades**: No se tolerará código que exponga claves de backend en el cliente, RPCs de base de datos sin control de rol o entradas que no estén sanitizadas contra inyecciones XSS.
* **Integridad de Datos**: Toda transacción de inventario debe estar blindada a nivel relacional, evitando compras de joyas sin existencias reales.
* **Fidelidad Estética**: El movimiento y el diseño visual deben apegarse estrictamente al lenguaje editorial de Nezus, desterrando rebotes o layouts desordenados.
