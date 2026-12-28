import { expect, test } from "@playwright/test";
import type { Route } from "@playwright/test";

const productsUrl = "**/api/products?*";

function sendProduct(route: Route, nombre: string, page = 1, total = 1, categoria = "almacen") {
  return route.fulfill({
    json: { items: [{ id: 1, nombre, categoria, presentacion: "1 kg" }], page, pageSize: 10, total },
  });
}

test("a shared URL, refresh and browser history restore the applied filters and page", async ({ page }) => {
  const requests: string[] = [];
  await page.route(productsUrl, (route) => {
    const params = new URL(route.request().url()).searchParams;
    const q = params.get("q") ?? "";
    const category = params.get("category") ?? "almacen";
    const current = Number(params.get("page") ?? 1);
    requests.push(`${q}/${category}/${current}`);
    return sendProduct(route, `${q} · ${category} · página ${current}`, current, 22, category);
  });

  const search = page.getByRole("textbox", { name: "Buscar producto" });
  const category = page.getByRole("combobox", { name: "Categoría" });
  const original = page.getByText("arroz · almacen · página 2");
  await page.goto("/?q=arroz&category=almacen&page=2");
  await expect(page).toHaveURL(/\/catalogo\?q=arroz&category=almacen&page=2$/);
  await expect(search).toHaveValue("arroz");
  await expect(page.getByText("Almacén", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Página 2", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(original).toBeVisible();
  await page.reload();
  await expect(original).toBeVisible();

  await category.focus();
  await category.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Higiene" })).toBeAttached();
  await category.press("ArrowDown");
  await category.press("Enter");
  await search.press("Enter");
  await expect(page.getByText("arroz · bebidas · página 1")).toBeVisible();
  expect(requests.at(-1)).toBe("arroz/bebidas/1");

  await page.getByRole("button", { name: "Página 2", exact: true }).press("Enter");
  await expect(page.getByText("arroz · bebidas · página 2")).toBeVisible();
  expect(requests.at(-1)).toBe("arroz/bebidas/2");
  await page.goBack();
  await expect(page.getByText("arroz · bebidas · página 1")).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue("arroz");
  await expect(original).toBeVisible();
  await expect(page.getByRole("button", { name: "Página 2", exact: true })).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(page.getByText("arroz · bebidas · página 1")).toBeVisible();
});

test("a late response from the first search cannot replace the second search", async ({ page }) => {
  const firstRequested = Promise.withResolvers<void>();
  const releaseFirst = Promise.withResolvers<void>();
  await page.route(productsUrl, async (route) => {
    switch (new URL(route.request().url()).searchParams.get("q")) {
      case "arroz":
        firstRequested.resolve();
        await releaseFirst.promise;
        return sendProduct(route, "Arroz demorado");
      case "yerba":
        return sendProduct(route, "Yerba más reciente");
      default:
        return sendProduct(route, "Producto inicial");
    }
  });

  await page.goto("/catalogo");
  await expect(page.getByText("Producto inicial")).toBeVisible();
  const search = page.getByRole("textbox", { name: "Buscar producto" });
  await search.fill("arroz");
  await search.press("Enter");
  try {
    await firstRequested.promise;
    await expect(page.getByRole("status")).toHaveText("Cargando productos…");
    await search.fill("yerba");
    await page.getByRole("button", { name: "Buscar", exact: true }).click();
    await expect(page.getByText("Yerba más reciente")).toBeVisible();

    const firstFinished = page.waitForEvent("requestfinished", {
      predicate: (request) => new URL(request.url()).searchParams.get("q") === "arroz",
    });
    releaseFirst.resolve();
    await firstFinished;
    await page.evaluate("new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))");
    await expect(page.getByText("Yerba más reciente")).toBeVisible();
    await expect(page.getByText("Arroz demorado")).toHaveCount(0);
  } finally {
    releaseFirst.resolve();
  }
});

test("retry keeps the current URL and shows an empty result after recovery", async ({ page }) => {
  let retryRequests = 0;
  let recovering = false;
  await page.route(productsUrl, (route) => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.get("q")).toBe("inexistente");
    expect(params.get("category")).toBe("limpieza");
    expect(params.get("page")).toBe("2");
    if (!recovering) return route.fulfill({ status: 503 });
    retryRequests++;
    return route.fulfill({ json: { items: [], page: 2, pageSize: 10, total: 0 } });
  });
  await page.goto("/catalogo?q=inexistente&category=limpieza&page=2");
  await expect(page.getByRole("alert")).toHaveText("No se pudo cargar el catálogo.");
  recovering = true;
  await page.getByRole("button", { name: "Reintentar" }).press("Enter");
  await expect(page.getByText("No se encontraron productos.")).toBeVisible();
  expect(retryRequests).toBe(1);
});
