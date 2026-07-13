# 03-product-knowledge.md: Conocimiento del Producto Nezus

Este documento sintetiza la estructura del catálogo y las reglas de negocio del producto.

---

## 🗃️ Estructura del Catálogo
El catálogo de Nezus se compone de joyas artesanales exclusivas de stock limitado o de **pieza única (stock = 1)**. Las joyas se agrupan en:
* **Categorías**: Clasificación básica de la bisutería (Aretes, Collares, Anillos, Pulseras).
* **Colecciones**: Agrupaciones estacionales (ej: "Resplandor Estival") con banners editoriales y temáticas específicas.

## ⚙️ Reglas de Negocio Clave
* **Atomicidad Transaccional**: El proceso de compra debe completarse en una única transacción de base de datos (`create_order_transactional()`). Si la decrementación de stock falla por falta de existencias, se aborta toda la orden para evitar registros huérfanos.
* **Deducción de Stock FOR UPDATE**: Bloqueo pesimista relacional a nivel de base de datos Postgres (Supabase) para evitar race conditions en compras concurrentes de joyas únicas.
* **Doble Validación de Cupones**: El sistema verifica los cupones en el cliente para la UI y re-valida de forma estricta en el servidor en el momento de procesar el pedido.
