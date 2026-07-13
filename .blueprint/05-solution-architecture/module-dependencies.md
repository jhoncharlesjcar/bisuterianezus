# Dependencias de Módulos (Module Dependencies)

Este documento define las reglas de comunicación permitidas y prohibidas entre los diferentes dominios (features) de Nezus. Previene la degradación arquitectónica por acoplamiento circular o dependencias cruzadas complejas.

---

## 1. Mapa de Comunicaciones Permitidas

La comunicación entre los módulos del sistema sigue una jerarquía estrictamente unidireccional para garantizar que los cambios en features secundarias no repercutan en el núcleo del e-commerce:

```
                  ┌────────────────────────┐
                  │  Experience Studio     │
                  └───────────┬────────────┘
                              │ (Modifica variables de diseño)
                              ▼
┌──────────────┐  ┌────────────────────────┐  ┌──────────────┐
│  Cart & Bag  │◄─┤  Products & Catalog    ├─►│   Wishlist   │
└──────┬───────┘  └────────────────────────┘  └──────┬───────┘
       │                                             │
       │ (Suministra ítems)                          │ (Carga favoritos)
       ▼                                             ▼
┌──────────────┐                              ┌──────────────┐
│   Checkout   ├─────────────────────────────►│   Profile    │
└──────┬───────┘                              └──────────────┘
       │
       │ (Registra ticket de compra)
       ▼
┌──────────────┐
│   Orders     │
└────────────────────────────────────────────┘
```

---

## 2. Definición de Relaciones Permitidas

### 2.1 Catálogo ➔ Carrito y Lista de Deseos (Wishlist)
* **Permitido**: Las grillas del catálogo de joyas y las tarjetas de productos destacados pueden despachar acciones directas hacia el contexto del carrito (`Añadir a la bolsa`) o de favoritos (`Guardar en Wishlist`).

### 2.2 Carrito ➔ Checkout
* **Permitido**: El formulario de checkout lee de forma directa los artículos activos y cantidades en el carrito para calcular los importes y enviar el ticket de compra final.

### 2.3 Checkout ➔ Pedidos (Orders)
* **Permitido**: Tras la validación de campos obligatorios en el checkout, se procesa y despacha el pedido registrando el ticket correspondiente en la base de datos de órdenes.

### 2.4 Temas Cromáticos ➔ Storefront
* **Permitido**: El inyector de variables cromáticas lee las configuraciones visuales del CMS y aplica las clases correspondientes en el storefront y elementos de diseño global.

---

## 3. Relaciones Prohibidas (Restricciones Críticas)

### 3.1 Checkout ❌ Catálogo (Products)
* **Prohibido**: El flujo de checkout no debe alterar propiedades, stock o precios de productos de forma directa en el cliente. La deducción de inventario se gestiona a nivel de infraestructura del servidor por triggers para prevenir manipulaciones de precios.

### 3.2 Orders ❌ Checkout
* **Prohibido**: Una vez que un pedido ha sido registrado y creado con su código de ticket, el módulo de órdenes no debe alterar ni poseer dependencias con los formularios del checkout.

### 3.3 Experience Studio ❌ Checkout de Compra
* **Prohibido**: El constructor visual del CMS no tiene permitido alterar o leer datos personales, direcciones o estados de transacciones del checkout. Son dominios totalmente aislados por razones de seguridad.

### 3.4 Perfil de Cliente ❌ Panel Administrativo
* **Prohibido**: Los paneles de `/perfil` de clientes no deben compartir lógica, estilos ni vistas con las rutas de administración `/admin/*`.

---

## 4. Estrategia de Desacoplamiento (Inyección de Interfaces)

Cuando dos módulos necesiten interactuar de forma indirecta:
1. **Eventos del Navegador**: Se empleará el despacho de eventos personalizados o sincronizaciones en contextos React compartidos unificados de solo lectura.
2. **Abstracción de Datos**: Se comunicarán compartiendo estructuras de datos planas tipadas (`Types`), desterrando la herencia de comportamientos complejos o llamadas directas entre vistas de features distintas.
