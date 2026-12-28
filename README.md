# controlAR

## Qué problema resuelve

Este proyecto satisface la necesidad de un comercio del barrio de mejorar la forma en que llevan el control de inventario, saber que productos requieren reposición, tener a mano la fecha de llegada de los camiones con los productos y el valor final a pagar en la entrega. Además, les da la posibilidad de copiar el pedido armado en formato de texto para enviarlo al proveedor por WhatsApp.

## Cómo levantarlo

Antes de empezar, instalar Docker con Compose v2, iniciar Docker e instalar Node.js `26.15.1` con npm. Instalar la versión de pnpm fijada en [`package.json`](package.json) y comprobar que el comando muestra `12.30.1`:

```bash
npm install --global pnpm@12.30.1
pnpm --version
```

Desde la raíz del repositorio, preparar y levantar el frontend, la API y PostgreSQL por primera vez:

```bash
pnpm start:build
```

Este comando construye las imágenes de la aplicación, obtiene la imagen de PostgreSQL si hace falta y levanta el entorno. Volver a ejecutarlo después de cambiar el código o las dependencias para reconstruir las imágenes.

En los siguientes arranques, usar las imágenes existentes:

```bash
pnpm start
```

`pnpm start` inicia los servicios sin construir ni descargar imágenes. Si falta alguna imagen, ejecutar `pnpm start:build`.

El frontend queda en <http://localhost:5173> y la API en <http://localhost:3000/health>. Los contenedores usan Node.js 26.15.1 y PostgreSQL 19.0. Compose espera a que PostgreSQL acepte conexiones antes de iniciar la API y a que la API esté lista antes de iniciar el frontend.

Dentro de Compose, PostgreSQL está disponible en `db:5432`. Desde la máquina local, se puede usar cualquier cliente compatible con PostgreSQL con el host `127.0.0.1`, el puerto `5432`, la base `controlar`, el usuario `controlar` y la contraseña local `controlar_local`. Si se definió `DB_PORT` en `.env`, usar ese puerto en el cliente.

Para comprobar que PostgreSQL responde:

```bash
pnpm db:check
```

Cuando PostgreSQL está listo, el backend aplica las migraciones versionadas de Prisma y carga 30 productos iniciales. Para volver a ejecutar la carga con el entorno en marcha, usar `pnpm db:seed`. La clave única por nombre y presentación evita duplicados y la carga conserva los pedidos existentes.

Si los puertos locales ya están ocupados, se pueden definir `FRONTEND_PORT`, `API_PORT` y `DB_PORT` en un archivo `.env` en la raíz antes de ejecutar Compose.

Para detener el entorno:

```bash
pnpm stop
```

`pnpm stop` conserva los datos en el volumen `postgres-data`. Las dependencias de la aplicación se instalan durante la compilación de la imagen.

## Manual de usuario

Las instrucciones para consultar el catálogo y trabajar con pedidos están en el [manual de usuario](MANUAL.md).

## Pruebas de punta a punta

Con Docker en ejecución, ejecutar toda la suite desde la raíz:

```bash
pnpm test:e2e
```

El comando ejecuta las pruebas de interfaz con respuestas controladas y la prueba de creación y edición de un pedido con la API y PostgreSQL reales. Para esta última, crea un proyecto Docker temporal con su propia base de datos y elimina sus contenedores y volumen al terminar. La prueba recarga el detalle y comprueba que los cambios siguen guardados. El contenedor incluye Chromium.

### Cómo reproducir un fallo al guardar la entrega

Para ejecutar la prueba de rollback, usar `pnpm test:e2e orders.spec.ts`.

La prueba demora el primer `PATCH` hasta que la pantalla muestra la fecha, el importe y el estado nuevos. Luego devuelve HTTP 500 y comprueba que se restauran los datos anteriores, que el formulario conserva lo escrito y que **Reintentar** vuelve a enviar los mismos valores.

## Alcance del MVP

ControlAR permite consultar un catálogo de productos para reponer, buscar por nombre y filtrar por categoría. Los resultados se muestran de a 10 productos por página.

Desde **Pedidos** se puede crear un pedido seleccionando productos y cantidades, consultar los pedidos guardados y abrir sus detalles. Cada pedido se puede copiar como texto para enviarlo por WhatsApp, modificar tanto sus productos como cantidades y completar con la fecha de entrega e importe final. La fecha se ingresa con formato día, mes y año.

