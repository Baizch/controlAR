export const productCategoryLabels = {
  almacen: "Almacén",
  bebidas: "Bebidas",
  higiene: "Higiene",
  limpieza: "Limpieza",
} as const;

export type ProductCategory = keyof typeof productCategoryLabels;
