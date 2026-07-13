# Seguridad de Datos y APIs (14-security.md)

Este documento detalla las medidas de seguridad necesarias para validar e integrar streams de video de terceros de manera protegida en **Nezus Bisutería**.

---

## Directrices de Seguridad

### 1. Sanitización de URLs de TikTok
* El Route Handler de administración validará las entradas de URL utilizando expresiones regulares rigurosas que solo permitan dominios oficiales de TikTok (ej. `^https:\/\/(www\.)?tiktok\.com\/@[a-zA-Z0-9_.-]+\/video\/[0-9]+`).
* Todo fragmento de identificador de video inyectado al iframe de previsualización pasará por un filtrado de caracteres para bloquear vulnerabilidades de inyección HTML o XSS.

### 2. Aislamiento de Reproducción (Sandbox)
* Los iframes incrustados contendrán directivas de aislamiento restrictivas:
  `sandbox="allow-scripts allow-same-origin allow-popups"`
  Esto impide que scripts del iframe ejecuten redirecciones maliciosas del navegador principal del cliente o lean las cookies del dominio de Nezus.
