# Guías de Programación (Coding Guidelines)

Este documento establece las convenciones de escritura, patrones de diseño de software y pautas de refactorización recomendadas para la base de código de Nezus, asegurando mantenibilidad.

---

## 1. Patrones de Diseño de Código

* **Patrón Adaptador (Adapter)**:
  * Toda llamada a servicios de infraestructura externos (ej. la integración del SDK de Supabase o la librería de correos Resend) debe encapsularse tras un adaptador abstracto local. El código de la aplicación de Next.js consume la interfaz del adaptador, facilitando el intercambio de proveedores de infraestructura en el futuro.
* **Componentes Puros e Inmutabilidad**:
  * Los componentes visuales de la carpeta `components/` deben ser tratados como funciones puras: a iguales propiedades de entrada (props), deben renderizar exactamente el mismo elemento de interfaz, sin efectos secundarios en variables globales o llamadas directas de red de fondo.
* **Composición sobre Herencia**:
  * Se prioriza estructurar las vistas combinando y anidando componentes pequeños y modulares (ej. encapsular títulos animados y carruseles dentro de una sección general) en lugar de heredar comportamientos complejos.

---

## 2. Inyección de Dependencias

* Los servicios y utilidades deben inyectarse como parámetros o resolverse mediante ganchos (hooks) controladores en lugar de instanciarse directamente en los archivos de la vista. Esto simplifica de forma notable el aislamiento del código durante la ejecución de pruebas automatizadas, permitiendo inyectar simulaciones (mocks) en pocos segundos.

---

## 3. Pautas de Refactorización y Limpieza (Clean Code)

* **Código Auto-documentado**:
  * Se prefiere escribir nombres de funciones largos y descriptivos (ej. `validateCouponExpirationAndMinimumAmount()`) antes que funciones cortas con comentarios explicativos densos (ej. `checkCpn()`).
* **Bucle de Retorno Temprano (Early Return)**:
  * Las funciones condicionales deben salir del bucle en la primera línea en la que se incumpla un requisito (retorno temprano), evitando la anidación excesiva de llaves de control:
  * *Incorrecto*: `if (user) { if (hasPermission) { doSomething(); } }`
  * *Correcto*: `if (!user) return; if (!hasPermission) return; doSomething();`
