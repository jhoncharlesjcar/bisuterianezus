# Evolución de Seguridad (16-security-evolution.md)

Este documento detalla las mejoras de seguridad planificadas para proteger los datos financieros y la integridad transaccional de Nezus.

---

## Mejoras de Seguridad Planificadas

* **Doble Factor de Autenticación (2FA)**:
  * Incorporar autenticación obligatoria multifactor para el ingreso de las administradoras al Experience Studio.
* **Firmado de Peticiones y Tokenización**:
  * Implementar firmas criptográficas temporales para las solicitudes de checkout, previniendo que atacantes manipulen precios de joyas en tránsito desde las herramientas de red del navegador.
* **Cifrado de Extremo a Extremo en Mensajería**:
  * Asegurar que los datos personales de envío coordinados vía canales de mensajería (WhatsApp API) se manejen mediante tokens aislados.
