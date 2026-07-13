# Principios de Arquitectura (Architecture Principles)

## 1. Arquitectura General y Capas de Software

La plataforma Nezus Bisutería se estructura bajo un diseño de arquitectura por capas desacopladas, inspirada en los principios de **Clean Architecture**, con el fin de independizar la lógica de negocio comercial de los frameworks de visualización y bases de datos físicas:

```
┌──────────────────────────────────────────────────────────┐
│             Capa de Presentación (Storefront)            │
│  → Recibe interacciones, expone la UI, gestiona inputs.  │
└────────────────────────────┬─────────────────────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│              Capa de Aplicación (Servicios)              │
│  → Orquesta casos de uso (Checkout, Reordenamiento).    │
└────────────────────────────┬─────────────────────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│              Capa de Dominio (Reglas/Tipos)              │
│  → Entidades puras y reglas comerciales inviolables.     │
└────────────────────────────┬─────────────────────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│            Capa de Infraestructura (Servidores)          │
│  → Pasarelas, persistencia, almacenamiento e integrador.  │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Responsabilidades por Capas

### 2.1 Capa de Presentación (Storefront UI)
* **Responsabilidad**: Capturar gestos de usuario, renderizar pantallas responsive de gran nitidez y despachar peticiones de casos de uso.
* **Restricción**: Prohibido inyectar lógica de cálculo de subtotales o validación de cupones directamente en los controladores de la vista (debe delegarse de forma obligatoria a la capa de aplicación).

### 2.2 Capa de Aplicación (Use Cases / Services)
* **Responsabilidad**: Coordinar el comportamiento de las funcionalidades. Implementa el flujo secuencial de validaciones, persistencia temporal y despacho de tickets de compra.
* **Restricción**: Debe comunicarse con la capa de infraestructura a través de interfaces y adaptadores abstractos.

### 2.3 Capa de Dominio (Domain Entities)
* **Responsabilidad**: Contiene las definiciones esenciales e invariables del negocio (ej. estructura de un Producto, límites geográficos de envíos, fórmulas de porcentajes de descuentos).
* **Restricción**: Debe ser 100% independiente de cualquier framework o base de datos externa. No importa si se cambia de servidor, las entidades de dominio permanecen idénticas.

### 2.4 Capa de Infraestructura (Infrastructure Drivers)
* **Responsabilidad**: Implementar los adaptadores de red concretos, clientes de bases de datos serverless, SDKs de autenticación y servicios de distribución de caché estática.

---

## 3. Principios SOLID en el Diseño Técnico

* **S (Single Responsibility)**: Cada módulo de diseño visual, adaptador de red o trigger de base de datos debe tener una única razón para cambiar. Los widgets de visualización del catálogo no procesan transacciones de checkout.
* **O (Open/Closed)**: Las grillas modulares del Storefront deben estar abiertas a la extensión (permitir incorporar nuevos tipos de bloques visuales desde la biblioteca) pero cerradas a la modificación de sus layouts internos preexistentes.
* **L (Liskov Substitution)**: Las implementaciones de almacenamiento (ej. caché local en navegador vs persistencia remota en nube) deben ser intercambiables de forma transparente para los servicios consumidores.
* **I (Interface Segregation)**: Los adaptadores de consultas de clientes no deben estar obligados a cargar firmas o dependencias de métodos administrativos exclusivos del Experience Studio.
* **D (Dependency Inversion)**: Los módulos de alto nivel (casos de uso de checkout) no deben depender de módulos de bajo nivel (SDK de base de datos específico); ambos deben depender de abstracciones de servicios.

---

## 4. Modularidad y Aislamiento de Dominios

Nezus se concibe como un sistema compuesto por **Dominios Lógicos Autocontenidos** (Features). Cada dominio agrupa sus vistas, lógica de aplicación y tipos de datos en un directorio unificado, impidiendo la dispersión de código:
* **Aislamiento**: Un dominio no puede alterar el estado de otro de forma directa. La comunicación interactiva se realiza mediante despacho de eventos o lectura de contextos de estado de lectura unificados.

---

## 5. Acoplamientos Permitidos y Prohibidos

* **Permitidos**:
  * La Capa de Presentación puede acoplarse y consumir la Capa de Aplicación (Servicios).
  * La Capa de Aplicación consume la Capa de Dominio.
* **Prohibidos (Críticos)**:
  * **Acoplamiento Circular**: El dominio de Pedidos no puede depender del dominio de Checkout; y a su vez Checkout depender de Pedidos.
  * **Fuga de Infraestructura**: Los componentes del catálogo del storefront no pueden importar clientes concretos de bases de datos ni claves secretas de servidores.
  * **Acoplamiento CMS-Storefront en Cliente**: La lógica de edición en caliente del Experience Studio no debe inyectar dependencias pesadas de administración sobre el storefront móvil público de clientes, previniendo la degradación de velocidad de carga.
