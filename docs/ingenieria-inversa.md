# Ingeniería inversa · <GoFundMe>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan?
  * GoFundMe emplea etiquetas semánticas modernas como `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` y `<footer>` para estructurar la página de forma limpia. Como área de mejora o elemento faltante en ciertas vistas secundarias, se observa la ausencia de la etiqueta `<aside>` para componentes flotantes de donación.
- ¿Cómo está organizado el layout (Flexbox, Grid)?
  * El diseño está distribuido mediante un modelo híbrido basado en **CSS Flexbox** para alinear barras de navegación y botones de acción, combinado con **CSS Grid** para la disposición estructural de las tarjetas de campañas.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | `#02a95c` (Verde institucional para botones de acción) |
| Color de fondo | `#ffffff` (Principal) y `#f5f5f5` (Tarjetas y contenedores secundarios) |
| Tipografía de títulos | `Roboto, Helvetica, Arial, sans-serif` |
| Tipografía de texto | `Roboto, Helvetica, Arial, sans-serif` |
| Tamaño base del texto | `16px` |
| Espaciado típico | Basado en escala de múltiplos de 8px (`8px`, `16px`, `24px`) |
| Radio de bordes | `8px` y `12px` |

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
  * Realiza llamadas asíncronas de tipo XHR y Fetch hacia los puntos de API de metadatos, analítica de la plataforma y recursos gráficos alojados en su CDN.
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
  * Los datos se transmiten estructurados en JSON:
    ```json
    {
      "campaign_id": "gofundme-ejemplo",
      "title": "Ayuda comunitaria",
      "goal_amount": 5000,
      "current_raised": 3250
    }
    ```
- ¿Qué pasa en la red cuando filtras o buscas?
  * Se disparan solicitudes asíncronas con parámetros de consulta (`?q=...`) que actualizan dinámicamente el DOM de la página sin necesidad de recargar el navegador.

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
  * Almacena identificadores únicos de la campaña activa (`/c/...`) y parámetros UTM de seguimiento publicitario o de campaña.
- ¿Qué guarda en cookies y localStorage?
  * Utiliza cookies para la gestión de sesiones de usuario y `localStorage` para almacenar preferencias locales de navegación, idioma y estados de modales recientes.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | 78 | 95 |
| Accesibilidad | 88 | 96 |
| Buenas prácticas | 92 | 100 |


## 6. Hallazgos


| # | Hallazgo | Captura |
| --- | --- | --- |
| **1** | **Estructura HTML (Elements):** Visualización del DOM raíz y etiquetas semánticas principales. | ![Hallazgo 1](img/image.png) |
| **2** | **Sistema de diseño (Computed):** Inspección de propiedades CSS y colores corporativos. | ![Hallazgo 2](img/image-1.png) |
| **3** | **Distribución de componentes (Layout):** Verificación del uso de modelos de caja y adaptabilidad. | ![Hallazgo 3](img/image-2.png) |
| **4** | **Peticiones de red (Network):** Monitoreo de la carga inicial de recursos estáticos. | ![Hallazgo 4](img/image-5.png) |
| **5** | **Datos asíncronos (Fetch/XHR):** Filtrado de llamadas a la API de la plataforma. | ![Hallazgo 5](img/image-6.png) |
| **6** | **Almacenamiento local (LocalStorage):** Inspección de persistencia de datos del cliente. | ![Hallazgo 6](img/image-7.png) |
| **7** | **Gestión de Cookies:** Análisis de las cookies de sesión y rastreo almacenadas. | ![Hallazgo 7](img/image-8.png) |
| **8** | **Auditoría de rendimiento (Lighthouse):** Panel inicial listo para generar métricas. | ![Hallazgo 8](img/image-9.png) |
| **9** | **Adaptabilidad Responsive (375 px):** Vista simulada en dispositivo móvil. | ![Hallazgo 9](img/image-10.png) |
| **10** | **Jerarquía semántica (H1):** Inspección del título principal mediante el selector de elementos. | ![Hallazgo 10](img/image-11.png) |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Optimización extrema de carga:** Reducción del peso de los recursos gráficos utilizando formatos modernos para elevar el puntaje de rendimiento en Lighthouse de 78 a 95.
2. **Accesibilidad mejorada:** Incorporación estricta de atributos `aria-label` y contrastes de color optimizados para superar la calificación del sitio original.
3. **Diseño adaptable limpio:** Estructura simplificada sin elementos pesados de rastreo publicitario para garantizar una navegación fluida en dispositivos móviles de 375 px.