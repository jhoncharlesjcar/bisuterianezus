# Feature: Estilos Globales y Sistema de Temas HSL

---

## Objetivo
Implementar la arquitectura de estilos globales y variables cromáticas HSL a nivel de raíz del DOM, permitiendo modificar en caliente las tonalidades del storefront desde el Experience Studio manteniendo un aspecto sofisticado.

---

## Contexto
Garantiza coherencia visual, fidelidad de diseño y la capacidad de mutar dinámicamente temas (beige, oscuro, neutro) sin romper los contrastes u obligar a redespliegues de servidores de la marca.

---

## Referencias
* Product Specification: [storefront.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/storefront.md)
* Technical Design: [architecture-principles.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/architecture-principles.md)
* Rule Book: [AGENTS.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/AGENTS.md) (Reglas de diseño premium)

---

## Alcance
* **Permitido**: Configurar variables custom properties de CSS en `:root` para colores (`--background`, `--foreground`, `--primary`, `--border`) y espaciados estables.
* **Fuera de Alcance**: Declarar estilos arbitrarios en línea (inline-styles) en componentes que no usen el sistema de temas globales.

---

## Dependencias
* CSS base del storefront (`F13`)

---

## Archivos involucrados
* `[MODIFICADO]` `app/globals.css` (Archivo de estilos CSS de entrada)
* `[MODIFICADO]` `tailwind.config.ts` (Configuración de temas y colores extendidos HSL)

---

## Flujo esperado
1. El navegador del cliente carga la tienda.
2. Lee los estilos definidos en `globals.css` y compila las variables `:root`.
3. Al recibir configuraciones modificadas del CMS ➔ se inyectan en caliente los valores HSL en la etiqueta del DOM principal.
4. Toda la interfaz se actualiza cromáticamente de forma instantánea.

---

## Casos exitosos
* Transición suave cromática al aplicar cambios visuales en caliente sin parpadeos bruscos.

---

## Casos de error
* Formatos cromáticos corruptos ➔ se inyecta la paleta de respaldo beige clásica del atelier de Nezus de forma automática.

---

## Estados
* **Success**: Variables HSL inyectadas y operando con contraste de color AA verificado.

---

## Validaciones
* El contraste de color entre fondo (`--background`) y textos (`--foreground` / `--primary`) debe ser de al menos **4.5:1** para cumplir con el estándar WCAG AA.

---

## Reglas de negocio
* Lujo artesanal. Prohibidos colores estridentes (rojo, verde, azul planos). Solo se admiten colores apagados y elegantes (tonos beige, arena, olivas, ocres y grises refinados).

---

## Requisitos UX
* El cambio cromático debe acompañarse de transiciones suaves de opacidad de 300ms.

---

## Requisitos técnicos
* Sintonización con Tailwind CSS inyectando variables utilizando la sintaxis de canal de opacidad: `hsl(var(--background) / <alpha-value>)`.

---

## Seguridad
* Desinfectar los valores HSL inyectados para evitar inyecciones maliciosas de código CSS arbitrario.

---

## Performance
* Cero recalculaciones de layout complejas en el hilo principal del navegador.

---

## Criterios de aceptación
* [ ] Las variables CSS se declaran en `globals.css` bajo el espacio de nombres de temas.
* [ ] Cumple con la accesibilidad de contraste en todas las combinaciones permitidas.

---

## Casos de prueba
* *TC-EG-01*: Validar que al cambiar a un tema oscuro se inviertan las variables y se apliquen de forma consistente sin textos huérfanos ilegibles en la interfaz.

---

## Riesgos
* Ilegibilidad en combinaciones cromáticas extremas. Mitigado bloqueando el rango de colores en el CMS a una paleta pre-aprobada por el equipo de diseño.

---

## Rollback
* Revertir cambios en `app/globals.css` a la configuración inicial por defecto.

---

## Documentación que debe actualizarse
* `.specs/04-ux-specifications/styling.md`

---

## Status
Ready
