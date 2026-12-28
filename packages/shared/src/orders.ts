import { z } from "zod";

const maxInteger = 2_147_483_647;
const quantityError = "La cantidad debe ser un número entero mayor a 0.";

const orderItemsSchema = z.array(z.object({
  producto_id: z.int({ error: "Seleccioná un producto de la lista." }).min(1).max(maxInteger),
  cantidad: z.int({ error: quantityError })
    .min(1, { error: quantityError })
    .max(maxInteger, { error: quantityError }),
})).min(1, { error: "Seleccioná al menos un producto de la lista." }).superRefine((items, context) => {
  const seen = new Set<number>();
  items.forEach(({ producto_id }, index) => {
    if (seen.has(producto_id)) {
      context.addIssue({
        code: "custom",
        path: [index, "producto_id"],
        message: "El producto ya está incluido en el pedido.",
      });
    }
    seen.add(producto_id);
  });
});

export const createOrderSchema = z.object({ items: orderItemsSchema });

const isoDate = z.iso.date();
const deliveryDateError = "Ingresá una fecha de entrega válida.";
const deliveryDateSchema = z.string({ error: deliveryDateError }).refine((value) => {
  if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) return false;
  const iso = value.split("-").reverse().join("-");
  return !iso.startsWith("0000-") && isoDate.safeParse(iso).success;
}, { error: deliveryDateError });

export const updateOrderDeliverySchema = z.object({
  fecha_entrega: deliveryDateSchema,
  valor_final: z.string().regex(
    /^[+-]?0*\d{1,10}(?:\.\d{1,2})?$/,
    "El valor final debe ser un decimal con hasta 10 dígitos enteros y 2 decimales.",
  ).refine((amount) => Number(amount) > 0, "El importe final debe ser mayor a 0."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderDeliveryInput = z.infer<typeof updateOrderDeliverySchema>;

export const updateOrderSchema = z.object({
  items: orderItemsSchema.optional(),
  fecha_entrega: updateOrderDeliverySchema.shape.fecha_entrega.nullable().optional(),
  valor_final: updateOrderDeliverySchema.shape.valor_final.nullable().optional(),
}).superRefine(({ items, fecha_entrega, valor_final }, context) => {
  if ((fecha_entrega === undefined) !== (valor_final === undefined)) {
    context.addIssue({
      code: "custom",
      path: [fecha_entrega === undefined ? "fecha_entrega" : "valor_final"],
      message: "La fecha de entrega y el valor final deben enviarse juntos.",
    });
  } else if (items === undefined && fecha_entrega === undefined) {
    context.addIssue({ code: "custom", message: "El pedido debe incluir al menos un cambio." });
  }
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
