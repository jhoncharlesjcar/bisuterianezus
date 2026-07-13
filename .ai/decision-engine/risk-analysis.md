# risk-analysis.md: Análisis de Riesgos y Mitigación

Este documento detalla las estrategias de mitigación para fallos comunes del sistema.

---

## 🛡️ Matriz de Mitigación de Riesgos

* **Riesgo 1: Race Conditions en Compras de Joyas Exclusivas**
  * *Mitigación*: Bloqueo pesimista `SELECT ... FOR UPDATE` en el trigger de Postgres Supabase y ejecución de la orden en un RPC transaccional atómico.
* **Riesgo 2: Lentitud del Navegador en el CMS (Fugas de Memoria)**
  * *Mitigación*: Límite estricto de la pila del historial del editor a **MAX_HISTORY = 20** en Zustand, liberando estados históricos viejos de la memoria RAM.
* **Riesgo 3: Modificaciones Laxas de Seguridad (Privilegios Elevados)**
  * *Mitigación*: Auditoría periódica de RLS de Postgres. Prohibido usar directivas laxas `TO authenticated USING (true)` en tablas administrativas de configuración de plantillas.
