# Validación de Movimiento - Motion (04-motion-validation.md)

Este documento establece las directrices para verificar que el comportamiento dinámico y las animaciones de la tienda cumplan estrictamente con el sistema de movimiento de **Nezus Bisutería**.

---

## Directrices de Verificación de Movimiento

### 1. Ausencia de Movimientos Bruscos y Rebotes
* Auditar que todos los botones y variantes utilicen transiciones de opacidad y cambios cromáticos HSL lineales y fluidos (duraciones entre 200ms y 400ms).
* Confirmar la total ausencia de rebotes de escala (springs o bounces) o giros tridimensionales en menús primarios y tarjetas.

### 2. Estabilidad de Animaciones por GPU
* Verificar que todas las animaciones se realicen manipulando de forma exclusiva propiedades aceleradas por la GPU (`transform`, `opacity`), manteniendo una tasa estable de **60 FPS** en dispositivos móviles de gama media y alta.
