import { test, expect } from "@playwright/test";
test("direct links, duplicate names, keyboard search and return", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View patients" }).click();
  const search = page.getByLabel("Search patients");
  await search.fill("Maya");
  await expect(page.locator(".row.identity, .row .identity")).toHaveCount(7);
  await expect(search).toBeFocused();
  await search.fill("Maya Chen");
  await expect(page.locator("a.row")).toHaveCount(2);
  await page.locator("a.row").filter({ hasText: "#103" }).click();
  await page.reload();
  await expect(page.getByText("Eczema", { exact: true })).toBeVisible();
  await page.getByText("All patients").click();
  await expect(search).toHaveValue("Maya Chen");
  await page.getByText("Filters", { exact: true }).click();
  await page.getByLabel("Condition", { exact: true }).fill("Asthma");
  await page.getByText("Apply", { exact: true }).click();
  await expect(page.locator("a.row")).toHaveCount(1);
  await page.goto("/missing");
  await expect(page.getByText("Page not found")).toBeVisible();
});
test("save a profile, recover a draft, reconcile the summary", async ({
  page,
  request,
}) => {
  await page.goto("/patients");
  await page.getByText("Add patient").click();
  await page.getByLabel(/Full name/).fill("Taylor Example");
  await page.getByLabel(/Date of birth/).fill("1992-01-19");
  await page.route("**/api/patients", (r) => r.abort(), { times: 1 });
  await page.getByText("Save patient").click();
  await expect(page.getByText(/Connection lost/)).toBeVisible();
  await page.getByText("Save patient").click();
  await page.waitForURL(/patients\/\d+$/);
  const path = new URL(page.url()).pathname;
  try {
    await page.getByText("Edit profile").click();
    await page.getByLabel("Allergies", { exact: true }).fill("Demo allergy");
    await page.getByText("Save patient").click();
    await expect(page.locator(".summary")).toContainText("Demo allergy");
    await page.getByText("Add note").click();
    const note = page.getByRole("textbox", { name: "Note", exact: true });
    await expect(note).toBeFocused();
    await page.keyboard.type("Call returned");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Follow up tomorrow");
    await expect(note).toHaveValue("Call returned\nFollow up tomorrow");
    await page.keyboard.press("Meta+Enter");
    await expect(note).toBeHidden();
    await expect(page.locator(".summary")).toContainText(
      "Call returned Follow up tomorrow",
    );
    await page.getByText("Delete note", { exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Delete note" })
      .click();
    await expect(page.locator(".summary")).toContainText("No notes recorded");
    await page.reload();
    await expect(page.locator(".summary")).toContainText("No notes recorded");
  } finally {
    await request.delete("/api" + path);
  }
});
test("virtual rows, pagination and narrow layouts", async ({ page }) => {
  await page.goto("/patients?size=100");
  const scroller = page.getByRole("region", { name: "Scrollable patients" });
  await expect(scroller).toBeVisible();
  await expect.poll(() => page.locator("a.row").count()).toBeLessThan(100);
  await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(page.locator("a.row").last()).toBeInViewport();
  await page.getByLabel("Next page").click();
  await expect(page.getByText("101–120 of 120")).toBeVisible();
  for (const width of [390, 900, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/patients", "/patients/1"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBe(0);
    }
  }
  await page.getByLabel("Dark theme").click();
  await page.reload();
  await expect(page.getByLabel("Light theme")).toBeVisible();
});
