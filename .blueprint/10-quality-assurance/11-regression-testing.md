# Pruebas de Regresión (11-regression-testing.md)

Este documento detalla los escenarios para garantizar que las nuevas implementaciones de seguridad y CMS no degraden la usabilidad ni la consistencia de las funcionalidades existentes.

---

## Directrices de Pruebas de No-Regresión

### 1. Integridad en las Operaciones del Cliente
* Validar que la implementación del checkout atómico de stock (F2) no bloquee transacciones legítimas de joyas que sí cuentan con existencias suficientes en catálogo.
* Verificar que la sanitización de entradas no corrompa caracteres especiales peruanos (ej: ñ, tildes, diéresis) en direcciones de envío e inputs del cliente.

### 2. Edición sin Pérdidas en el CMS
* Comprobar que los límites en la pila de historial (F3) no afecten el guardado persistente de borradores en Supabase ni provoquen bloqueos en el hilo principal de renderizado de React.
