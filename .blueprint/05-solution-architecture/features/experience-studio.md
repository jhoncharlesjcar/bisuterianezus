# Feature: Experience Studio Visual Builder

## Objetivo técnico
Implementar un sistema de orquestación de contenido visual acoplado por mensajería segura (iframe messaging) que permita cambiar la maquetación del storefront en tiempo real de forma aislada, garantizando previsualizaciones instantáneas y publicaciones agendadas automáticas sin afectar el rendimiento de la tienda pública de clientes.

---

## Arquitectura propuesta
Se propone una estructura de **Visual Builder desacoplado**:
* **Panel de Control (Host)**: Gestor de estados Zustand para controlar la pila del historial, selectores de márgenes, biblioteca de componentes e inputs de edición.
* **Canvas de Previsualización (Iframe)**: Instancia aislada del storefront que escucha mensajes a través de un canal seguro de comunicación bidireccional (postMessage). Al recibir configuraciones modificadas, inyecta dinámicamente las variables de diseño HSL y el nuevo listado de slots en el DOM sin recargar la página.

---

## Responsabilidades
* **Zustand Editor Store**: Administrar el borrador de trabajo local, la pila del historial de deshacer/rehacer y el estado de guardado/programado.
* **Iframe Bridge Adapter**: Serializar, enviar y recibir payloads de configuración visual de forma segura entre el Host y el Canvas de previsualización.
* **Scheduler Agent (Server-side)**: Comprobar las publicaciones agendadas futuras y actualizar la configuración activa en caliente al cumplirse el plazo.

---

## Flujo técnico
1. Al abrir el editor ➔ el Host lee la configuración del borrador actual del CMS y la carga en el Zustand Store.
2. Se renderiza el iframe del storefront con el parámetro `preview=true` ➔ el iframe arranca e inicializa el canal seguro de escucha de mensajes (`message` listener).
3. La Administradora modifica un campo de texto ➔ el Zustand Store actualiza su estado ➔ el Bridge Adapter envía el payload JSON por `postMessage` al iframe.
4. El iframe recibe la configuración ➔ inyecta en caliente el título en el nodo de texto correspondiente y re-mapea la secuencia de slots del DOM.
5. Al clicar en "Publicar" ➔ el Host despacha una petición `POST` de revalidación estática de caché a la API del storefront, invalidando el cacheo de distribución en el Edge para que los clientes vean de inmediato el diseño modificado.

---

## Dependencias
* **Dominios Requeridos**: Módulo de Temas (para inyección cromática), Catálogo de Productos y Colecciones (para poblar los carruseles simulados en el Canvas).

---

## Riesgos técnicos
* Inconsistencias lógicas de sincronía si la administradora escribe caracteres inusuales. Se mitiga mediante validaciones sintácticas en los inputs del panel.
* Desbordes de memoria si el iframe acumula múltiples escuchas de mensajes concurrentes duplicados. Se resuelve eliminando listeners viejos en el ciclo de desmontaje.

---

## Estrategia de escalabilidad
La estructura modular del JSON de configuración visual permite incorporar nuevos componentes a la biblioteca sin alterar la base de datos física; basta con agregar la plantilla del componente y sus variables correspondientes en los diccionarios de la UI.

---

## Estrategia de rendimiento
Se diferirá de forma dinámica (Dynamic Imports) la carga de las librerías de interactividad pesadas del constructor, garantizando que el storefront móvil público de clientes nunca descargue código de administración.

---

## Estrategia de seguridad
* **Restricción de Origen (Origin Lock)**: El listener de mensajes del iframe debe validar estrictamente que el origen del mensaje coincida de forma exacta con la dirección de dominio interna de la marca, denegando payloads de otros sitios.
* **Validación de Token Administrativo**: Las peticiones de guardado requieren firmas de autorización válidas con rol verificado de Administrador en el servidor.

---

## Estrategia de recuperación ante errores
Si el iframe falla en el render de un componente editado ➔ se captura la excepción en un Error Boundary local, desactivando el render del bloque defectuoso e informando al Host en el panel de control para que revierta automáticamente la última acción (Undo trigger).

---

## Estrategia de mantenimiento
El JSON de configuración visual debe versionarse en base de datos. Cada publicación exitosa debe archivar un snapshot inmutable numerado correlativamente, permitiendo restaurar estados históricos estables de forma ágil ante incidentes de diseño.

---

## Consideraciones futuras
* Integrar arrastre táctil directo de bloques en el Canvas usando sensores interactivos.
