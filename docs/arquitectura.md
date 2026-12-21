# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto (Latido Social)**, no con qué tecnología está hecho. Cada carpeta de primer nivel es una
**funcionalidad del negocio**, y cada funcionalidad contiene todo lo suyo: modelo, SQL, API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *campañas*, *donaciones*, *usuarios*, no
> *controllers*, *models*, *services*.

## Estructura

```
src/
├── campaigns/                  ← Gestión de campañas humanitarias (listado, detalle, creación)
│   ├── campaign.model.ts       tipos + validación Zod (meta, recaudado, categoría, estado)
│   ├── campaign.repository.ts  SQL escrito a mano y parametrizado
│   ├── campaign.routes.ts      endpoints HTTP (/api/campaigns)
│   ├── campaign.api.ts         llamadas del frontend a esos endpoints
│   └── campaign.view.ts        pantalla y manejo del DOM
├── donations/                  ← Registro y seguimiento de aportes económicos
│   ├── donation.model.ts       tipos + validación Zod de aportes
│   ├── donation.repository.ts  SQL parametrizado para insertar y listar donaciones
│   ├── donation.routes.ts      endpoints HTTP (/api/donations)
│   ├── donation.api.ts         peticiones HTTP desde el formulario de donación
│   └── donation.view.ts        vista e interacción del formulario de aporte
├── users/                      ← Gestión de usuarios (organizadores y donantes)
│   ├── user.model.ts           tipos + validación Zod de perfiles
│   ├── user.repository.ts      SQL parametrizado de usuarios
│   ├── user.routes.ts          endpoints HTTP (/api/users)
│   ├── user.api.ts             llamadas del frontend
│   └── user.view.ts            pantalla de gestión de usuario
├── shared/                     ← lo técnico y reutilizable, sin reglas de ningún negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/             estructuras de datos: pila, lista, cola, tabla hash
│   └── algorithms/             algoritmos: ordenamiento, búsqueda, benchmark
└── app/                        ← arranque: conecta las funcionalidades
    ├── server.ts               arranca la API y maneja las señales (SIGINT, SIGTERM)
    ├── create-app.ts           monta las rutas de campaigns, donations y users
    └── web/                    pantallas de Latido Social (index.html, campana.html, crear.html, main.ts, styles.css)
```

## Cómo se ve en un producto real

Ejemplo, proyecto 32 · *Recaudación de Fondos*:

```
src/
├── campaigns/     listado de casos, creación de campañas, detalles y categorías
├── donations/     registro de aportes monetarios y tracking de fondos
├── users/         perfiles de organizadores, donantes y administradores
├── volunteers/    gestión de voluntarios y postulación a jornadas
├── reports/       reporte de transparencia y métricas de impacto con gráficos
├── auth/          inicio de sesión y control de accesos por roles
├── shared/        utilidades de infraestructura y base de datos
└── app/           servidor Express, montaje de rutas y SPA frontend
```

Sin leer una línea de código se sabe que es una plataforma social y humanitaria. Con capas técnicas
(controllers/, models/, services/) podría ser cualquier cosa.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`campaigns`, `donations`, `users`) | La estructura cuenta qué hace el producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`… | Repartirían una funcionalidad en cinco lugares |
| `shared/` no importa nada de ninguna funcionalidad | Lo compartido no puede depender del negocio |
| Las funcionalidades no importan nada de `app/` | `app/` conecta las funcionalidades, no al revés |
| Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio | Así el acoplamiento se ve y se controla |
| Las migraciones viven en `db/migrations/` | PostgreSQL necesita un único orden de migraciones |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada `npm test` y en la CI. Si alguien crea
`src/controllers/`, la CI queda en rojo.

## Cómo agregar una funcionalidad nueva

1.Crea la carpeta de dominio en src/ (por ejemplo, src/volunteers/).

2.volunteer.model.ts: Define los tipos de TypeScript y las validaciones con Zod.

3.Crea la migración en db/migrations/00N_<nombre>.sql con las tablas de tu base de datos.

4.volunteer.repository.ts: Escribe las consultas SQL parametrizadas conectadas al pool de la base de datos.

5.volunteer.routes.ts: Crea los endpoints con Express (validando con Zod y llamando al repositorio) y móntalos en src/app/create-app.ts utilizando app.use('/api/volunteers', …).

6.volunteer.api.ts y volunteer.view.ts: Crea el cliente HTTP para el frontend y la vista manipulando el DOM. Asegúrate de importar y arrancar la vista en src/app/web/main.ts.

Pruebas: Escribe las pruebas de integración en tests/integration/volunteers.api.test.ts.

## Diagrama


![Estructura](img/Estructura.png)
```

Actualiza esta sección con las funcionalidades de tu producto (historia H2.1).
