# Glosario Oficial de Términos (glossary.md)

Este documento define la terminología estándar empleada por los equipos de producto, diseño y desarrollo de **Nezus Bisutería** para mantener la coherencia conceptual del sistema.

---

## Términos del Negocio y del Producto

* **Experience Studio**: El constructor visual de páginas y CMS a medida integrado en el panel administrativo que permite modificar diseños, colores y banners de campaña en vivo sin código.
* **Luxury Motion**: Filosofía y sistema de movimiento dinámico de Nezus inspirado en firmas de lujo. Prohíbe rebotes o escalas notorias, favoreciendo fundidos de luz sutiles y revelado de fotografías con máscaras de recorte (`clip-path`).
* **Campañas de Temporada**: Ediciones temporales de diseño y precios aplicadas a la tienda (ej. Día de la Madre, Navidad) con banners dedicados y cupones de descuento vigentes.
* **Transacciones Atómicas**: Operaciones relacionales blindadas donde la orden de compra y sus artículos se registran en una sola transacción, garantizando que el stock disminuya o aborte toda la operación si no hay existencias.
* **Borrador (Draft)**: Estado de configuración visual del Experience Studio guardado de manera privada en base de datos antes de publicarse en vivo.
* **Publicar en Vivo (Publish)**: Acción de transferir y aplicar las configuraciones del Borrador de diseño al storefront público para todos los clientes de forma inmediata.
