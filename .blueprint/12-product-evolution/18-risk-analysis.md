# Análisis de Riesgos Futuros (18-risk-analysis.md)

Este documento identifica los riesgos potenciales asociados al crecimiento tecnológico y de negocio de **Nezus Bisutería**, detallando planes de mitigación preventivos.

---

## Matriz de Riesgos y Mitigación

### Risk 1: Dependencia Excesiva de CDNs de Medios
* **Impacto**: Alto | **Probabilidad**: Media.
* **Descripción**: La velocidad de carga depende de la entrega rápida de imágenes y videos pesados. Si el CDN de Cloudinary o Supabase sufre fallos, el sitio se detiene.
* **Mitigación**: Implementar almacenamiento redundante local y carga de recursos alternativos (fallbacks) optimizados en caché.

### Risk 2: Deuda Técnica en Personalizaciones del CMS
* **Impacto**: Medio | **Probabilidad**: Alta.
* **Descripción**: Nuevos bloques del Experience Studio mal estructurados pueden corromper la compatibilidad de páginas viejas.
* **Mitigación**: Establecer validaciones estrictas de esquemas JSON y pruebas unitarias de renderizado previas al despliegue.
