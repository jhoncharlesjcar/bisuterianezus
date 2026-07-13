# Customer Profile (Mi Cuenta y Favoritos)

## Objetivo
Centralizar la información personal de contacto del comprador, proveer acceso directo a su historial y bitácoras de seguimiento de compras anteriores y albergar su lista de deseos de favoritos, ofreciendo un panel privado limpio de distracciones.

---

## Problema que resuelve
Evita que el cliente recurrente tenga que volver a digitar sus datos de envío en cada compra. Resuelve la falta de transparencia posventa al unificar el rastreo de envíos en una sola vista y permite guardar las joyas que más le interesan para facilitar su adquisición posterior.

---

## Usuarios
* **Cliente**: Modifica sus direcciones predeterminadas, consulta pedidos anteriores y gestiona su lista de favoritos.
* **Sistema (Customer Profile)**: Mapea los pedidos y favoritos relacionales vinculados a la identidad del cliente activo de forma segura.

---

## Casos de uso
* **Visualizar Panel de Cuenta**: Acceder a la ruta `/perfil` y alternar entre pestañas de datos, compras y favoritos de forma fluida.
* **Actualizar Información de Envío Predeterminada**: Guardar la dirección física y el número de contacto celular para agilizar compras futuras.
* **Monitorear Historial de Compras**: Listar las transacciones anteriores con sus importes y estados de pago correspondientes.
* **Rastrear Despacho Activo**: Abrir el modal de línea de tiempo cronológica de entrega de un pedido seleccionado.
* **Gestionar Favoritos**: Revisar el listado de joyas guardadas y remover artículos directamente desde la cuadrícula del perfil.

---

## Flujo funcional ideal
1. El Cliente inicia sesión en la plataforma y navega a su panel privado `/perfil`.
2. Se le presenta una interfaz minimalista organizada en tres pestañas: "Mis Datos", "Mis Pedidos" y "Favoritos".
3. En la pestaña "Mis Datos":
   * El Cliente introduce su dirección y número celular actual y clica en "Guardar Cambios".
   * El sistema guarda los datos de forma segura y le muestra un aviso toast flotante de éxito en la esquina superior.
4. En la pestaña "Mis Pedidos":
   * El Cliente visualiza una tarjeta minimalista por cada compra anterior.
   * Selecciona el pedido `NZ-20260709-3245` y visualiza los hitos de entrega actualizados (ej. "Enviado el 09/07/2026").
5. En la pestaña "Favoritos":
   * El Cliente explora la cuadrícula con las fotos de las joyas que ha guardado.
   * Posa el cursor sobre una joya y clica "Comprar": se añade el producto directamente a la bolsa abriendo el cajón de compra rápida.
   * Si decide quitar un artículo de favoritos ➔ clica en el corazón y la joya se desvanece de la lista de deseos de forma inmediata.

---

## Funcionalidades
* **Panel de Pestañas Interactivas (Tabs)**: Navegador interno que permite alternar vistas con respuesta inmediata (0ms de retraso).
* **Formulario de Actualización de Envío**: Formulario para centralizar nombre, teléfono y direcciones de entrega peruanas.
* **Lista Histórica de Pedidos**: Tabla de compras anteriores estructurada con importes netos y fechas de creación.
* **Visor de Bitácora de Envíos**: Línea de tiempo cronológica interactiva con los hitos de despacho.
* **Grilla de Favoritos Dinámica**: Vitrina que aloja las joyas guardadas por el usuario con opciones de compra directa y eliminación.

---

## Reglas del negocio
* **Auto-completado Prioritario**: Al guardar los datos de dirección en el perfil, el checkout del e-commerce debe cargarlos de forma obligatoria como valores predeterminados de formulario en la siguiente compra.
* **Sincronización en Tiempo Real**: Si el cliente remueve un producto de sus favoritos en el perfil, el icono de corazón en la ficha de detalle de producto o grilla de catálogo debe reflejar el cambio visual a transparente de forma inmediata en todo el sitio web.

---

## Restricciones
* Un usuario invitado (no registrado) no tiene acceso a la ruta `/perfil` ni al guardado persistente de datos de envío en servidores remotos.
* Está estrictamente prohibido permitir la edición de campos del perfil si la sesión de autenticación del usuario ha expirado.

---

## Permisos
* El acceso a `/perfil` y todas sus subsecciones y mutaciones está limitado de forma exclusiva al usuario propietario de la cuenta o a administradores de la plataforma.

---

## Estados posibles del Panel
* **Cargando Datos (Loading)**: Muestra un skeleton animado beige en el formulario y listados.
* **Pestaña Activa**: Muestra la sub-vista seleccionada por el cliente.
* **Sin Pedidos / Sin Favoritos**: Diseños limpios con llamadas a la acción que invitan al usuario a explorar la tienda.

---

## Validaciones
* El número de contacto del perfil debe cumplir con el formato telefónico de 9 dígitos peruanos y comenzar con la cifra 9 antes de permitir la actualización en el servidor.

---

## Criterios de aceptación
* Guardar cambios en el formulario de dirección debe desplegar el aviso tipo toast confirmando la actualización en menos de **500ms**.
* Al hacer clic en remover de favoritos en el panel de perfil, la joya correspondiente debe desaparecer del grid del perfil con una transición suave de desvanecimiento en menos de **300ms**.
* La navegación entre pestañas (Datos, Pedidos, Favoritos) debe realizarse de forma inmediata sin generar recargas completas de la página web.

---

## Experiencia esperada
El panel de perfil debe sentirse personal, seguro y sofisticado. La distribución de los datos debe ser clara, y el listado de pedidos debe ofrecer respuestas rápidas. La visualización de la línea de tiempo de despachos debe graficar el progreso de forma visual con iconos elegantes y colores dorados de la marca.

---

## Indicadores de éxito
* Porcentaje de clientes recurrentes que completan transacciones utilizando datos autocompletados: **Superior al 50%**.
* Tiempo de retención de usuarios en la grilla de favoritos del perfil: **Superior a 1.5 minutos**.
* Incidencias de usuarios por accesos erróneos o fallas de carga del panel: **0%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Autenticación de Cuentas (para validar y sincronizar la sesión activa), Carrito y Checkout (para pre-rellenar datos y compras), Catálogo de Productos (para cargar fotos e inventarios en favoritos).

---

## Riesgos
* Desincronizaciones lógicas si un cliente modifica sus datos del perfil al mismo tiempo en que procesa una compra en una ventana paralela del navegador.

---

## Futuras evoluciones
* Permitir guardar múltiples direcciones físicas etiquetadas (ej. "Mi Casa", "Trabajo", "Regalo para Mamá") para agilizar el envío a terceros en el checkout.
* Añadir un sistema de puntos acumulados por compras para canjear en futuras compras en la tienda.
