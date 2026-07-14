# LISTA DE VERIFICACIÓN PARA NUEVAS ANIMACIONES

Toda nueva interacción o animación propuesta para Nezus debe pasar esta lista de verificación antes de ser aprobada para su fusión en la rama principal.

---

## 1. Alineación de ADN (Calma & Artesanía)
* [ ] ¿La animación tiene un propósito narrativo claro? (¿Es para enfocar, revelar o guiar?)
* [ ] ¿Se respeta el ritmo lento y pausado sin arranques violentos?
* [ ] ¿La animación compite con la visualización clara del producto físico? (El producto debe ser el protagonista).
* [ ] ¿Está libre de rebotes (bounces) en elementos de compra o menús?

---

## 2. Implementación Técnica y Desacoplamiento
* [ ] ¿La animación se registra a través del Motion Engine (sin llamadas directas a librerías externas)?
* [ ] ¿Se evita el uso de transiciones customizadas en CSS directo (`transition: all`)?
* [ ] ¿El componente React limpia y destruye sus triggers al desmontarse (`cleanup` en `useEffect`)?

---

## 3. Rendimiento (60 FPS & GPU)
* [ ] ¿La animación interpola únicamente propiedades aceleradas por hardware (`transform`, `opacity`, `clip-path`)?
* [ ] ¿Está libre de Layout Thrashing y Forced Reflows?
* [ ] ¿Se ejecutan las pruebas a 60 FPS estables en dispositivos móviles de prueba?

---

## 4. Accesibilidad e Inclusión
* [ ] ¿La animación se detiene por completo si el sistema operativo tiene activado `prefers-reduced-motion`?
* [ ] ¿El componente se degrada visualmente a una versión estática limpia sin romper el diseño?
