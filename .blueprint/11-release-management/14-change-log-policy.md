# Política de Registro de Cambios - Changelog Policy (14-change-log-policy.md)

Este documento establece las directrices para mantener un historial de cambios (Changelog) limpio, estructurado y comprensible en **Nezus Bisutería**.

---

## Directrices de Registro de Cambios

### 1. Convención de Commits Estricta (Conventional Commits)
* Todos los mensajes de confirmación de git deben seguir la convención estructurada:
  * `feat(scope): mensaje` para nuevas características (ej: `feat(checkout): add whatsapp link builder`).
  * `fix(scope): mensaje` para corrección de bugs.
  * `docs(scope): mensaje` para adiciones documentales.
  * `refactor(scope): mensaje` para reestructuraciones de código.

### 2. Generación del Archivo CHANGELOG.md
* El archivo `CHANGELOG.md` en la raíz del proyecto se actualizará de forma automática al final de cada sprint agrupando commits bajo categorías claras ("Nuevas Funcionalidades", "Correcciones de Errores", "Breaking Changes") para control de los Stakeholders.
