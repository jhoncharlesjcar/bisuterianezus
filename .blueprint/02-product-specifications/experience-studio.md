# Experience Studio (Constructor Visual)

## Objetivo
Proveer un entorno visual de diseño interactivo de páginas que permita a la administradora cambiar el orden, visibilidad, colores y contenidos promocionales de la tienda en tiempo real, garantizando autonomía total e inmunidad ante fallos que puedan romper la interfaz pública.

---

## Problema que resuelve
Elimina por completo la necesidad de que la administradora de Nezus contrate soporte técnico o edite código de plantillas HTML para realizar ajustes sencillos de maquetación, actualizar banners de temporada o cambiar los colores corporativos del sitio web.

---

## Usuarios
* **Administradora**: Diseña y publica cambios visuales, edita contenidos promocionales y agenda fechas de lanzamiento.
* **Sistema (Storefront)**: Interpreta de forma transparente la configuración del CMS y renderiza la secuencia de componentes correspondiente de forma optimizada.

---

## Casos de uso
* **Reordenar Secciones de la Home**: Desplazar visualmente las capas de contenido (ej. arrastrar testimonios arriba del catálogo).
* **Ocultar/Mostrar Secciones**: Apagar o encender componentes de forma directa.
* **Ajustar Márgenes de Sección**: Modificar los espaciados superiores e inferiores (paddings) mediante deslizadores interactivos.
* **Seleccionar Preset de Tema**: Aplicar combinaciones tipográficas y de paleta de colores preconfiguradas.
* **Editar Diapositivas de Hero**: Cargar videos/imágenes, personalizar textos superpuestos y definir destinos de enlaces.
* **Configurar SEO Global**: Personalizar títulos de página, descripciones comerciales e imágenes de Open Graph para posicionamiento orgánico.
* **Programar Publicaciones**: Definir una fecha y hora futura para que un borrador de diseño se publique en vivo automáticamente.

---

## Flujo funcional ideal
1. La Administradora ingresa al panel de control `/admin/studio` e inicia el constructor.
2. La interfaz se divide en dos secciones: un panel lateral izquierdo de controles jerárquicos y un lienzo central con la previsualización interactiva de la tienda en tiempo real.
3. El lienzo central permite alternar vistas entre simuladores de escritorio, tableta y teléfono móvil.
4. La Administradora activa el control "Editar Sección Hero":
   * Carga un nuevo video de campaña MP4.
   * Modifica el contraste del fondo aplicando un control de brillo del overlay oscuro.
   * Escribe el título promocional principal.
5. Los cambios se reflejan de inmediato en el lienzo de previsualización con transiciones suaves sin recargar la página.
6. La Administradora clica en "Deshacer" si comete un error, volviendo al estado inmediato anterior.
7. La Administradora decide programar el lanzamiento para el inicio de temporada: selecciona fecha y hora en el panel superior y clica en "Programar Publicación".
8. Al llegar el momento exacto configurado, el sistema despliega el diseño en vivo en el storefront sin requerir intervenciones manuales.

---

## Funcionalidades
* **Lienzo de Previsualización Responsive**: Simulador con escalado porcentual (zoom interactivo) para escritorio, tableta y móvil.
* **Historial de Cambios (Undo/Redo Stack)**: Pila de acciones que permite retroceder o avanzar hasta 50 cambios realizados en la sesión de edición activa.
* **Gestor de Secciones por Slots**: Lista interactiva de capas de contenido que permite apagar, encender o reordenar componentes de forma directa.
* **Editor de Parámetros de Sección**: Campos interactivos para modificar alturas, paddings y fuentes tipográficas por componente.
* **Programador de Publicaciones Diferidas**: Programador por fecha y hora que guarda el borrador y automatiza su lanzamiento en vivo.
* **Panel de SEO y Metadatos**: Campos estructurados para configurar los tags de búsqueda e indexación.

---

