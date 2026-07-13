# Filosofía de Componentes (16-component-philosophy.md)

Este documento establece las directrices conceptuales que deben respetarse al diseñar la biblioteca de componentes interactivos de **Nezus Bisutería**.

---

## Directrices de Diseño de Componentes

### 1. Componentes Discretos y Sin Contenedores Pesados
* **Diseño Sin Bordes**: Los componentes (tabs, desplegables, carruseles) deben preferir la alineación espacial y el espaciado amplio en lugar de encerrarse en rectángulos con bordes grises pesados o sombras artificiales toscas.
* **Foco en el Contenido**: El componente actúa como un soporte invisible; la mirada del cliente debe posarse en el texto e imágenes del atelier, no en la decoración del widget de interfaz.

### 2. Estados de Transición Orgánica
* Los cambios de estado (Hover, Active, Focus, Disabled) deben realizarse utilizando variaciones cromáticas de luz y opacidades de baja intensidad, desterrando rebotes elásticos o escalas violentas en los botones u objetos.
