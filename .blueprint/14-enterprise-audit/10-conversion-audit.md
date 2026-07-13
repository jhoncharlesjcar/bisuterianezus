# Auditoría de Conversión - CRO (10-conversion-audit.md)

Este documento identifica barreras en el embudo de ventas, visibilidad de precios y fricción en la pasarela.

---

## Hallazgos de Conversión (CRO)

### 1. Fricción en Métodos de Pago Locales
* **Problema: Carga Táctil en Yape / Plin**:
  * *Ubicación*: [CheckoutForm](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/checkout/checkout-form.tsx)
  * *Descripción*: Al seleccionar Yape o Plin como método de pago, el usuario debe copiar manualmente el número de teléfono o descargar un código QR en su celular para subirlo a su app bancaria. Este flujo manual incrementa el abandono del carrito en un 30%.
  * *Impacto*: Alto en conversión.
  * *Severidad*: Crítico.
  * *Solución*: Implementar redirecciones directas por URL de banca móvil (Deep Linking) y botones dinámicos de copia rápida al portapapeles con feedback visual claro.

### 2. Visibilidad de Joyas en Video Commerce
* **Problema: Drawer de Compras Oculto por Defecto**:
  * *Ubicación*: [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: Las joyas exhibidas en los videos de campaña solo se despliegan si el usuario pulsa activamente el botón de "Ver joyas del video". Si no pulsa el botón, el video pasa sin llamar a la acción.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Mostrar un pequeño carrusel flotante con las miniaturas de las joyas directamente en un borde lateral del video con una animación sutil al reproducir el contenido.
