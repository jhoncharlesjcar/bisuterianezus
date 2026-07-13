# decision-runtime.md: Ejecución de Decisiones en Runtime

Este documento define el proceso de resolución de dilemas y justificación de decisiones.

---

## ⚖️ Protocolo de Decisión en Runtime

1. **Definir Alternativas**: Listar de forma explícita las soluciones técnicas o de diseño disponibles para el problema.
2. **Evaluación de Impacto**: Analizar el impacto de cada alternativa contra la matriz de prioridades (Estética > Seguridad > Performance > CRO > Features).
3. **Justificación Técnica**: Seleccionar la alternativa óptima y documentar las razones de la elección en el plano de implementación.
4. **Registro Formal**: Si la decisión altera patrones arquitectónicos core del proyecto, se inyecta en el log de ADRs en `.blueprint/adr/`.
