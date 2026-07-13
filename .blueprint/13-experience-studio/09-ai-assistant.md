# Asistente de IA (09-ai-assistant.md)

Este documento especifica el comportamiento del **AI Assistant**, diseñado como un copiloto de optimización y negocios proactivo para Nezus.

---

## 1. Filosofía de Asistencia: Cero Autonomía Directa

El asistente nunca realiza modificaciones en vivo sobre la base de datos de producción o diseño del sitio de forma independiente. Su rol es recopilar problemas latentes, sugerir mejoras estéticas o comerciales y proveer un botón unificado de aprobación.

---

## 2. La Optimización Inteligente de "Un Clic"

En el panel principal del asistente, un único botón centraliza el diagnóstico integral de la tienda:

```
Optimización Inteligente
[Analizar mi tienda]
```

Al pulsarlo, el asistente ejecuta una inspección general y clasifica los hallazgos en acciones lógicas directas:

```
Análisis completado
Encontramos 4 oportunidades de mejora para optimizar la tienda:

1. [Corregir] ── 12 joyas no tienen una descripción para buscadores.
2. [Corregir] ── 3 categorías de catálogo no tienen imagen de portada.
3. [Corregir] ── Hay 4 promociones activas sin fecha de finalización.
4. [Aplicar]  ── Sugerimos agrupar 5 joyas en una colección: "Regalos de Verano".
```

---

## 3. Comportamiento de los Accesos de Resolución ("Corregir")

* **Navegación Asistida**: Al pulsar **[Corregir]**, la interfaz del Experience Studio no se limita a mostrar un mensaje de error. Transiciona suavemente abriendo el editor y posicionando el cursor en el campo exacto (ej. abriendo la ficha de la joya específica con el cuadro de descripción pre-redactado por la IA listo para que la administradora lo apruebe o modifique en 5 segundos).
* **Generación Contextual**: Si faltan descripciones, el asistente infiere el estilo lingüístico refinado e impreso de Nezus, redactando borradores sugeridos basados en el nombre y categoría de la joya.
