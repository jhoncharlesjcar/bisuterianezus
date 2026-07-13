# Matriz de Priorización de Características (03-priority-matrix.md)

Este documento clasifica las características del sistema según su impacto comercial, complejidad técnica, valor de negocio, urgencia, nivel de riesgo y dependencias directas, garantizando que el equipo ejecute primero las tareas de mayor rentabilidad y menor riesgo inicial.

---

## 1. Escala de Evaluación

Para la puntuación de las características, se utiliza una escala numérica del 1 al 5:
* **Impacto Comercial**: 1 (Bajo) a 5 (Crítico para la conversión o branding).
* **Complejidad Técnica**: 1 (Muy Simple) a 5 (Compleja arquitectura desacoplada o transaccional).
* **Valor de Negocio**: 1 (Cosmético) a 5 (Core operacional o ingresos directos).
* **Urgencia**: 1 (Post-lanzamiento) a 5 (Inmediato por fallos o requerimientos legales/comerciales).
* **Riesgo Técnico**: 1 (Mínimo) a 5 (Riesgo de caídas, inconsistencia de datos o seguridad).

La **Prioridad Global** se calcula ponderando: 
$$\text{Prioridad} = \frac{(\text{Impacto} \times 0.3) + (\text{Valor} \times 0.3) + (\text{Urgencia} \times 0.2)}{\text{Complejidad} \times 0.2}$$
*Una puntuación superior indica mayor prioridad de ejecución.*

---

## 2. Matriz de Prioridades de Características

| ID | Característica / Feature | Impacto | Valor | Urgencia | Complejidad | Riesgo | Dependencias | Prioridad Global | Clasificación |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **F1** | RLS & Seguridad de APIs | 5 | 5 | 5 | 2 | 4 | Ninguna | **10.0** | **Crítica** (v2.1) |
| **F2** | Transacciones de Stock Atómicas | 5 | 5 | 5 | 3 | 5 | Ninguna | **6.67** | **Alta** (v2.1) |
| **F7** | Validación de Cupones Servidor | 4 | 4 | 4 | 2 | 3 | F1, F2 | **8.0** | **Alta** (v2.3) |
| **F15**| Checkout en un Paso + DB | 5 | 5 | 4 | 3 | 4 | F1, F2 | **6.33** | **Alta** (v3.0) |
| **F16**| Redirección Directa a WhatsApp | 5 | 5 | 4 | 1 | 2 | F15 | **19.0** | **Alta** (v3.0) |
| **F10**| Server-side Metadata API | 4 | 4 | 4 | 2 | 1 | Ninguna | **8.0** | **Alta** (v2.5) |
| **F11**| JSON-LD Schema Generator | 4 | 4 | 3 | 1 | 1 | F10 | **15.0** | **Alta** (v2.5) |
| **F3** | Zustand CMS Store | 4 | 4 | 3 | 3 | 2 | Ninguna | **5.0** | **Media** (v2.2) |
| **F4** | Iframe Safe Bridge (postMessage) | 4 | 4 | 3 | 4 | 3 | F3 | **3.75** | **Media** (v2.2) |
| **F5** | Visual Page Editor & Slots | 4 | 4 | 3 | 4 | 3 | F4 | **3.75** | **Media** (v2.2) |
| **F13**| UI/UX Premium Storefront | 4 | 4 | 3 | 3 | 2 | F1, F17 | **5.0** | **Media** (v3.0) |
| **F14**| Grilla de Catálogo + Filtros | 4 | 4 | 3 | 3 | 2 | F1, F13 | **5.0** | **Media** (v3.0) |
| **F8** | Cloudinary CDN URL Builder | 3 | 3 | 3 | 2 | 2 | Ninguna | **6.0** | **Media** (v2.4) |
| **F9** | Lazy Video Commerce Loops | 3 | 3 | 3 | 3 | 3 | F8 | **4.0** | **Media** (v2.4) |
| **F12**| Sitemap XML Dinámico (ISR) | 3 | 3 | 2 | 2 | 2 | F1, F10 | **5.5** | **Media** (v2.5) |
| **F17**| Motion Language GPU Reveals | 3 | 3 | 3 | 3 | 2 | Ninguna | **4.0** | **Media** (v3.0) |
| **F18**| Optimizaciones Web Vitals | 4 | 4 | 3 | 3 | 2 | Todos | **5.0** | **Media** (v3.0) |
| **F6** | Scheduler CMS (Agenda Publicación)| 3 | 3 | 2 | 4 | 3 | F5 | **2.75** | **Baja** (v2.2) |
| **F19**| Analytics & Funnel Tracking | 2 | 2 | 2 | 2 | 1 | F15 | **4.0** | **Baja** (v3.0) |

---

## 3. Justificación de Agrupamientos Estratégicos

1. **Seguridad y Estabilidad Operacional Primero (F1, F2)**: Se abordan de inmediato en la v2.1 porque representan el pilar fundamental que protege la liquidez y credibilidad de Nezus Bisutería (sin RLS ni transacciones atómicas, la tienda está expuesta a pérdidas).
2. **Autonomía CMS y Marketing (v2.2 y v2.3)**: La creación del Experience Studio y la plataforma de cupones seguros abren las puertas al posicionamiento de campañas sin dependencias técnicas de código.
3. **Optimización Estética y SEO (v2.4 y v2.5)**: Introducen el valor de pasarela multimedia (Video loops optimizados) y garantizan que los buscadores indexen de forma instantánea el catálogo autogestionado antes del lanzamiento comercial v3.0.
4. **Lanzamiento Luxury Commerce (v3.0)**: Consolida el storefront completo, el catálogo filtrado, el checkout integrado con WhatsApp y el lenguaje de movimiento refinado, operando sobre una plataforma segura, optimizada y monitoreable.
