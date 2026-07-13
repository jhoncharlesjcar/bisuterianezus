# Gestión de Estados (State Management)

Este documento define la estrategia, clasificación y criterios de selección para el manejo de estados de datos en la plataforma Nezus, previniendo redundancias y sincronizaciones conflictivas.

---

## 1. Clasificación del Estado de Datos

El sistema cataloga y segmenta el estado de datos en cinco categorías lógicas distintas:

| Tipo de Estado | Alcance (Scope) | Persistencia | Herramienta Propuesta | Caso de Uso Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| **Global** | Tienda completa | En memoria (React Context) | Context Providers | Sesión de usuario, carrito activo, favoritos. |
| **Local** | Componente único | Tiempo de vida del bloque | React States locales | Pestaña activa, valor de input de texto. |
| **Derivado** | Componente / Sub-árbol | Calculado en tiempo de ejecución | Variables puras memoizadas | Subtotal del carrito, conteo de ítems. |
| **Persistente** | Navegador local | Permanente tras cierres | Browser LocalStorage | ID del carrito local, tema cromático elegido. |
| **Temporal (Borrador)** | Experience Studio | Hasta guardar/descartar | Zustand Store independiente | Historial de deshacer/rehacer del lienzo. |

---

## 2. Criterios de Selección y Decisiones de Arquitectura

### 2.1 Cuándo usar Estado Global
* Reservado exclusivamente para datos compartidos cruzados leídos por múltiples módulos distantes (ej. la cantidad del carrito leída en Header, Botón de ficha y CartSheet).
* **Restricción**: Se debe evitar inyectar estados complejos o locales en contextos globales para prevenir repintados masivos (re-renders) innecesarios en la UI.

### 2.2 Cuándo usar Estado Derivado (Cálculo Puro)
* Siempre que un valor dependa directamente de otro estado preexistente (ej. calcular el total neto sumando el subtotal y costes de envío, o filtrar la lista en base a un input de texto).
* **Regla**: Prohibido sincronizar estados derivados en nuevas variables de estado independientes (`useEffect` syncing). Se calculan en línea en la vista en tiempo de ejecución para evitar desfases de sincronía.

### 2.3 Cuándo usar Estado Temporal (Studio Zustand Stack)
* Restringido para orquestar la previsualización interactiva del Experience Studio. Requiere el uso de un gestor de estados ligero y desacoplado fuera de React (Zustand) que permita apilar borradores y retroceder acciones sin recargar el iframe del lienzo central.

---

## 3. Flujo de Sincronización y Persistencia

* **LocalStorage Sync**: El identificador de carrito local de invitado y la lista preliminar de favoritos del navegador deben sincronizarse de forma automática en el LocalStorage al modificarse, sirviendo como respaldo offline.
* **Autenticación Sync**: Al iniciar sesión el usuario, el estado global lee y limpia la información local temporal, unificando la identidad en la sesión del servidor de forma atómica.
