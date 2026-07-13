# Movimiento de Carga - Loading Motion (loading-motion.md)

La espera del usuario debe acompañarse de transiciones dinámicas relajantes que evoquen calma y lujo.

---

## Directrices de Animación de Carga

### 1. El Pulsado Suave de los Skeletons
* Para la carga diferida de grillas y fichas de joyería, se inyectan formas geométricas beige (Skeleton loaders).
* Estos bloques beige aplican una rampa de opacidad cíclica (de 30% a 70% de opacidad) que pulsa suavemente de forma asíncrona cada 1.5 segundos, transmitiendo que la tienda se está cargando de forma orgánica y calma.

### 2. Indicadores de Línea Fina
* Para cargas en cabeceras o botones, utilizar una línea de progreso ultrafina (1.0px) en la zona superior de la pantalla que se desliza de izquierda a derecha de forma constante, desterrando círculos giratorios toscos.
