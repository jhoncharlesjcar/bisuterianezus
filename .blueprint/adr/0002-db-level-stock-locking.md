# ADR 0002: Bloqueo de Stock en Base de Datos (0002-db-level-stock-locking.md)

* **Estado**: Aprobado
* **Fecha**: 2026-07-10
* **Contexto**: Dos clientas simultáneas pueden intentar comprar la misma joya de edición única (`stock = 1`) en la misma décima de segundo, lo que causaría sobreventas y problemas de soporte comercial.

---

## Decisión de Arquitectura

Decidimos resolver la condición de carrera implementando un **Bloqueo Pesimista en Base de Datos** a través del comando `SELECT ... FOR UPDATE` en el trigger de base de datos relacional (PostgreSQL en Supabase) y unificando la inserción del pedido en un único bloque de transacción RPC.

---

## Justificación y Consecuencias

* **Ventajas (Pros)**:
  * Garantía absoluta de atomicidad relacional (ACID). Si el decremento falla por falta de existencias, la base de datos realiza un rollback automático de la orden, previniendo cabeceras huérfanas sin ítems.
  * Consistencia total sin requerir infraestructuras complejas de colas de mensajería (ej. Redis/RabbitMQ) que encarecen el mantenimiento del proyecto.
* **Desventajas (Contras)**:
  * El bloqueo de fila añade una pequeña latencia a transacciones concurrentes en el mismo producto, pero dado que el catálogo de Nezus se compone de joyas exclusivas con existencias unitarias, no representa un riesgo para el rendimiento de la tienda.
