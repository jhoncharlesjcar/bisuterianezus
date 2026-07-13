# Constructor de Páginas (04-page-builder.md)

Este documento define la especificación funcional del **Page Builder** dentro de Nezus Experience Studio 3.0.

---

## 1. Reglas de Comportamiento del Editor

El constructor opera bajo un lienzo (canvas) que previsualiza la tienda en tiempo real. La administradora puede realizar las siguientes acciones de forma interactiva:

* **Adición de Bloques**: Arrastrar bloques pre-diseñados (carruseles de joyas, banners editoriales, cuadrículas de categorías, galerías de Video Commerce) hacia el canvas.
* **Control de Espaciados (Paddings y Margins)**: Ajustar los márgenes verticales de secciones de forma visual mediante deslizadores fluidos, sin ver valores en píxeles. El sistema restringe el deslizador dentro de un rango estéticamente elegante (rango de 24px a 120px) para evitar romper el diseño.
* **Reordenamiento Dinámico (Drag and Drop)**: Reorganizar el orden vertical de las secciones en el canvas con arrastrar y soltar.
* **Modos de Previsualización**: Cambiar instantáneamente el visor del canvas entre Desktop, Tablet y Mobile para inspeccionar la responsividad automática del diseño.

---

## 2. Herencia de Estilos y Plantillas

* **Heredar Identidad de Nezus**: Cada página nueva (ya sea de Black Friday, colecciones primaverales o landings específicas) hereda de forma obligatoria las tipografías, botones, estilos de bordes y colores definidos en el unificado **Brand Studio**.
* **Protección Responsiva**: El constructor calcula la disposición móvil de forma automática (por ejemplo, convirtiendo una cuadrícula de 4 columnas en desktop a un deslizador swipeable de 1 columna en teléfonos celulares) sin requerir que la administradora ajuste propiedades por dispositivo.
