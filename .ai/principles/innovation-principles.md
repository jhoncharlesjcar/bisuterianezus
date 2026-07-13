# innovation-principles.md: Principios de Innovación Coherente

Este documento define cómo evoluciona tecnológicamente el producto.

---

## 🎯 ¿Cómo piensa Nezus sobre la Innovación?
Nezus valora la innovación con propósito. No incorporamos tecnologías por moda (hype), sino únicamente si simplifican la administración visual de la tienda o enriquecen la inmersión del cliente de forma justificada.

## 🔒 Lo que nunca debe romperse
* **La Regla de Oro del Descarte de Ideas**: Toda idea propuesta debe responder afirmativamente a la pregunta: ¿Hace a Nezus una marca de lujo más fuerte, fácil de administrar para no-técnicos y atractiva para el cliente?
* **El Aislamiento de Código**: Los desarrollos experimentales deben confinarse tras Feature Flags y cargarse de forma dinámica.

## 🚫 Decisiones prohibidas
* **Acoplamientos de APIs Propietarias**: Acoplar la lógica de base de datos a un solo canal (ej. TikTok) sin capas de abstracción intermedias (ADR 0004).
* **Funcionalidades Sin Respaldo**: Añadir características complejas de operar que rompan la autonomía de la administradora.
