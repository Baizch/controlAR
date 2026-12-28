import { expect, test } from "@playwright/test";

test("create and update an order, then reload its persisted details", async ({ page }) => {
  await page.goto("/pedidos/nuevo");
  const product = page.getByRole("combobox", { name: "Producto 1" });
  await expect(product).toBeEnabled();
  await product.fill("papel");
  await expect(page.getByRole("option", { name: /Papel higiénico/ })).toBeAttached();
  await product.press("Enter");
  await page.getByRole("spinbutton", { name: "Cantidad 1" }).fill("2");
  await page.getByRole("button", { name: "Guardar pedido" }).click();
  await expect(page).toHaveURL(/\/pedidos\/\d+$/);
  await expect(page.getByText("Papel higiénico", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Editar entrega e importe" }).click();
  await page.getByLabel("Fecha de entrega").fill("29022028");
  await page.getByLabel("Importe final (ARS)").fill("1250.50");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByRole("button", { name: "Editar entrega e importe" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Papel higiénico", { exact: true })).toBeVisible();
  await expect(page.getByText("2 unidades").first()).toBeVisible();
  await expect(page.getByText("29-02-2028")).toBeVisible();
  await expect(page.getByText(/1\.250,50/)).toBeVisible();
  await expect(page.getByText("Confirmado", { exact: true })).toBeVisible();
});
