import { test, expect } from "@playwright/test";

test("a late refresh cannot undo an allergy edit", async ({
  page,
  request,
}) => {
  const patient = await request.post("/api/patients", {
    data: { name: "Taylor Test", dob: "1991-01-01", allergies: "Old allergy" },
  });
  const path = "/patients/" + (await patient.json()).id;
  const release = Promise.withResolvers<void>();
  try {
    await page.goto(path);
    await page.getByText("Edit profile").click();
    await page.getByLabel("Allergies", { exact: true }).fill("New allergy");
    const started = Promise.withResolvers<void>();
    await page.route("**/api" + path, async (route) => {
      if (route.request().method() !== "GET") return route.continue();
      const response = await route.fetch();
      started.resolve();
      await release.promise;
      await route.fulfill({ response });
    });
    await page.context().setOffline(true);
    await page.context().setOffline(false);
    await started.promise;
    await page.getByText("Save patient").click();
    await expect(page.locator(".summary")).toContainText("New allergy");
    release.resolve();
    await page.unrouteAll({ behavior: "wait" });
    await expect(
      page.locator("dd").filter({ hasText: "New allergy" }),
    ).toBeVisible();
  } finally {
    release.resolve();
    await request.delete("/api" + path);
  }
});

test("a failed deletion stays visible and allows retry", async ({
  page,
  context,
}) => {
  await page.goto("/patients/1");
  const dialog = page.getByRole("dialog");
  const confirm = dialog.getByRole("button", { name: "Delete note" });
  await page.getByRole("button", { name: "Delete note" }).first().click();
  await context.setOffline(true);
  await confirm.click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByText("Cancel")).toBeEnabled();
  await context.setOffline(false);

  const failure = Promise.withResolvers<void>();
  await page.route("**/notes/*", async (route) => {
    await failure.promise;
    await route.fulfill({ status: 503, json: { detail: "Delete failed" } });
  });
  await confirm.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  failure.resolve();
  await expect(dialog.getByRole("alert")).toContainText("Delete failed");
  await expect(confirm).toBeEnabled();
});
