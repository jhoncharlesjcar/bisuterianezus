# 07-decision-framework.md: Marco de Toma de Decisiones Nezus (Decision Framework)

Este documento establece las reglas de gobierno técnico y de producto para guiar la resolución de conflictos cuando dos soluciones o requerimientos colisionen.

---

## ⚖️ Matriz de Prioridad Absoluta

Cuando se presenten dilemas de desarrollo o diseño, la toma de decisiones debe alinearse con la siguiente jerarquía de prioridades:

```
┌────────────────────────────────────────────────────────┐
│               Jerarquía de Prioridades Nezus           │
├────────────────────────────────────────────────────────┤
│  1. Estética Editorial & Prestigio de Marca            │
│  2. Seguridad y Atomicidad Transaccional               │
│  3. Rendimiento (Velocidad de Carga & 60 FPS)          │
│  4. Conversión y Usabilidad (One-Step Checkout)        │
│  5. Funcionalidades Comerciales                        │
└────────────────────────────────────────────────────────┘
```

---

## 🛠️ Escenarios Comunes de Conflicto y Resolución

### 1. Cuando una funcionalidad comercial rompe la estética de la marca
* **Dilema**: El equipo comercial solicita añadir distintivos de "OFERTA" en rojo brillante y popups de cuenta regresiva en el catálogo para impulsar ventas flash.
* **Resolución**: **Rechazar la propuesta original**. La estética editorial de Nezus es innegociable.
* **Solución Aceptable**: Rediseñar la funcionalidad para que se alinee con las pautas de lujo: reemplazar las insignias rojas por llamadas de texto elegantes en tipografía Sans-Serif y color Oro Nezus, y exponer la escasez de manera literaria (ej. *"Pieza exclusiva de atelier"*).

### 2. Cuando una animación interactiva reduce el rendimiento
* **Dilema**: Se propone un efecto de scroll parallax complejo y de distorsión WebGL sobre las imágenes de catálogo, pero provoca caídas de frames (frames drops) en dispositivos móviles de gama media.
* **Resolución**: **Priorizar el Rendimiento**. En el ámbito digital, la lentitud y el retraso (lag) destruyen el lujo.
* **Solución Aceptable**: Reemplazar la animación WebGL por reveals de máscara de recorte `clip-path` y fundidos lineales suaves implementados directamente sobre propiedades transformadas por hardware GPU (`transform` y `opacity`), garantizando los 60 FPS.

### 3. Cuando una mejora de UX / Interacción reduce el SEO
* **Dilema**: El filtrado dinámico de productos en el catálogo se ejecuta 100% en el lado del cliente (Client-Side) para lograr transiciones instantáneas de carga, pero impide que los motores de búsqueda indexen páginas de filtro específicas (duplicidad o falta de canonicals).
* **Resolución**: **Mantener la Integridad del SEO y la UX**.
* **Solución Aceptable**: Implementar un enfoque híbrido: renderizar la primera carga de filtros en el servidor (RSC/SSR) e inyectar scripts estructurados JSON-LD con canonicals auto-referenciales, mientras que las transiciones de refinamiento subsiguientes se gestionan de forma dinámica en el cliente.

### 4. Cuando una innovación tecnológica contradice la filosofía
* **Dilema**: Se propone automatizar la atención al cliente mediante un chatbot flotante con IA que aparece en la esquina inferior de todas las páginas de forma persistente y emite notificaciones sonoras.
* **Resolución**: **Rechazar el Chatbot Flotante**. La navegación de Nezus debe invitar a la contemplación y la calma.
* **Solución Aceptable**: Integrar el asistente inteligente de forma integrada en páginas específicas de soporte, y mantener el enlace a WhatsApp en la ficha de producto de forma discreta y estática, sin popups ni interrupciones invasivas.
