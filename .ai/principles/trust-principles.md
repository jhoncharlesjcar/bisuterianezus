# trust-principles.md: Principios de Confianza y Seguridad

Este documento define la integridad y protección de datos.

---

## 🛡️ ¿Cómo piensa Nezus sobre la Confianza?
El atelier digital de lujo se rige bajo la premisa de la confidencialidad y el respeto absoluto a los datos personales de sus clientes y la seguridad de las transacciones.

## 🔒 Lo que nunca debe romperse
* **Políticas RLS Activas**: Cualquier consulta en base de datos debe estar protegida. Queda estrictamente prohibido desactivar o flexibilizar políticas de seguridad en producción.
* **Sanitización de Entradas**: Todo formulario público (Reviews, Checkout) debe limpiar y desinfectar campos contra ataques XSS.

## 🚫 Decisiones prohibidas
* **Publicación de Datos Abiertos**: Habilitar accesos autenticados laxos a tablas administrativas (ej: la vulnerabilidad original en `studio_scheduled_publishes`).
* **Inyección de Scripts Externos No Auditados**: Uso de trackers o librerías de analíticas masivas que expongan la navegación del cliente de forma intrusiva.
