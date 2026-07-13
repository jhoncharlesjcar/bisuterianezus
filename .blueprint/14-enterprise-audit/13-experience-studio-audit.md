# Auditoría de Usabilidad del Experience Studio (13-experience-studio-audit.md)

Este documento detalla la usabilidad de la consola administrativa de cara a un usuario no técnico.

---

## Hallazgos del Experience Studio

### 1. Panel de Previsualización Responsive Incompleto
* **Problema: Falta de Controles Rápidos de Dispositivo**:
  * *Ubicación*: [StudioPanel](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-panel.tsx)
  * *Descripción*: La previsualización de cambios en el editor visual carece de botones rápidos para cambiar de forma interactiva el lienzo de edición a tamaños de dispositivo móvil o tableta directamente en la barra de herramientas.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Añadir un selector de dispositivo unificado (Móvil, Tableta, Escritorio) en la cabecera del editor visual que redimensione dinámicamente el lienzo de vista previa.

### 2. Guardado Manual Confuso
* **Problema: Ausencia de Indicador de Guardado**:
  * *Ubicación*: [StudioStore](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/store/studio-store.ts)
  * *Descripción*: El editor almacena los cambios en memoria, pero el usuario no sabe con certeza si su trabajo está a salvo de cierres incidentales debido a la falta de un indicador visual de "Cambios guardados en borrador".
  * *Impacto*: Alto.
  * *Severidad*: Crítico.
  * *Solución*: Inyectar un indicador de estado dinámico que muestre "Guardando..." y "Cambios guardados en borrador" de forma automática en el encabezado.
