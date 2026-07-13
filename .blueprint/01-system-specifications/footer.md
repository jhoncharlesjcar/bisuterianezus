# Footer

## Estado
Implementado / Operativo (El pie de página editorial con estructuración en tres columnas de enlaces, bloque de contacto directo, iconos de redes y copyright dinámico está completamente funcional).

---

## Objetivo
Resolver la necesidad de proveer enlaces de soporte e información complementaria de segundo nivel de importancia (políticas de privacidad, términos de servicio, políticas de devolución, canales de redes) de forma limpia y consolidada al final de la experiencia de lectura.

---

## Descripción General
El Footer es el pie de página de Nezus. Cuenta con un diseño elegante y espacioso alineado con la filosofía de lujo artesanal. Se divide en tres zonas funcionales: una columna izquierda que detalla la misión de la marca, una columna central que organiza los enlaces a las páginas informativas de soporte y enrutamiento secundario (Nosotros, Tienda, Políticas), y una columna derecha con enlaces a redes sociales y datos de contacto oficiales.

---

## Usuarios
* **Cliente**: Explora los enlaces de soporte, consulta políticas postventa y accede a las redes sociales de la marca.
* **Administrador**: Modifica la información del pie de página y copyright a través de los bloques del CMS.
* **Sistema (Footer)**: Renderiza las columnas estáticas y dinámicas y actualiza el año de copyright de forma automática.

---

## Casos de Uso
* **Navegar a Políticas**: Clicar en enlaces a páginas de políticas (ej. Envíos, Términos y Condiciones).
* **Consultar Datos de Contacto**: Obtener el correo oficial de Nezus (`hola@nezus.com`) y el número telefónico de soporte peruano.
* **Acceder a Redes Sociales**: Navegar a perfiles externos oficiales haciendo clic en los iconos (Instagram, Facebook).
* **Validar Copyright**: Visualizar el registro de copyright corporativo actualizado.

---

## Flujo Funcional
1. Al cargarse el layout principal de la aplicación `app/layout.tsx`, se renderiza el componente `Footer` al final del documento.
2. El componente recupera los valores dinámicos guardados en el CMS (`config.footer`) para renderizar el texto de copyright.
3. El Footer dibuja la maquetación en tres columnas responsivas.
4. El Cliente hace clic en un enlace de redes sociales ➔ se abre en una pestaña nueva con el atributo de seguridad `target="_blank" rel="noopener noreferrer"`.
5. El Cliente hace clic en un enlace de políticas ➔ el router de Next.js procesa la navegación de la ruta local correspondiente de forma instantánea.

---

## Componentes
* **`Footer`** ([components/layout/footer.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/footer.tsx)): Componente integrador del pie de página corporativo.

---

## Hooks
* **`usePathname`**: Recupera la URL actual para ocultar el Footer de forma total cuando el usuario ingresa a los paneles del administrador (`/admin/*`).

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Carga de layout en app/layout.tsx]
                 ↓
[Footer recupera config.footer del CMS]
                 ↓
[Renderiza columnas e inyecta año de copyright actual]
                 ↓ (Cliente clica en enlace secundario)
[Navegación local instantánea o redirección a perfiles sociales]
```

---

## Base de Datos
* **`studio_config`**: Tabla origen. Lee el bloque `footer` para recuperar de forma dinámica textos personalizados de copyright de la marca y enlaces complementarios si se definen en el CMS.

---

## Endpoints
Este módulo no dispone de API endpoints. Las transacciones son enlaces estáticos HTML integrados en la maquetación.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client` (para recuperar textos dinámicos).
* **Módulos que dependen de él**: `RootLayout` ([app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)), que monta el pie de página de forma global.

---

## UX
* **Visuales**: Fondo neutro de alto contraste en línea con el minimalismo visual, espaciados generosos en los bordes superiores e inferiores y transiciones suaves de opacidad al posar el cursor sobre los enlaces.
* **Responsividad**: Columnas apiladas de forma vertical en móviles y distribuidas horizontalmente en pantallas de escritorio.

---

## Accesibilidad
* **Estado actual**: Bueno. Utiliza el elemento estructural semántico `<footer>` y los iconos de redes sociales disponen de descripciones accesibles para tecnologías de lectura de pantalla.

---

## SEO
* **Impacto**: La presencia de enlaces estructurados a páginas de políticas y términos ayuda a los bots de búsqueda a rastrear e indexar estas páginas secundarias indispensables para la legitimidad del dominio.

---

## Rendimiento
* **Optimización**: Al ser un layout global con pocos elementos dinámicos, su renderizado consume recursos mínimos de CPU y red.

---

## Seguridad
* Los enlaces externos de redes sociales implementan de forma estricta los atributos `rel="noopener noreferrer"` para evitar fugas de información o secuestro de pestañas del navegador.

---

## Limitaciones actuales
* La lista de enlaces de soporte está cableada de forma estática en el código del componente, impidiendo que el administrador añada o altere los enlaces a nuevas políticas desde los paneles de Experience Studio de forma interactiva.

---

## Riesgos
* Enlaces rotos si se modifican los nombres de las páginas estáticas sin actualizar el componente Footer en el repositorio.

---

## Oportunidades de mejora
* Integrar un constructor dinámico de columnas de pie de página en los paneles del CMS (Experience Studio).

---

## Archivos relacionados
* `components/layout/footer.tsx`

---

## Dependencias técnicas
* `lucide-react` (iconos sociales)
* `next/link` (enrutador local)

---

## Resumen Ejecutivo
El componente Footer de Nezus estructura con éxito el enrutamiento secundario y la información de contacto corporativa en un pie de página minimalista alineado con el diseño de lujo. Posee una maquetación responsiva correcta y protecciones de seguridad idóneas para enlaces externos. Integrar la parametrización total de sus listas de enlaces en el CMS es la principal oportunidad de optimización del módulo.
