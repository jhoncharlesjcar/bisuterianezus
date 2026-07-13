# Flujo de Trabajo de Desarrollo (10-development-workflow.md)

Este documento establece el ciclo de vida del código fuente de **Nezus Bisutería**, detallando la estrategia de control de versiones, políticas de ramas en Git, convenciones de confirmaciones (commits), revisión de código (code reviews) y los chequeos automáticos en el pipeline de Integración Continua (CI).

---

## 1. Estrategia de Ramificación (Trunk-Based Development)

Se adopta un modelo de **Desarrollo Basado en el Tronco (Trunk-Based Development)** con ramas de características de vida corta (short-lived feature branches). Esto evita grandes conflictos de fusión (merge conflicts) y fomenta integraciones de código frecuentes.

```
                  ┌──────────────────────────────────────────────┐
                  │                 Raman Principal              │
                  │                    (main)                    │
                  └────────┬──────────────────────┬──────────────┘
                           │                      ▲
       Crear rama corta    │                      │  PR Aprobado
       feat/seo-schema     ▼                      │  y CI Exitoso
                  ┌────────┴──────────────────────┴──────────────┐
                  │          Ramas de Características            │
                  │        (feat/*, fix/*, refactor/*)           │
                  └──────────────────────────────────────────────┘
```

### 1.1 Reglas de Ramas
* **`main`**: Rama protegida que representa el estado estable del software. Nadie puede realizar commits directamente en `main`.
* **Nombres de Ramas**:
  * `feat/[feature-name]`: Nuevas características funcionales (ej: `feat/video-lazyload`).
  * `fix/[bug-name]`: Corrección de errores en producción o desarrollo (ej: `fix/rls-orders`).
  * `perf/[optimization]`: Optimizaciones de rendimiento (ej: `perf/image-compression`).
  * `security/[fix]`: Parches de seguridad (ej: `security/api-sanitize`).

---

## 2. Convención de Mensajes de Commit (Conventional Commits)

Es obligatorio estructurar los mensajes de confirmación de Git para facilitar la automatización de notas de lanzamiento (changelogs):

> `<tipo>(<ámbito>): <descripción corta en minúsculas y presente>`
>
> `[Cuerpo opcional detallando el porqué de la decisión]`

### Tipos Permitidos:
* `feat`: Nueva característica (ej: `feat(checkout): add whatsapp order redirection`).
* `fix`: Corrección de un fallo (ej: `fix(auth): resolve session token expiration leak`).
* `perf`: Cambio enfocado en rendimiento (ej: `perf(motion): bypass animation triggers if prefers-reduced-motion active`).
* `test`: Adición o modificación de pruebas (ej: `test(coupons): add atomic concurrency test suite`).
* `security`: Modificación para corregir fallos de seguridad (ej: `security(supabase): enable rls for studio_configs`).

---

## 3. Flujo de Pull Requests (PR) e Integración Continua (CI)

Antes de integrar cualquier cambio en `main`, se ejecuta el siguiente flujo obligatorio:

1. **Creación de PR**: El desarrollador abre el PR describiendo los cambios, alineado con una Historia de Usuario o Tarea, y adjuntando capturas de pantalla si hay cambios visuales.
2. **Gatillo de la CI (Integración Continua)**:
   * **Linting**: Verificación estricta con ESLint (`npm run lint`).
   * **Testing**: Ejecución de las pruebas unitarias y de integración (`npm run test`).
   * **Building**: Simulación del build de producción para validar la transpilación de Next.js (`npm run build`).
   * **Size Limit**: Comprobación del tamaño del bundle JavaScript inicial. Si excede la cuota de rendimiento fijada, el pipeline se bloquea de forma preventiva.
3. **Revisión de Código por Pares**: Al menos un revisor técnico del equipo debe evaluar el código buscando alineación arquitectónica con las directivas de la Fase 5 y la Filosofía de Animación de Nezus.
4. **Fusión (Merge)**: Una vez obtenidas las aprobaciones y el pipeline de la CI se muestre en color verde, se realiza un **Squash and Merge** a la rama `main` para mantener el historial lineal y ordenado.
