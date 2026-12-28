# Manual de usuario de ControlAR

ControlAR ayuda a un comercio a consultar productos para reponer y preparar pedidos. Permite guardar pedidos, corregir productos y cantidades, copiar el detalle para enviarlo por WhatsApp y registrar la fecha de entrega y el importe final.

Las imágenes muestran un ejemplo con productos y pedidos de prueba. Los datos que veas dependerán de los pedidos guardados en tu instalación.

## Cómo entrar

Con la aplicación iniciada en la computadora, abrí un navegador y entrá a [http://localhost:5173](http://localhost:5173). Si alguien preparó la aplicación con otra dirección o puerto, pedile esa dirección.

Al entrar verás el **Catálogo**. En la barra superior podés cambiar entre **Catálogo** y **Pedidos**.

![Pantalla del catálogo con productos, filtros y paginación](docs/manual/01-catalogo.png)

## Buscar productos en el catálogo

1. En **Buscar producto**, escribí el nombre o una parte del nombre.
2. Si querés limitar los resultados, elegí una opción en **Categoría**. Para buscar en todas las categorías, elegí **Todas**.
3. Seleccioná **Buscar** o presioná Enter.
4. Si hay varias páginas, usá los números al pie de la tabla para recorrerlas.
5. Para volver al catálogo completo, borrá el texto de búsqueda, elegí **Todas** y seleccioná **Buscar**.

La búsqueda encuentra nombres con o sin tildes y sin distinguir mayúsculas de minúsculas. Podés copiar la dirección del navegador para compartir la búsqueda, la categoría y la página que estás viendo.

![Catálogo filtrado por la palabra yerba](docs/manual/02-busqueda.png)

## Crear un pedido

1. Entrá en **Pedidos** desde la barra superior y elegí **Nuevo pedido**.
2. En **Producto**, escribí para buscar y elegí una opción de la lista. El nombre aparece junto con su presentación.
3. Ingresá una **Cantidad** entera mayor que cero.
4. Para agregar otro producto, seleccioná **Agregar otro producto** y completá la nueva fila. Para quitar una fila, elegí **Quitar** junto a ella.
5. Revisá en **Resumen** la cantidad de productos y de unidades.
6. Seleccioná **Guardar pedido**. Se abrirá el detalle del pedido creado.

![Formulario de nuevo pedido con dos productos](docs/manual/03-nuevo-pedido.png)

Un pedido nuevo aparece **Por confirmar** y todavía no tiene fecha de entrega ni importe final.

![Detalle de un pedido pendiente con sus productos](docs/manual/04-detalle-pedido.png)

## Consultar y copiar un pedido

1. Entrá en **Pedidos** para ver la lista guardada.
2. Seleccioná el nombre de un pedido o **Abrir** para ver su detalle.
3. En el detalle, elegí **Copiar para WhatsApp**. Aparecerá el mensaje **Pedido copiado para WhatsApp.**
4. Abrí la conversación de WhatsApp que corresponda, pegá el texto copiado y enviá el mensaje.

![Confirmación de que el pedido fue copiado](docs/manual/05-copiar.png)

En la lista podés consultar la fecha, el importe y el estado de cada pedido.

![Lista de pedidos guardados](docs/manual/09-lista-pedidos.png)

## Corregir productos o cantidades

1. Abrí el pedido desde **Pedidos**.
2. Seleccioná **Editar productos**.
3. Cambiá las cantidades o los productos seleccionados. También podés usar **Agregar otro producto** o **Quitar**.
4. Revisá el resumen y seleccioná **Guardar productos**. Para salir sin guardar, elegí **Cancelar**.

![Edición de los productos y cantidades del pedido](docs/manual/06-editar-productos.png)

## Registrar entrega e importe

1. Abrí el pedido y seleccioná **Editar entrega e importe**.
2. En **Fecha de entrega**, escribí el día, mes y año con números. Las barras se agregan mientras escribís. Por ejemplo, 15012027 se muestra como 15/01/2027.
3. En **Importe final (ARS)**, ingresá un importe mayor que cero. Podés usar hasta dos decimales.
4. Seleccioná **Guardar cambios**. Si preferís salir sin guardar, elegí **Cancelar**.

![Formulario de fecha de entrega e importe final](docs/manual/07-entrega.png)

Cuando ambos datos están guardados, el pedido muestra **Confirmado**. Para modificarlos, volvé a seleccionar **Editar entrega e importe**.

![Pedido confirmado con fecha e importe guardados](docs/manual/08-confirmado.png)

## Problemas frecuentes

- **No encuentro un producto.** Revisá el nombre y la categoría. Probá con una parte del nombre o elegí **Todas** y volvé a buscar.
- **La aplicación pide seleccionar un producto.** Elegí al menos un producto de la lista antes de guardar. Si agregaste una fila que no necesitás, usá **Quitar**.
- **La cantidad no es válida.** Ingresá un número entero mayor que cero, por ejemplo 1 o 2. Cada producto puede aparecer una sola vez en el pedido.
- **La fecha o el importe no son válidos.** Comprobá que la fecha exista y escribila con día, mes y año. Ingresá un importe mayor que cero, con hasta dos decimales, y completá ambos campos.
- **No se puede cargar el catálogo o un pedido.** Seleccioná **Reintentar** si aparece ese botón. Si el problema continúa, pedí a quien administra la aplicación que compruebe que está iniciada.
- **No se pudieron guardar los cambios de entrega.** La pantalla restaura los valores anteriores y conserva lo que escribiste. Seleccioná **Reintentar** para volver a guardar.
- **No se pudo copiar el pedido.** Volvé a seleccionar **Copiar para WhatsApp**. Si el navegador pide permiso para copiar, concedelo y reintentá.
- **Aparece «El pedido no existe».** Volvé a **Pedidos** y abrilo desde la lista.
- **La página no abre.** Comprobá la dirección y pedí a quien administra la aplicación que verifique que esté iniciada.
