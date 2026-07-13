# Crear Sección

## Objetivo
Permitir a la administradora agregar un nuevo bloque de contenido (sección) a la página activa a partir de una biblioteca de componentes preconfigurados de Nezus, enriqueciendo la narrativa de la landing.

---

## Problema que resuelve
Evita que la administradora deba programar layouts personalizados para añadir grillas, sliders o bloques editoriales a una página, ofreciendo una biblioteca estructurada de componentes listos para usar en un clic.

---

## Valor para el negocio
Acelera el diseño visual de páginas. Permite estructurar e incorporar componentes específicos según las necesidades comerciales (ej. incorporar un bloque de testimonios para generar confianza en una landing de oferta, o insertar un lookbook de campaña de alta costura).

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La Administradora debe tener abierta una página activa en el editor del Experience Studio.

---

## Flujo principal
1. En el sidebar izquierdo de secciones, la Administradora clica en "Añadir Sección".
2. Se despliega una biblioteca lateral mostrando los componentes disponibles con miniaturas ilustradas explicativas:
   * **Hero Slider**: Carrusel multimedia principal.
   * **Category Grid**: Cuadrícula de enlaces a categorías.
   * **Featured Products**: Vitrina de productos con compra rápida.
   * **About / Lookbook**: Banners promocionales de alta resolución.
   * **Testimonials**: Carrusel de opiniones de clientes.
   * **Contact Form**: Bloque de formulario de newsletter.
3. La Administradora clica en el componente deseado (ej. "Featured Products").
4. El sistema crea una instancia del bloque en la lista de secciones de la página, aplicando valores de configuración por defecto y colocándolo en la posición inferior de la secuencia.
5. El lienzo de previsualización se actualiza de inmediato mostrándole a la Administradora la nueva grilla vacía agregada de forma fluida.
6. El borrador activo se marca con cambios pendientes de guardar ("Dirty").

---

## Flujos alternativos
* **Cancelar Selección**: Si la Administradora pulsa en "Cerrar" en la biblioteca de componentes ➔ se oculta el panel lateral sin aplicar cambios en el borrador.

---

## Casos límite
* Si la Administradora intenta añadir una sección que ya ha alcanzado el límite máximo de apariciones concurrentes permitidas en una página, el sistema deshabilita la sección correspondiente e imprime: *"Límite alcanzado para este componente"*.

---

## Validaciones
* El sistema inicializa la sección agregada aplicando identificadores únicos autonuméricos para evitar conflictos en la ordenación.

---

## Restricciones
* No se permite la creación de componentes libres sin plantilla (el editor restringe la inserción exclusivamente a los componentes aprobados en la biblioteca corporativa de Nezus).

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles del Bloque
* Creado en estado de borrador local activo.

---

## Reglas del negocio
* Toda nueva sección se añade inicialmente en estado visible y hereda de forma obligatoria las variables cromáticas de fondo y tipografía predeterminadas del tema visual activo.

---

## Mensajes para el usuario
* **Éxito**: "Sección añadida a la página." (toast dorado inferior).
* **Restricción**: "Límite de componentes de este tipo alcanzado." (aviso en panel).

---

## Errores esperados
* Problemas de renderizado en el iframe al inicializar componentes destacados con colecciones de base de datos vacías.

---

## Acciones exitosas
* Inserción en la lista jerárquica y renderizado de la sección de pruebas en el canvas.

---

## Acciones fallidas
* Bloqueo de inserción e indicador visual.

---

## Criterios de aceptación
* Clicar en un componente de la biblioteca debe añadirlo al final de la lista de secciones del editor de forma instantánea.
* La previsualización de la sección añadida en el lienzo de diseño debe renderizarse con datos simulados legibles en menos de **32ms** (sin refrescar el iframe).
* El sistema debe marcar el borrador actual como modificado ("Dirty") al agregar un nuevo bloque.

---

## Experiencia esperada
Un proceso sumamente intuitivo y fluido. La biblioteca lateral debe deslizarse con elegancia y las miniaturas de los componentes deben ilustrar claramente qué tipo de contenido dibuja cada una, facilitando la composición de la página.

---

## Métricas de éxito
* Tiempo medio para seleccionar e incorporar un nuevo componente en el lienzo: **Menos de 5 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Biblioteca de Componentes del Storefront, inicializador de base del CMS.

---

## Riesgos
* Renderizado de carruseles de productos vacíos si la tienda no posee joyas creadas, lo que puede confundir a la administradora. Se mitiga inyectando datos placeholders estéticos de prueba.

---

## Futuras mejoras
* Permitir pre-visualizar el componente interactivo flotante en escala pequeña antes de confirmarla inserción en la página.

---

## Prioridad
Alta.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Alta.
* **UX**: Alta.
* **SEO**: Media.
* **Conversión**: Alta.
* **Administración**: Alta.
