# Estrategia y Gobierno de Datos (12-data-strategy.md)

Este documento establece las directrices éticas y legales para el almacenamiento y uso de la información de clientes en **Nezus Bisutería**.

---

## Directrices de Gobierno de Datos

### 1. Privacidad por Diseño (GDPR / Ley Peruana de Protección de Datos)
* Cifrado absoluto de los datos de contacto y direcciones de envío en reposo dentro de Supabase.
* No comercializar ni transferir información de comportamiento de compras a terceros.
* Permitir al usuario solicitar la eliminación completa de su perfil y datos de compra desde su panel de control.

### 2. Retención de Información Histórica
* Los logs de auditoría de modificaciones en Experience Studio y los registros de transacciones se consolidarán mensualmente para evitar el sobrecalentamiento de las bases de datos de producción.
