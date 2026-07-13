# Directrices de APIs (API Guidelines)

Este documento establece los estándares de diseño, seguridad y estructuración de respuestas aplicados sobre los endpoints de Route Handlers de Next.js.

---

## 1. Convenciones y Métodos HTTP

Los endpoints API de Nezus se configuran bajo la arquitectura REST, utilizando de forma estricta los métodos semánticos correspondientes:
* **`GET`**: Consultas y recuperaciones seguras (ej. buscar joyas, validar vigencia de cupones). No mutan datos.
* **`POST`**: Creaciones transaccionales (ej. registrar un pedido, enviar una reseña de producto).
* **`PUT` / `PATCH`**: Actualizaciones de perfiles o estados de órdenes.
* **`DELETE`**: Remoción de favoritos de la lista de deseos.

---

## 2. Formato de Respuestas e Indicadores de Estado

Todas las respuestas deben encapsularse bajo una estructura JSON uniforme, documentando códigos de estado HTTP semánticos:

* **200 OK / 201 Created**: Operación completada con éxito.
* **400 Bad Request**: Parámetros de entrada faltantes o con fallos de validación lógica de negocio (ej. cupón de descuento no válido).
* **401 Unauthorized**: Falta de firma JWT válida para rutas de perfil.
* **403 Forbidden**: Intento de acceso administrativo desde cuentas de clientes.
* **500 Internal Server Error**: Inconveniente inesperado en el servidor.

### Estructura de Respuesta Común
```json
{
  "success": true, // o false
  "data": {},      // payload útil de respuesta
  "error": {       // presente solo si success es false
    "code": "VALOR_REQUERIDO",
    "message": "Mensaje explicativo sin tecnicismos para el usuario."
  }
}
```

---

## 3. Paginación y Filtrados de Lectura

* **Paginación obligatoria**: Toda consulta masiva de catálogo de la API (`GET /api/search`) debe implementar de forma obligatoria paginación por cursores o números de página (`page`, `limit`), limitando las lecturas del servidor a un máximo de **12 productos** por página para no sobrecargar el ancho de banda del celular de los compradores.

---

## 4. Idempotencia y Rate Limiting

* **Idempotencia en Órdenes**: El endpoint de creación de pedidos `POST /api/orders` debe validar que la petición no se duplique por clics repetidos rápidos del comprador en checkout. El frontend inyectará un código hash único de transacción basado en el contenido del carrito.
* **Límites de Petición (Rate Limits)**: Se limitará el número de consultas concurrentes a un máximo de 100 peticiones por minuto por dirección IP en endpoints públicos, mitigando ataques de denegación de servicio (DDoS).
