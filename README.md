# controlAR

## Qué problema resuelve

Este proyecto satisface la necesidad de un comercio del barrio de mejorar la forma en que llevan el control de inventario, saber que productos requieren reposición, tener a mano la fecha de llegada de los camiones con los productos y el valor final a pagar en la entrega. Además, les da la posibilidad de copiar el pedido armado en formato de texto para enviarlo al proveedor por WhatsApp.

## Cómo levantarlo

Usar Node.js `26.15.1` (indicado en [`.nvmrc`](.nvmrc)) y pnpm `12.30.1` (fijado en [`package.json`](package.json)). Desde la raíz del repositorio:

```bash
pnpm install
pnpm start
```

`pnpm start` compila primero el paquete compartido y luego ejecuta su compilador en modo observación junto con el frontend en <http://localhost:5173> y la API en <http://localhost:3000/health>. Se puede comprobar la API con `curl -f http://localhost:3000/health`.

Para verificar el proyecto, ejecutar `pnpm typecheck` y `pnpm build`.

## Alcance del MVP

## Decisiones importantes

## Uso de IA

Usé **OpenAI Codex** para evaluar trade-offs, generar la estructura inicial del monorepo, escribir el código de la aplicación y también para maquetar diseños de la UI tomando como base la biblioteca de componentes Ant Design y la fuente Inter.

### Ejemplo de corrección a lo propuesto

Al solicitar que genere la estructura inicial del proyecto como monorepo usando pnpm como package manager,
Codex propuso activar el bloqueo del lockfile en el archivo `.npmrc`. Después de verificar la documentación y ejemplos actuales, concluí que esa configuración era incompatible con versiones mas modernas, como la versión `12.30.1` que estamos usando. Lo que hice fue eliminar esas configuraciones junto con el archivo `.npmrc` y verificar que `pnpm-workspace.yaml` esté correcto ya que, por defecto pnpm tiene activada la flag `preferFrozenLockfile` que cumple el propósito de seguridad que me preocupaba.