## Reglas del negocio
* **Unicidad de Publicaciones Programadas**: Solo se permite tener una única publicación programada activa a la vez. Al programar un nuevo diseño, este sobrescribe o cancela cualquier programación diferida anterior.
* **Resguardo de Diseño Mínimo**: La página de inicio debe contener de forma obligatoria al menos una sección activa de cabecera (`Header`) y una sección de pie de página (`Footer`). El sistema debe bloquear la eliminación o desactivación simultánea de todos los componentes.
* **Sanitización Obligatoria**: Todos los textos de títulos, descripciones y enlaces introducidos en el CMS deben ser sanitizados automáticamente antes de guardarse para prevenir inyecciones de código malicioso.

---

## Restricciones
* El modo interactivo de la previsualización debe deshabilitar los enlaces de navegación interna dentro del iframe para evitar que la administradora navegue a otras páginas por error mientras intenta editar un componente.
* No se permite la carga directa de archivos de tipografías no aprobadas por el manual de marca corporativo de Nezus.

---

## Permisos
* **Lectura de Borrador / Previsualización**: Restringido a usuarios con el rol verificado de Administrador.
* **Modificación y Publicación**: Restringido exclusivamente al rol Administrador. Las cuentas de tipo Cliente o visitantes públicos tienen prohibido el acceso.

---

## Estados posibles del CMS
* **Borrador Limpio (Saved)**: La configuración actual coincide con el borrador guardado en base de datos.
* **Borrador con Cambios (Dirty)**: Existen cambios visuales no guardados en el borrador activo.
* **Publicación Programada (Scheduled)**: Existe una versión de diseño agendada para publicarse de forma automática en una fecha futura.
* **Publicado (Live)**: El borrador ha sido desplegado de forma definitiva y se muestra activamente a los clientes en el storefront.

---

## Validaciones de Campo
* **URLs de Enlace**: Los campos de enlaces CTA de botones deben ser validados como URLs relativas locales válidas (ej. `/tienda`) o URLs absolutas seguras HTTPS (ej. `https://instagram.com/nezus`).
* **Formatos de Imagen y Video**: Solo se permiten enlaces a formatos optimizados y seguros (`.mp4`, `.webm`, `.jpg`, `.png`, `.webp`, `.svg`).

---

## Criterios de aceptación
* Alterar el orden de dos secciones en el panel izquierdo debe actualizar la visualización del lienzo de previsualización en menos de **32ms** de forma fluida.
* Clicar en "Publicar" debe actualizar el storefront en vivo en menos de **3 segundos**, forzando la purga automática de la caché de distribución estática.
* Programar una publicación para las `12:00:00` de un día determinado debe desplegar los cambios en el storefront público exactamente a esa hora con un margen de tolerancia inferior a **1 segundo**.

---

## Experiencia esperada
El Experience Studio debe sentirse rápido, lujoso y extremadamente fluido. El lienzo debe responder al escalado de pantalla sin saltos visuales ni descuadres. Las operaciones de guardado y publicación deben acompañarse de indicadores visuales sutiles en color dorado y desvanecimientos progresivos en los botones, evitando ventanas emergentes invasivas o diálogos toscos.

---

## Indicadores de éxito
* Tiempo medio para reordenar la estructura visual de la página principal: **Menos de 30 segundos**.
* Cantidad de errores de visualización en producción por configuraciones erróneas del CMS: **0**.
* Tiempo medio requerido para programar una campaña estacional completa de diseño: **Menos de 2 minutos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Catálogo de Productos y Colecciones (para poblar los carruseles destacados visualizados en la previsualización), Autenticación de Cuentas (para validar los permisos de acceso al Studio).

---

## Riesgos
* Colisión de cambios: Si dos administradores editan el diseño de forma simultánea, pueden sobrescribir cambios. Se requiere un mecanismo de aviso de co-edición activa o bloqueo de sesión del editor.

---

## Futuras evoluciones
* Integrar un constructor de páginas dinámicas visual completo que permita crear nuevas páginas de aterrizaje (landings) en minutos seleccionando componentes del Taller de Diseño.
* Añadir un selector visual directo tipo drag-and-drop sobre el lienzo que permita arrastrar físicamente las secciones en pantalla con el cursor.
