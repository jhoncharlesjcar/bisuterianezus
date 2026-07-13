# Validación de Accesibilidad (06-accessibility-validation.md)

La inclusión digital es un requisito ineludible en Nezus. Este documento detalla las pautas para validar el cumplimiento del estándar **WCAG 2.1 AA**.

---

## Directrices de Verificación de Accesibilidad

### 1. Contrastes y Tamaños Mínimos
* Auditar con analizadores de contraste que todos los textos principales y secundarios mantengan un ratio de contraste de al menos **4.5:1** contra el fondo beige de la tienda.
* Verificar que el tamaño de fuente más pequeño para descripciones técnicas y metadatos no sea inferior a **12px**.

### 2. Soporte a Reduced Motion y Lectores
* Verificar que al activar la opción de reducción de movimiento en el sistema operativo del usuario (`prefers-reduced-motion: reduce`), las transiciones de página, staggers y animaciones de clip-path se detengan o reemplacen al instante por fundidos estáticos sencillos.
* Comprobar que cada imagen de joya tenga un atributo descriptivo alternativo (`alt`) útil.
