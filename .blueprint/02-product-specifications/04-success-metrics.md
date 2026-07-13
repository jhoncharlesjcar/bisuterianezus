# Métricas de Éxito del Producto (KPIs)

Este documento define las métricas de rendimiento, negocio y usabilidad que se utilizarán para evaluar la efectividad y calidad del producto Nezus.

---

## 1. Usabilidad y Eficiencia Administrativa (CMS KPIs)

* **Tiempo de Creación y Lanzamiento de Campaña**:
  * **Métrica**: Minutos transcurridos desde que la administradora decide lanzar un descuento hasta que el cupón está activo y expuesto en el storefront.
  * **Objetivo**: **Menos de 3 minutos** de forma enteramente visual.
* **Tiempo de Reordenamiento de Secciones**:
  * **Métrica**: Segundos requeridos para alterar el orden de los slots de componentes en la página principal y publicarlos en vivo.
  * **Objetivo**: **Menos de 60 segundos** sin requerir recargar la página.
* **Tasa de Carga Exitosa de Activos Multimedia**:
  * **Métrica**: Porcentaje de imágenes y videos cargados por la administradora que se optimizan de forma automática en la CDN sin causar errores de formato o fallas de peso de archivo en producción.
  * **Objetivo**: **100% de éxito**.

---

## 2. Conversión Comercial y Negocio (E-commerce KPIs)

* **Tasa de Abandono del Checkout**:
  * **Métrica**: Porcentaje de clientes que inician el flujo de formulario de compra en `/checkout` pero no concretan el clic final de confirmación del pedido.
  * **Objetivo**: **Inferior al 30%** (facilitado por el checkout consolidado de un solo paso).
* **Tasa de Completado de Redirección a WhatsApp**:
  * **Métrica**: Porcentaje de compradores que, tras finalizar el pedido en `/pedido-confirmado`, pulsa el botón verde para enviar el recibo de compra y comprobante al WhatsApp de la tienda.
  * **Objetivo**: **Superior al 90%** (apoyado en la prominencia y simplicidad del botón de pago).
* **Porcentaje de Compras Recurrentes Autocompletadas**:
  * **Métrica**: Compras completadas por clientes autenticados utilizando los datos de contacto y dirección pre-rellenados de forma automática por el sistema.
  * **Objetivo**: **Superior al 40%** de las compras de usuarios registrados.

---

## 3. Rendimiento Técnico y Visibilidad (Performance & SEO KPIs)

* **Time to First Byte (TTFB)**:
  * **Métrica**: Milisegundos requeridos por el servidor para despachar la primera respuesta HTML al cliente.
  * **Objetivo**: **Inferior a 200ms** en peticiones locales cacheadas.
* **Cumulative Layout Shift (CLS)**:
  * **Métrica**: Puntuación de desplazamiento visual de la interfaz durante la carga de tipografías y variables de tema.
  * **Objetivo**: **0.0** (cero desplazamiento de bloques gracias a inyección de variables síncrona en cabecera).
* **Puntuación de Rendimiento en Dispositivos Móviles (Lighthouse / PageSpeed)**:
  * **Métrica**: Calificación de velocidad auditada por Google PageSpeed en redes móviles 3G/4G simuladas.
  * **Objetivo**: **Superior a 90/100** (facilitada por carga diferida de scripts e imágenes optimizadas en Cloudinary).
* **Puntuación de Auditoría SEO**:
  * **Métrica**: Calificación de optimización para motores de búsqueda auditada por herramientas PageSpeed.
  * **Objetivo**: **100/100** (garantizado por el marcado JSON-LD correcto, sitemaps dinámicos y robots.txt estructurados).

---

## 4. Experiencia y Retención del Usuario (UX KPIs)

* **Errores Tipográficos en Direcciones de Envío**:
  * **Métrica**: Frecuencia mensual de incidencias en entregas causadas por errores de ortografía de los usuarios en el campo de dirección en checkout.
  * **Objetivo**: Reducción del **80%** tras la implementación de selectores dropdown geográficos estructurados.
* **Tasa de Valoración de Productos de Clientes**:
  * **Métrica**: Porcentaje de compradores que completan una valoración o comentario en la ficha de la joya adquirida.
  * **Objetivo**: **Superior al 15%** (potenciado por la redirección fluida pos-autenticación al formulario de reseñas).
* **Interacciones de Error en Formularios de Checkout**:
  * **Métrica**: Número de correcciones de campos requeridas por el cliente debido a validaciones confusas o fallas de validación de campos.
  * **Objetivo**: **Menos de 1 corrección por usuario** de promedio en checkout.
