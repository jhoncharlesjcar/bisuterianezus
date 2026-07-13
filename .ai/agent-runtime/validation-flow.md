# validation-flow.md: Flujo de Validación de Código (Pre-entrega)

Este documento detalla el checklist técnico final que la IA debe ejecutar.

---

## 🧪 Secuencia de Validación Técnica
1. Compilar el proyecto Next.js (`npm run build` / `pnpm run build`). Cero warnings o errores.
2. Ejecutar la suite de pruebas unitarias (`npm run test`). Superar con cobertura de código > 80% en componentes editados.
3. Ejecutar el corrector de estilo (`npm run lint`).
4. Completar y adjuntar de forma explícita el **Preflight Checklist** en el mensaje final.
