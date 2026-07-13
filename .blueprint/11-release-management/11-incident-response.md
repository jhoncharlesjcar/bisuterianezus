# Respuesta a Incidentes (11-incident-response.md)

Este protocolo define las acciones organizacionales y técnicas inmediatas ante la detección de anomalías operacionales en producción.

---

## Matriz de Criticidad de Incidentes

| Severidad | Descripción | Tiempo de Respuesta | Responsable |
| :--- | :--- | :--- | :--- |
| **Crítico** | Caída total de la tienda o falla persistente del checkout. | < 15 minutos | DevOps Lead / Release Manager |
| **Alto** | Falla en pasarela o en la edición visual del CMS. | < 1 hora | Senior Backend / Frontend Dev |
| **Medio** | Fallo estético o carga lenta de videos de pasarela. | < 12 horas | Frontend Developer |
| **Bajo** | Error ortográfico menor en textos de marca. | Próximo Sprint | Content Editor |

---

## Flujo de Escalado y Comunicación
1. El DevOps Lead confirma el incidente e informa al Release Manager.
2. Si el incidente es de severidad **Crítica** y no se resuelve en 15 minutos, se ejecuta de forma mandatoria el **Plan de Reversión (Rollback)**.
