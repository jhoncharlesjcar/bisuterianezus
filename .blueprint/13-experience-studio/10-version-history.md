# Historial de Versiones y Respaldos (10-version-history.md)

Este documento detalla la gestión de versiones, snapshots automáticos y la recuperación ante fallos en Nezus Experience Studio 3.0.

---

## 1. Ciclo de Snapshots Automatizado

El sistema protege activamente el trabajo de la administradora implementando dos tipos de guardados:

* **Auto-guardado Histórico (Snapshots)**: Cada modificación realizada en el constructor visual genera un snapshot temporal silencioso en el navegador (historial inmemoria limitado a los últimos 20 estados, como se detalló en el ADR 0003).
* **Versión de Respaldos (Version Snapshots)**: Al realizar acciones estructurales (publicar cambios, cambiar tokens de Brand Studio o reestructurar menús de navegación), el sistema genera un snapshot persistido en la base de datos que registra:
  * Identificador único de versión.
  * Captura JSON completa del estado del sitio.
  * Nombre del autor que realizó el cambio.
  * Fecha y hora exacta.
  * Comentario descriptivo del cambio.

---

## 2. Restauración Completa y Comparación Visual

* **Comparación en Dos Columnas**: La administradora puede seleccionar cualquier versión anterior y abrir un modo de previsualización comparativa (Antes vs Después) para ver qué bloques o contenidos cambian.
* **Restauración de Un Clic**: Si un cambio de diseño o contenido no es satisfactorio, la administradora puede seleccionar una versión anterior en el historial y pulsar "Restaurar Sitio". Esto revierte por completo las configuraciones visuales del sitio de forma instantánea y segura.
