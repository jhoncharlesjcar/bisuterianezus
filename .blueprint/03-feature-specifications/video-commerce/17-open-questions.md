# Preguntas Abiertas y Decisiones Pendientes (17-open-questions.md)

Este documento registra los interrogantes técnicos y de producto que deben resolverse con el equipo de diseño y los Stakeholders de **Nezus Bisutería** antes de iniciar la codificación del módulo.

---

## Preguntas Abiertas

### 1. Dependencia de la API de TikTok
* **Pregunta**: ¿Qué plan de contingencia implementaremos si la API pública de TikTok realiza cambios en las cabeceras de seguridad de sus embeds que causen bloqueos de carga (CORS)?
* **Alternativa**: Almacenar en caché las miniaturas y descripciones del video localmente, y evaluar a futuro el almacenamiento directo de archivos de video `.mp4` en el storage de Cloudinary para independizar la carga.

### 2. Comportamiento en Redes Lentas (3G)
* **Pregunta**: ¿Debemos desactivar por completo la autoreproducción silenciosa si detectamos conexiones lentas en celulares móviles (ej: a través del objeto `navigator.connection`)?
* **Alternativa**: Sí, si la conexión es lenta, mantener únicamente la fotografía estática de la joya con un botón discreto de reproducción manual.
