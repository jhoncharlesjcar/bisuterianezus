# 03-product-dna.md: ADN del Producto Nezus

Este documento define la estructura funcional, las reglas de negocio críticas y el flujo de conversión del storefront de **Nezus Bisutería**.

---

## 🛒 El Concepto de Tienda de Lujo

Nezus no opera bajo las reglas tradicionales del comercio electrónico transaccional masivo. La tienda digital funciona como un **Atelier Digital de Exposición**, priorizando:

1. **Exposición Visual Inmersiva**: Colecciones organizadas asimétricamente y fichas de producto de alta resolución con bucles de video complementarios que muestran la caída y el brillo de la joya en movimiento.
2. **Navegación Fluida con Carrito Lateral (Drawer)**: El cliente puede agregar y ajustar cantidades de piezas sin interrupciones ni recargas de página que rompan su inmersión.
3. **Fidelidad Artesanal**: Fichas de producto detallando la historia de origen, el proceso de forjado de cada pieza (hecho a mano) e insignias de calidad discretas.

---

## 🔒 Reglas Transaccionales y de Negocio

El catálogo de Nezus se caracteriza por la exclusividad de sus existencias, donde muchas joyas son de edición limitada o de **pieza única (stock = 1)**. Esto impone reglas técnicas muy estrictas:

```
┌────────────────────────────────────────────────────────┐
│           Secuencia de Bloqueo de Stock ACID           │
├────────────────────────────────────────────────────────┤
│  1. Recepción de Pedido en RPC                          │
│  2. SELECT FOR UPDATE sobre filas de inventario        │
│  3. Verificación de Existencia de Stock (>0)            │
│  4. Decremento de existencias o Abortar (Rollback)      │
│  5. Creación de Orden y Detalle en una transacción      │
└────────────────────────────────────────────────────────┘
```

* **Prevención de Condición de Carrera**: Para evitar la sobreventa simultánea de una joya única a dos clientes concurrentes, la base de datos realiza un **bloqueo pesimista de fila** mediante `SELECT ... FOR UPDATE` en el trigger de base de datos Postgres (Supabase).
* **Transacciones Atómicas**: La inserción de la orden, el desglose de productos y la aplicación de cupones se procesan en un único bloque de transacción de base de datos a nivel RPC (`create_order_transactional()`). Si cualquier paso del inventario falla, se ejecuta un rollback total inmediato, previniendo registros huérfanos.
* **Double Check System para Cupones**: Los cupones se validan tanto al ingresarse en el carrito (de cara al cliente) como en el servidor durante el procesamiento del pedido, previniendo inyecciones de cupones expirados o de límites superados.

---

## 💬 Checkout de Un Solo Paso y Redirección a WhatsApp

El embudo de conversión en el mercado latinoamericano (especialmente en Perú) exige adaptaciones clave para reducir el abandono del carrito:

* **One-Step Checkout**: Formulario simplificado en una sola pantalla que recopila datos de contacto, dirección y método de pago, eliminando pasos y barras de progreso innecesarias.
* **Integración de Yape, Plin y Transferencias**: Se integran los métodos de pago directo locales. Al confirmar el pedido, el sistema genera la transacción en la base de datos, reserva el stock y realiza una redirección automática a WhatsApp.
* **Enlace Seguro de Validación**: La redirección por WhatsApp pre-puebla un mensaje con el número de pedido y los detalles transaccionales para que el cliente adjunte el comprobante de pago directo (Yape/Plin) al canal oficial de atención del atelier, finalizando la validación humana de forma ágil.
