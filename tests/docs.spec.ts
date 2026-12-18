import { expect, test } from "@playwright/test";

test("the API docs lead to working patient reads", async ({ request }) => {
  for (const prefix of ["", "/api"]) {
    for (const path of ["/docs", "/redoc"]) {
      const page = await request.get(prefix + path);
      const schemaPath = (await page.text()).match(
        /(?:url: |spec-url=)["']([^"']+)/,
      )?.[1];
      expect(schemaPath).toBeTruthy();
      const schema = await (await request.get(schemaPath!)).json();
      expect(schema.paths["/patients"].get).toBeTruthy();
      const server = schema.servers?.[0]?.url ?? "/";
      const patients = await request.get(
        new URL("patients", new URL(server.replace(/\/?$/, "/"), page.url()))
          .href,
      );
      expect(patients.status()).toBe(200);
      expect((await patients.json()).total).toBeGreaterThan(0);
    }
  }
});
