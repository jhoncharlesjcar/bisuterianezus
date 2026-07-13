# Calidad de Código (10-code-quality.md)

Este documento establece las directrices para auditar y mitigar la deuda técnica en el desarrollo de la plataforma de **Nezus Bisutería**.

---

## Directrices de Calidad de Código

### 1. Principios SOLID y Acoplamiento
* **Aislamiento de Responsabilidad (SRP)**: Comprobar que los Route Handlers de API no contengan lógica compleja de consultas o validación de inventario; deben delegarla a helpers específicos o funciones de base de datos.
* **Bajo Acoplamiento**: Evitar llamadas repetitivas o dependencias circulares entre módulos de React y stores de Zustand.

### 2. Código Muerto y Duplicación
* Auditar el codebase para remover variables importadas no utilizadas, bloques de logs de depuración inactivos y código duplicado en la inicialización de clientes Supabase.
