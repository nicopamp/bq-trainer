import { test, expect } from "@playwright/test";

test.describe("Home screen", () => {
  test("loads and shows Acts heatmap @smoke", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByRole("heading", { name: "Acts" })).toBeVisible();
    await expect(page.getByText("Mastery · by verse")).toBeVisible();
    // aside is display:none on mobile — use the heatmap link in main content
    await expect(page.getByRole("link", { name: /^Ch\. 1 / })).toBeVisible();
  });

  test("streak chip is visible", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("days")).toBeVisible();
  });

  test("nav tabs are present", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByRole("link", { name: "Drill" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Progress" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
  });

  test("chapter link navigates to chapter detail @smoke", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("link", { name: /^Ch\. 1 / }).click();
    await expect(page).toHaveURL(/\/chapter\/1/);
    // Use exact: true to avoid matching the "Drill chapter 1" button
    await expect(page.getByText("Chapter 1", { exact: true })).toBeVisible();
  });
});
