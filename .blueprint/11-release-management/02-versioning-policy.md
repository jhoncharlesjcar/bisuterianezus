# Política de Versionado (02-versioning-policy.md)

Establecemos la adopción de **Semantic Versioning 2.0.0** (SemVer) para nombrar y seguir las versiones de la plataforma de **Nezus Bisutería**.

---

## Estructura de la Versión

El número de versión sigue el formato estricto: **MAJOR.MINOR.PATCH**

* **MAJOR (Versión Mayor)**: Cambios estructurales incompatibles con versiones anteriores (ej: migración completa de base de datos o cambio radical de API).
* **MINOR (Versión Menor)**: Incorporación de nuevas funcionalidades compatibles (ej: adición del módulo de cupones o reproductor de videos).
* **PATCH (Parche)**: Correcciones de errores internas compatibles (ej: sanitización de un input).

---

## Etiquetas de Pre-lanzamiento

* **Alpha/Beta**: Versión preliminar para pruebas internas iniciales.
* **Release Candidate (RC)**: Versión candidata a producción. Superó QA y está congelada en staging.
