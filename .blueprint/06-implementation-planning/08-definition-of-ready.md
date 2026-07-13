# Definición de Listo (08-definition-of-ready.md)

Este documento establece los requisitos mínimos de calidad que debe cumplir cualquier Historia de Usuario o Tarea de desarrollo antes de ser admitida en un Sprint de construcción de **Nezus Bisutería**. Su objetivo es erradicar la ambigüedad y evitar retrasos por dependencias no resueltas.

---

## 1. Lista de Comprobación para Historias de Usuario (User Stories)

Una Historia de Usuario se considera **Lista (Ready)** si cumple con todos los siguientes puntos:

* **[ ] Formato Estándar Definido**: Debe estar redactada en la estructura tradicional de negocio:
  > **Como** [Rol de Usuario/Administrador]
  > **Quiero** [Realizar una acción concreta]
  > **Para** [Obtener un beneficio o valor comercial tangible]
* **[ ] Criterios de Aceptación Claros**: Cada historia debe incluir al menos tres criterios de aceptación objetivos, preferiblemente estructurados bajo el formato de comportamiento:
  > **Dado que** [Contexto inicial]
  > **Cuando** [Acción ejecutada]
  > **Entonces** [Resultado esperado comprobable]
* **[ ] Diseños UX/UI Aprobados**:
  * Para tareas con impacto visual: Mockups de alta fidelidad para dispositivos móviles y desktop disponibles en Figma o herramienta de diseño asociada.
  * Definición explícita de comportamiento responsivo, estados interactivos (Hover, Active, Focus) y transiciones asociadas.
* **[ ] Dependencias Técnicas Identificadas y Resueltas**: Ninguna historia puede ingresar al sprint si depende de un servicio API o tabla de base de datos que no haya sido previamente construida o simulada de forma robusta.
* **[ ] Estimación Relativa Realizada**: La historia debe estar estimada en Puntos de Historia (SP) por el equipo de desarrollo, respetando el límite máximo de **5 SP** por ítem.

---

## 2. Lista de Comprobación para Tareas Técnicas (Tasks)

Una Tarea Técnica se considera **Lista (Ready)** si cumple con:

* **[ ] Objetivo y Alcance Delimitado**: Debe explicar con precisión técnica qué se va a implementar (ej. *"Crear trigger de stock en PostgreSQL"* en lugar de *"Arreglar base de datos"*).
* **[ ] Contratos de Entrada y Salida Documentados**: Para tareas de desarrollo de APIs o componentes, los payloads JSON esperados y las estructuras TypeScript deben estar prefijadas.
* **[ ] Estrategia de Pruebas Definida**: Identificación de los casos de prueba y cobertura automatizada requerida.
* **[ ] Aprobación de la Arquitectura**: El diseño de la tarea debe respetar estrictamente las directrices del Technical Master Plan, sin vulnerar políticas de seguridad (RLS) o rendimiento (Core Web Vitals).
