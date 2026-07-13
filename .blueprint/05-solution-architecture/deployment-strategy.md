# Estrategia de Despliegue (Deployment Strategy)

Este documento define la infraestructura serverless, el ciclo de vida de integración/despliegue continuo (CI/CD) y las salvaguardas de reversión (rollback) de Nezus.

---

## 1. Entornos de Ejecución Aislados

El sistema implementará tres entornos completamente independientes para garantizar la estabilidad:

* **Desarrollo (Development)**: Entorno local de cada ingeniero.
* **Staging (Pre-producción)**: Réplica exacta del entorno de producción. Se conecta a una base de datos clonada de Supabase para pruebas de usabilidad y aprobación de la administradora antes del lanzamiento.
* **Producción (Production)**: El storefront público en vivo de los clientes.

---

## 2. Flujo de Integración y Despliegue Continuo (CI/CD Pipeline)

Cada fusión de código en la rama principal (`main`) dispara el flujo de despliegue automatizado:

```
[ Git Push / Merge a main ]
             ↓
[ Ejecución de Pruebas Unitarias e Integración ]
             ↓ (Falla ➔ Bloquea compilación)
[ Auditoría de Rendimiento Lighthouse (Límites LCP/CLS) ]
             ↓ (Falla ➔ Bloquea compilación)
[ Compilación y Prerenderizado Estático (Static Build) ]
             ↓
[ Despliegue en la Nube Edge & Servidores CDN ]
             ↓
[ Purga y Revalidación de Caché Estática global ]
```

---

## 3. Estrategia de Reversión (Rollback Instantáneo)

* **Despliegues Inmutables**: Cada compilación genera una versión inmutable estática identificada por un hash único.
* **Rollback en un clic**: Si se detecta un error imprevisto crítico en producción ➔ la administradora de servidores puede desviar de forma instantánea el tráfico de red de la CDN a la compilación inmutable anterior en menos de **2 segundos**, restaurando el estado funcional sin reconstruir código.

---

## 4. Gestión y Rotación de Configuración

* **Cifrado de Secretos**: Las claves privadas API de servidores se almacenan cifradas en el gestor de secretos de la plataforma en la nube, prohibiendo su inclusión en texto plano en el repositorio Git.
* **Sincronización**: Al arrancar cada contenedor serverless, las variables se inyectan en el entorno aislado de ejecución Node de Next.js de forma automática.
