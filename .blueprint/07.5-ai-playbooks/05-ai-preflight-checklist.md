# Lista de Pre-Vuelo para IA (05-ai-preflight-checklist.md)

Este documento es el checklist de pre-vuelo (Preflight Checklist) obligatorio que la IA debe ejecutar y validar internamente antes de dar por finalizada una tarea en **Nezus Bisutería** y notificar al revisor humano.

---

## Checklist de Pre-Vuelo IA

### 1. Pruebas y Compilación (Calidad Técnica)
* [ ] **Pruebas Unitarias Exitosas**: `npm run test` (Vitest) se ejecuta y todos los casos de prueba pasan sin fallos.
* [ ] **Cobertura Aprobada**: La cobertura de pruebas en componentes lógicos de negocio modificados se mantiene en un **80%** o más.
* [ ] **Compilación de Producción Limpia**: El comando `npm run build` compila Next.js exitosamente sin errores ni advertencias críticas.
* [ ] **Linting de Código**: `npm run lint` pasa de forma limpia, sin advertencias de formato o sintaxis.

### 2. Trazabilidad y Especificaciones
* [ ] **Documentación Sincronizada**: Se han actualizado las especificaciones afectadas en `.specs/` de acuerdo con los cambios estructurales realizados.
* [ ] **Reporte walkthrough.md Creado**: Se ha redactado el informe final de paseo técnico documentando los archivos modificados y las evidencias de pruebas ejecutadas.

### 3. Principios de Producto y Diseño
* [ ] **Alineación con la Filosofía de Animación**: Las transiciones o interacciones agregadas respetan las pautas de `AGENTS.md` (física pausada, aceleración por GPU, sin rebotes elásticos).
* [ ] **Responsivo Validado**: La maquetación se adapta correctamente y sin desbordamientos en resoluciones móviles (desde 360px) simuladas.
* [ ] **Seguridad de Datos**: Se ha verificado que las APIs saniticen inputs y que las tablas creadas tengan políticas RLS activas en Supabase.

---

## Confirmación de Pre-Vuelo
Al culminar el desarrollo, la IA debe incluir de forma explícita este checklist en su mensaje final al usuario humano, marcando con `[x]` cada uno de los puntos tras haberlos verificado mediante herramientas y comandos de terminal.
