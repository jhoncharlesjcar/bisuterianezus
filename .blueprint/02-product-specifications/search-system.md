# Search System (Buscador General)

## Objetivo
Proporcionar un canal de búsqueda inmediata que permita al cliente localizar joyas específicas escribiendo términos libres en cualquier pantalla del sitio, presentando previsualizaciones interactivas de resultados de forma limpia e instantánea.

---

## Problema que resuelve
Evita la frustración provocada por la pérdida de tiempo al intentar encontrar piezas específicas en catálogos extensos, eliminando la navegación repetitiva y acelerando la conversión al ofrecer un acceso directo a la ficha del producto desde cualquier sección.

---

## Usuarios
* **Cliente / Visitante**: Activa la lupa de la cabecera, escribe términos de búsqueda, explora resultados preliminares y navega a la ficha.
* **Sistema (Search System)**: Compara los términos introducidos contra el catálogo de joyas y devuelve coincidencias de forma instantánea.

---

## Casos de uso
* **Activar Panel Superpuesto**: Clicar el icono de lupa en la barra superior para oscurecer el fondo e iniciar el buscador.
* **Buscar por Palabras Clave**: Escribir términos libres (ej. "aretes de plata") y visualizar miniaturas coincidentes de forma interactiva.
* **Navegar Directo a Producto**: Pulsar en un producto de la lista de resultados para ir a su ficha detallada, cerrando el buscador de forma automática.
* **Cerrar Panel**: Desactivar el panel superpuesto pulsando el botón de aspa ("X") o haciendo clic en el fondo oscurecido.

---

## Flujo funcional ideal
1. El Cliente clica el icono de lupa en el `Header`.
2. La pantalla se oscurece con un efecto de desenfoque de cristal translúcido de lujo. Se despliega un casillero de búsqueda centrado con foco inmediato.
3. El Cliente escribe `"aretes"`:
   * A partir de la tercera letra introducida, el sistema ejecuta de forma silenciosa la consulta de coincidencias.
   * Se muestra una animación de carga sutil dorada en el borde del input.
4. En menos de 200ms, se despliega una cuadrícula vertical de resultados debajo del input conteniendo:
   * Miniaturas nítidas de las joyas.
   * Nombre completo y precio en Soles (PEN).
   * Indicador visual si el producto está en oferta.
5. El Cliente hace clic en "Aretes Octágono" y la página del producto se carga de inmediato, cerrando la visualización del panel de búsqueda.
6. Si el Cliente escribe un término sin coincidencia (ej. `"reloj"`), se muestra un mensaje informativo recomendando términos populares alternativos (aretes, collares).

---

## Funcionalidades
* **Panel Superpuesto Translúcido (Backdrop-Blur)**: Superposición visual a pantalla completa que aísla al usuario del ruido del sitio.
* **Coincidencia Dinámica Multitermino**: Búsqueda que evalúa nombres, descripciones y códigos SKU de joyas de forma integrada.
* **Foco Automático de Entrada (AutoFocus)**: Activación automática del cursor en el casillero de búsqueda al abrirse el panel.
* **Visualizador de Resultados en Caliente**: Lista vertical de coincidencias rápidas con enlaces directos e imágenes optimizadas.
* **Recomendador de Términos Alternativos**: Sistema que expone palabras clave recomendadas si la búsqueda es infructuosa.

---

## Reglas del negocio
* **Límite de Resultados**: El panel superpuesto de búsqueda debe mostrar un máximo de 6 coincidencias rápidas de productos para evitar la sobrecarga visual de la pantalla. Si existen más coincidencias, se debe incluir un enlace final que invite a "Ver los X resultados en la tienda".
* **Exclusión de Productos Agotados en Búsquedas Rápidas**: Los productos agotados (`stock = 0`) no deben aparecer en las coincidencias rápidas de búsqueda para evitar canalizar tráfico de clientes hacia fichas sin posibilidad de compra directa.

---

## Restricciones
* El buscador no debe realizar consultas simultáneas innecesarias durante el tipeo rápido del usuario (debe esperar a que el usuario detenga el tipeo por 300ms antes de despachar la consulta).
* Está estrictamente prohibido mantener el scroll de fondo de la página activo cuando el panel de búsqueda a pantalla completa está visible.

---

## Permisos
* El buscador general está disponible de forma libre para todos los visitantes públicos del sitio.

---

## Estados posibles del Buscador
* **Inactivo**: Oculto. El storefront se visualiza con normalidad.
* **Activo (Esperando Entrada)**: Pantalla superpuesta abierta con el input vacío y recomendaciones iniciales.
* **Buscando**: Icono animado de carga activo.
* **Resultados Encontrados**: Expone el listado de joyas coincidentes.
* **Sin Resultados**: Muestra mensaje de "No encontramos coincidencias" y sugiere términos populares.

---

## Validaciones
* El input de búsqueda debe sanitizar y escapar caracteres especiales (ej. `<`, `>`, `/`) introducidos por el usuario antes de procesar la consulta para evitar vulnerabilidades de inyección de código.

---

## Criterios de aceptación
* El panel superpuesto de búsqueda debe abrirse en pantalla en menos de **200ms** tras pulsar el icono de lupa.
* Escribir términos de búsqueda debe actualizar la lista de coincidencias rápidas en menos de **300ms** tras detener el tipeo (debounced).
* Pulsar la tecla `Escape` del teclado en cualquier momento debe cerrar el panel de búsqueda de inmediato.

---

## Experiencia esperada
La apertura del buscador debe ser agradable y misteriosa, difuminando el fondo con un desenfoque dorado translúcido sofisticado. El foco del cursor debe ser inmediato, y el tipeo debe arrojar resultados de forma interactiva casi en tiempo real, sugiriendo una plataforma inteligente y premium.

---

## Indicadores de éxito
* Porcentaje de visitas que utilizan el buscador para navegar: **Superior al 20%**.
* CTR (Click-Through Rate) en los resultados de búsqueda rápida: **Superior al 15%**.
* Tiempo medio del cliente desde que abre el buscador hasta que navega a la ficha de joya: **Menos de 8 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Catálogo de Productos y Categorías (para contrastar existencias, nombres e imágenes de joyas coincidentes).

---

## Riesgos
* Lentitud o demoras de respuesta si la base de datos de productos crece y el buscador realiza comparaciones de texto complejas sin un motor de indexación o búsqueda inteligente de coincidencia rápida.

---

## Futuras evoluciones
* Integrar búsqueda con tolerancia a errores ortográficos (typo-tolerance) y sugerencias inteligentes de autocompletado del término de búsqueda a medida que el usuario escribe.
* Incorporar búsqueda semántica por Inteligencia Artificial que comprenda sinónimos o intenciones de búsqueda de estilo de moda.
