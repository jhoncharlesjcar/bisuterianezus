# Estándares Técnicos (Technical Standards)

Este documento define las directrices y estándares de ingeniería aplicados en el proyecto Nezus. Su objetivo es asegurar un código uniforme, auto-explicativo y alineado con los mejores estándares de calidad de la industria.

---

## 1. Estándares Generales de Programación

* **Legibilidad**: El código debe escribirse pensando en que será leído y mantenido por otros ingenieros en el futuro. Se priorizan los nombres de variables y funciones explícitos sobre la brevedad o trucos de código complejos.
* **Preservación de Comentarios**: Se deben mantener siempre los comentarios de negocio existentes en el código que no guarden relación directa con los cambios que se estén realizando.
* **Baja Complejidad Ciclomática**: Las funciones y controladores deben ser pequeños. Si una función supera las 30 líneas de lógica o incluye múltiples niveles de anidamiento de bucles y condicionales, debe ser refactorizada y dividida en sub-funciones auxiliares.

---

## 2. Convenciones de Nomenclatura (Naming Conventions)

### 2.1 Archivos y Directorios
* **Componentes Visuales**: Nombres en formato PascalCase (ej. `CartSheet.tsx`, `FeaturedGrid.tsx`).
* **Hooks de Comportamiento**: Prefijo `use` seguido de camelCase (ej. `useHeaderScroll.ts`, `usePriceFilter.ts`).
* **Controladores API y Utilidades**: Nombres en formato kebab-case (ej. `validate-coupon.ts`, `format-currency.ts`).
* **Hojas de Estilo**: kebab-case (ej. `main-layout.css`).

### 2.2 Variables, Constantes y Métodos en Código
* **Variables y Funciones locales**: Formato camelCase (ej. `totalPrice`, `calculateShippingCost()`).
* **Valores Constantes Globales**: Mayúsculas sostenidas separadas por guión bajo (ej. `FREE_SHIPPING_THRESHOLD`, `DEFAULT_THEME_COLOR`).
* **Interfaces y Tipos de Datos (TS)**: PascalCase, evitando el uso del prefijo 'I' (ej. `Product`, `OrderDetails`).

---

## 3. Estándares de TypeScript (TS Usage)

* **Tipado Estricto Obligatorio**: Se prohíbe terminantemente el uso del tipo genérico `any`. Todo parámetro de función, valor de retorno de API y estado de componente debe declarar su esquema o tipo de dato de forma explícita.
* **Seguridad ante Nulos**: Emplear encadenamiento opcional (`?.`) y operadores de fusión nula (`??`) de manera preferente para evitar excepciones de lectura sobre variables no inicializadas.
* **Tipos de Solo Lectura (Readonly)**: Los listados de configuraciones estáticas y arrays de opciones de menús deben declararse con el modificador `as const` para asegurar su inmutabilidad en tiempo de ejecución.

---

## 4. Estructura Interna de Archivos de Vistas

Cada archivo de vista de componente visual debe organizarse siguiendo un orden estricto de secciones:

1. **Importaciones (Imports)**: Primero librerías del sistema, luego componentes compartidos y utilidades, y finalmente estilos o activos locales.
2. **Definición de Interfaces**: Interfaces de propiedades (Props) exclusivas del archivo.
3. **Componente Principal**: Declaración de la función de componente.
4. **Estados y Hooks**: Declaración de variables de estado y llamadas a hooks de comportamiento en la franja superior.
5. **Funciones de Orquestación locales**: Funciones de control de eventos.
6. **Estructura HTML (Render)**: Retorno estructurado de la vista.

---

## 5. Control de Calidad y Formateo Automatizado

* **Consistencia de Estilo**: Todo el código debe formatearse de forma automática bajo un estándar común de espaciados (indentación de 2 espacios, comillas simples para cadenas de texto de código, punto y coma obligatorio al cierre de sentencias).
* **Limpieza de Código Muerto**: Se prohíbe dejar variables declaradas sin uso, importaciones huérfanas o bloques de código comentados inactivos en los archivos consolidados en el servidor.
