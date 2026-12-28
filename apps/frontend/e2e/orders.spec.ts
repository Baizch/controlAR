import { expect, test } from "@playwright/test";

test("a failed delivery PATCH rolls back the visible details and status, then retries the same input", async ({ page }) => {
  const order = {
    id: 7,
    fecha_entrega: null,
    valor_final: null,
    items: [{ producto_id: 1, nombre: "Azúcar", presentacion: "1 kg", cantidad: 2 }],
  };
  const requested = Promise.withResolvers<void>();
  const failResponse = Promise.withResolvers<void>();
  const delivery = { fecha_entrega: "29-02-2028", valor_final: "1250.50" };
  let patches = 0;

  await page.route("**/api/orders/7", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: order });
    expect(route.request().method()).toBe("PATCH");
    expect(route.request().postDataJSON()).toEqual(delivery);
    if (++patches === 1) {
      requested.resolve();
      await failResponse.promise;
      return route.fulfill({ status: 500 });
    }
    return route.fulfill({ json: { ...order, ...delivery } });
  });

  try {
    await page.goto("/pedidos/7");
    await expect(page.getByRole("heading", { name: "Pedido #007" })).toBeVisible();
    await expect(page.getByText("Por confirmar", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Editar entrega e importe" }).press("Enter");
    const date = page.getByLabel("Fecha de entrega");
    const amount = page.getByLabel("Importe final (ARS)");
    await date.pressSequentially("31x042028");
    await expect(date).toHaveValue("31/04/2028");
    for (const invalid of ["0", "-1000"]) {
      await amount.fill(invalid);
      await page.getByRole("button", { name: "Guardar cambios" }).press("Enter");
      await expect(date).toHaveAccessibleDescription("Ingresá una fecha de entrega válida.");
      await expect(amount).toHaveAccessibleDescription("El importe final debe ser mayor a 0.");
    }
    expect(patches).toBe(0);
    await date.fill("29022028");
    await amount.fill(delivery.valor_final);
    await page.getByRole("button", { name: "Guardar cambios" }).press("Enter");
    await requested.promise;
    await expect(page.getByText("Confirmado", { exact: true })).toBeVisible();
    await expect(page.getByText(delivery.fecha_entrega, { exact: true })).toBeVisible();
    await expect(page.locator(".order-facts dd").nth(1)).toHaveText(/1\.250,50/);

    failResponse.resolve();
    await expect(page.getByRole("alert")).toContainText("Se restauraron los valores anteriores.");
    await expect(page.getByText("Sin fecha", { exact: true })).toBeVisible();
    await expect(page.getByText("Sin importe", { exact: true })).toBeVisible();
    await expect(page.getByText("Por confirmar", { exact: true })).toBeVisible();
    await expect(date).toHaveValue("29/02/2028");
    await expect(page.getByLabel("Importe final (ARS)")).toHaveValue(delivery.valor_final);
    await page.getByRole("button", { name: "Reintentar" }).press("Enter");
    await expect(page.getByRole("button", { name: "Editar entrega e importe" })).toBeVisible();
    await expect(page.getByText("Confirmado", { exact: true })).toBeVisible();
    expect(patches).toBe(2);
  } finally {
    failResponse.resolve();
  }
});
