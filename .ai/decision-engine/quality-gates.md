# quality-gates.md: Calidades Mínimas de Entrega (Quality Gates)

Este documento establece las barreras de validación técnica antes de integrar desarrollos en producción.

---

## 🚧 Las Seis Barreras de Calidad

* **Gate 1: Compilación de Next.js**: `npm run build` libre de errores y advertencias críticas.
* **Gate 2: Pruebas Unitarias**: `npm run test` superado con una cobertura mayor al **80%** en componentes lógicos editados.
* **Gate 3: Estándares WCAG AA**: Verificación de contraste cromático HSL, etiquetas ARIA y screen reader descriptors en la UI.
* **Gate 4: Auditoría de Luxury Motion**: Inspección del archivo `AGENTS.md` para garantizar la ausencia de rebotes o escalas > 1.05x.
* **Gate 5: Seguridad Relacional**: Comprobar políticas RLS activas en Supabase para nuevas tablas.
* **Gate 6: Formato Limpio**: `npm run lint` superado sin advertencias de linters.
