import { test, expect } from "@playwright/test";

test("app shell tabs and dossier/glance", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Journey Folder").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Досье/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Обзор/ })).toBeVisible();

  const demo = page.getByRole("button", { name: "Демо-поездка" });
  if (await demo.isVisible()) {
    await demo.click();
  } else {
    await page.getByRole("button", { name: "Меню поездки" }).click();
    await page.getByRole("menuitem", { name: "Демо-поездка" }).click();
  }

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Демо");

  await page.getByRole("link", { name: /Обзор/ }).click();
  await expect(page).toHaveURL(/glance/);
  await expect(page.getByText(/переезд/i).first()).toBeVisible();
});
