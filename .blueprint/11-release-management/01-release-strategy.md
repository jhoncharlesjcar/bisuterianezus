# Estrategia de Lanzamientos (01-release-strategy.md)

Este documento detalla los diferentes tipos de despliegue admitidos en la plataforma de **Nezus Bisutería**, estableciendo su alcance y criticidad.

---

## Tipos de Despliegue

### 1. Feature Release (Lanzamiento de Características)
* **Descripción**: Lanzamiento planificado que inyecta nuevas funcionalidades al storefront o al panel administrativo (CMS).
* **Frecuencia**: Al final de cada ciclo de sprint (semanal o quincenal).
* **Control**: Requiere aprobación formal del Product Owner tras superar pruebas en el entorno de staging.

### 2. Patch Release (Lanzamiento de Parches)
* **Descripción**: Corrección menor de errores funcionales o visuales no-bloqueantes.
* **Frecuencia**: Conforme se resuelvan y aprueben los tickets.

### 3. Hotfix y Lanzamiento de Emergencia
* **Descripción**: Corrección inmediata de vulnerabilidades críticas de seguridad o fallas de pasarela/checkout que impidan compras.
* **Frecuencia**: Ad-hoc, inmediato tras la aprobación del DevOps Lead.
