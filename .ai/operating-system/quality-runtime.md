# quality-runtime.md: Validación de Calidad en Runtime

Este documento especifica la suite de verificación obligatoria para la IA.

---

## 🧪 Compuertas de Calidad Técnicas

* **Compilación Next.js**: Cero advertencias ni fallos en `pnpm run build`.
* **Pruebas Unitarias**: Suite de pruebas con cobertura superior al **80%** en componentes lógicos modificados.
* **Sintaxis de Linters**: Ejecución limpia de `npm run lint`.
* **Auditoría de Accesibilidad**: Cumplimiento de pautas WCAG AA verificado en Lighthouse.
* **Auditoría de Luxury Motion**: Validación de animaciones basadas exclusivamente en `transform` y `opacity` por hardware GPU.
* **Saneamiento Relacional**: RLS activo y protección de endpoints contra inyecciones SQL y XSS.
