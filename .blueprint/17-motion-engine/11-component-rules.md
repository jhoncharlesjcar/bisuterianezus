# REGLAS DE ANIMACIÓN PARA COMPONENTES DE REACT

Para evitar la fragmentación del código y asegurar el rendimiento general de Nezus, todos los componentes del frontend deben seguir reglas estrictas respecto a la declaración de animaciones.

---

## 1. Aislamiento y Centralización
* **Prohibidas las Animaciones Custom CSS:** Ningún componente React puede declarar reglas `@keyframes` personalizadas o transiciones de larga duración (`transition: all 2s`) directas en hojas de estilo o clases CSS utilitarias ajenas al motor.
* **Consumo del Motion Engine:** Toda animación interactiva basada en scroll o tiempo debe registrarse mediante la API del motor utilizando los hooks públicos (`useNezusTimeline`, `useNezusTrigger`).

---

## 2. Coordinación y Ciclo de Vida
* **Control del Estado React:** Las animaciones no deben interferir con el ciclo de renderizado de React. Evitar disparar re-renders innecesarios en base a la posición de scroll a menos que sea estrictamente necesario para la lógica de visualización de overlays.
* **Limpieza Obligatoria:** Todo componente que registre un timeline o un trigger de scroll debe retornar la función de limpieza correspondiente al desmontarse para asegurar que el motor libere los recursos en memoria.
  ```jsx
  // Ejemplo correcto
  useEffect(() => {
    const anim = NezusMotionEngine.register(ref.current, config);
    return () => anim.destroy();
  }, []);
  ```

---

## 3. Comportamiento en el Experience Studio
* **Aislamiento en Previsualizaciones:** Cuando un componente se renderice dentro del editor del Studio, el motor detectará el estado `isStudioPreview: true` y desactivará los efectos de scroll complejas, permitiendo al administrador previsualizar los elementos de forma interactiva y fluida.
