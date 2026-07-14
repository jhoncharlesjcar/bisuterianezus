# NEZUS MOTION TOKENS

Los **Motion Tokens** forman parte integral del sistema de diseño (Design System) de Nezus. Rigen los valores constantes de tiempo, curvas y distancias permitidos en el motor de movimiento.

---

## 1. Duraciones (Motion Duration)
* `--motion-duration-slow`: `1.8s` - Para barridos verticales y cambios de sección editorial.
* `--motion-duration-default`: `1.2s` - Para apariciones de tarjetas, reveals de imágenes y staggers generales.
* `--motion-duration-fast`: `0.3s` - Para micro-interacciones táctiles, hovers de botones y clics.

---

## 2. Retardos (Motion Delay)
* `--motion-delay-stagger`: `0.15s` - Intervalo estándar entre la aparición secuencial de tarjetas en el grid.
* `--motion-delay-intro`: `0.4s` - Espera inicial tras la carga de página antes del inicio del timeline editorial.

---

## 3. Curvas de Aceleración (Motion Ease)
* `luxury`: `cubic-bezier(0.25, 1, 0.3, 1)` - (Por defecto en Nezus) Una curva suave, de desaceleración muy prolongada y elegante.
* `editorial`: `cubic-bezier(0.33, 0, 0, 1)` - Inspirada en el paso de hojas físicas; aceleración inicial sutil y detención limpia.
* `tactile`: `cubic-bezier(0.16, 1, 0.3, 1)` - Para hovers, proporcionando una respuesta táctil inmediata sin rebote.

---

## 4. Distancias y Escalas (Motion Distance & Scale)
* `--motion-distance-parallax`: `6%` a `10%` - Distancia máxima en el eje Y para efectos parallax en imágenes de campaña.
* `--motion-distance-reveal`: `20px` - Desplazamiento máximo vertical al revelar textos o descripciones.
* `--motion-scale-hover`: `1.03` - Límite de escala en hover para imágenes de producto, conservando un foco sobrio.

---

## 5. Prioridades y Capas (Motion Priority & Layer)
* `Priority 1` (Hero y cabecera): Carga inmediata al montar.
* `Priority 2` (Catálogo de productos y banners): Sincronizado al scroll.
* `Priority 3` (Footer y bloques secundarios): Animación atenuada o estática en dispositivos móviles.
