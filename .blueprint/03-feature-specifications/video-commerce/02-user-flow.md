# Flujo del Usuario - Cliente (02-user-flow.md)

Este documento detalla el recorrido del usuario final desde el descubrimiento del video hasta la compra exitosa en **Nezus Bisutería**.

---

## Recorrido del Cliente (User Journey)

```mermaid
graph TD
    A[Ingreso a la Tienda] --> B[Visualiza carrusel de videos verticales]
    B --> C[Reproduce loop de video silencioso]
    C --> D[Pulsación en joya vinculada en el video]
    D --> E[Despliega pop-up de compra rápida rápida]
    E --> F[Selecciona variante e inyecta al Carrito]
    F --> G[Continúa reproduciendo otros videos]
    G --> H[Finaliza compra en One-Step Checkout]
```

---

## Detalle de Pasos
1. **Descubrimiento**: El usuario interactúa con la grilla de videos. La carga diferida y la reproducción muda aseguran que no haya intrusión auditiva.
2. **Exploración de Joyas**: Al presionar sobre un artículo vinculado en el reproductor de video, se superpone un cajón lateral (cajón de compra rápida) que extrae los datos relacionales de Supabase (nombre, precio, stock, descripción).
3. **Agregado y Checkout**: El usuario añade la joya a su carro y puede seguir navegando en el lookbook de videos o dirigirse al checkout directo.