Para una etapa posterior queda la opción de borrar pedidos. Por ahora, un pedido se puede corregir mediante la edición de sus productos y cantidades.

## Decisiones importantes

- El repositorio reúne frontend, backend y un paquete compartido en un monorepo administrado con pnpm. La organización por funcionalidades mantiene juntas las piezas de catálogo y pedidos.
- El frontend usa React, TypeScript en modo estricto, Vite y Ant Design. La API usa Node.js, TypeScript en modo estricto y Fastify.
- Las validaciones Zod de pedidos se exportan desde `@controlar/shared` y se ejecutan tanto en el formulario como en la API.
- Prisma conecta la API con PostgreSQL. Las migraciones preparan la base y la carga inicial incorpora 30 productos. En una base nueva no hay pedidos.
- Docker Compose inicia frontend, API y base de datos con un comando. Un volumen conserva los datos entre reinicios.
- El catálogo filtra en la base de datos y devuelve hasta 10 productos por página. La búsqueda por nombre ignora mayúsculas, minúsculas y tildes. Los filtros y la página se guardan en la URL.
- Al guardar la entrega, la interfaz muestra los cambios de inmediato. Si la solicitud falla, restaura los valores anteriores y permite reintentar.

## Puntos del núcleo

| Punto del núcleo                         | Dónde se demuestra                                                                                                                                                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript en modo estricto              | [Configuración base](tsconfig.base.json), [frontend](apps/frontend/tsconfig.app.json) y [backend](apps/backend/tsconfig.json). Ejecutar `pnpm typecheck`.                                                                                                        |
| Validación compartida                    | [Esquemas de pedidos](packages/shared/src/orders.ts), [formulario](apps/frontend/src/features/orders/OrderItemsForm.tsx) y [rutas de la API](apps/backend/src/features/orders/routes.ts).                                                                        |
| Actualización optimista y rollback       | [Detalle del pedido](apps/frontend/src/features/orders/OrderDetailView.tsx) y [prueba de rollback](apps/frontend/e2e/orders.spec.ts).                                                                                                                                |
| URL compartible y navegación hacia atrás | [Vista del catálogo](apps/frontend/src/features/catalog/CatalogView.tsx) y prueba de URL e historial en [catalog.spec.ts](apps/frontend/e2e/catalog.spec.ts).                                                                                                    |
| Respuestas de búsqueda fuera de orden    | Prueba `Una búsqueda o filtro que descarta respuestas viejas` en [catalog.spec.ts](apps/frontend/e2e/catalog.spec.ts).                                                                                                                                           |
| Estados de carga, error y vacío          | [Catálogo](apps/frontend/src/features/catalog/CatalogView.tsx) y [vistas de pedidos](apps/frontend/src/features/orders/OrderDetailView.tsx).                                                                                                                         |
| Teclado y accesibilidad                  | Etiquetas en el [formulario de pedido](apps/frontend/src/features/orders/OrderItemsForm.tsx) y [estilos de foco](apps/frontend/src/styles.css). Los controles se pueden recorrer con Tab y activar con el teclado.                                               |
| Inicio y prueba de punta a punta         | `pnpm start:build` crea la primer build del proyecto. `pnpm start` inicia la aplicación sin necesidad de generar otra build. `pnpm test:e2e` ejecuta las pruebas, incluida la [creación y edición con base de datos real](apps/frontend/e2e/order-flow.spec.ts). |

## Uso de IA

Usé **OpenAI Codex** para evaluar trade-offs, generar la estructura inicial del monorepo, escribir el código de la aplicación y también para maquetar diseños de la UI tomando como base la biblioteca de componentes Ant Design y la fuente Inter.

### Ejemplo de corrección a lo propuesto

Al solicitar que genere la estructura inicial del proyecto como monorepo usando pnpm como package manager,
Codex propuso activar el bloqueo del lockfile en el archivo `.npmrc`. Después de verificar la documentación y ejemplos actuales, concluí que esa configuración era incompatible con versiones mas modernas, como la versión `12.30.1` que estamos usando. Lo que hice fue eliminar esas configuraciones junto con el archivo `.npmrc` y verificar que `pnpm-workspace.yaml` esté correcto ya que, por defecto pnpm tiene activada la flag `preferFrozenLockfile` que cumple el propósito de seguridad que me preocupaba.
