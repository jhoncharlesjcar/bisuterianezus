# Patrones Arquitectónicos del Proyecto (02-architectural-patterns.md)

Este playbook describe los estándares y patrones arquitectónicos específicos que la IA debe respetar e implementar de forma consistente al añadir o modificar código en **Nezus Bisutería**.

---

## 1. Patrones de Frontend y Next.js

### 1.1 Server Components (RSC) vs Client Components
* **Regla General**: Todos los componentes en Nezus son Server Components (RSC) por defecto para acelerar el renderizado en servidor y optimizar el SEO.
* **Uso de `"use client"`**: Solo se admite declarar directivas de cliente para:
  * Componentes interactivos que consumen hooks de estado (`useState`, `useEffect`, `useContext`).
  * Formularios dinámicos (Checkout, Editores del CMS).
  * Componentes de animación con gatillos de JS (GSAP ScrollTriggers).
* *Queda estrictamente prohibido inyectar `"use client"` en layouts globales o componentes contenedores que no requieran interactividad.*

### 1.2 Zustand Store para CMS (Experience Studio)
* **Patrón de Estado**: El estado del editor visual del CMS se administra de forma centralizada en el Zustand Store con soporte de inmutabilidad y middlewares de historial.
* **Separación de Lógica**: La interfaz del Host de administración manipula las acciones de Zustand (`updateState`, `undo`, `redo`), mientras que el canvas del iframe se limita a escuchar los payloads JSON a través del puente de mensajería seguro.

---

## 2. Patrones de Base de Datos y Backend

### 2.1 Transacciones de Stock y Rollbacks
* **Atomicidad**: Toda API de backend que registre compras o altere stock de joyas debe implementarse dentro de bloques transaccionales relacionales atómicos (`BEGIN`, `COMMIT`, `ROLLBACK`).
* **Triggers PostgreSQL**: Las reducciones físicas de stock de joyas y los logs de existencias se delegan de forma autónoma a triggers lógicos configurados directamente en la base de datos Supabase, evitando race conditions del lado de la aplicación.

### 2.2 Row Level Security (RLS)
* **Seguridad en Supabase**: Cualquier nueva tabla creada debe contar de forma inmediata con políticas RLS activas. Las consultas del storefront público de clientes deben ejecutarse bajo roles restringidos, limitando el token administrativo (Service Role Key) únicamente para validaciones transaccionales blindadas del backend.

---

## 3. Guías de Estilo CSS HSL Dinámicos

* **Variables Cromáticas**: Toda la colorización de Nezus opera utilizando custom properties CSS de tipo HSL (Tonalidad, Saturación, Luminosidad).
* **Edición en Caliente**: La IA debe emplear Tailwind CSS referenciando variables (`bg-background`, `text-primary`) que apunten a estas propiedades dinámicas, permitiendo cambiar temas visuales completos al inyectar nuevos valores en la raíz del DOM.
