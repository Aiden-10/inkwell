import { randomUUID } from "node:crypto";
import { test, expect, devices } from "@playwright/test";

const appUrl = "http://localhost:5173";
// Registration and login on two viewports use four auth requests.
const viewports = [
    { name: "mobile", viewport: devices["iPhone 13"].viewport },
    { name: "desktop", viewport: { width: 1280, height: 800 } },
];

for (const { name, viewport } of viewports) {
    test.describe(`publish flow — ${name}`, () => {
        test.use({ viewport });

        test("a new user can register, publish, log out and log back in", async ({ page }) => {
            const runId = randomUUID();
            const email = `e2e-${name}-${runId}@example.com`;
            const displayName = `E2E ${name}`;
            const title = `Hello from ${name} (${runId})`;
            const password = "correcthorse";

            await page.goto(appUrl);
            await page.getByRole("link", { name: "Register", exact: true }).click();
            await page.getByLabel("Display name").fill(displayName);
            await page.getByLabel("Email").fill(email);
            await page.getByLabel("Password").fill(password);
            await page.getByRole("button", { name: "Register", exact: true }).click();
            await expect(page).toHaveURL(`${appUrl}/`);
            await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();

            await page.getByRole("link", { name: "Write", exact: true }).click();
            await page.getByLabel("Title").fill(title);
            await page.getByLabel("Body").fill("Published end to end.");
            await page.getByRole("button", { name: "Publish", exact: true }).click();
            await expect(page).toHaveURL(`${appUrl}/`);

            const post = page.getByRole("listitem").filter({ hasText: title });
            await expect(post.getByRole("heading", { name: title })).toBeVisible();
            await expect(post.getByText(`By ${displayName}`, { exact: true })).toBeVisible();
            await expect(post.locator("time")).toBeVisible();

            await page.getByRole("button", { name: "Log out", exact: true }).click();
            await expect(page.getByRole("link", { name: "Log in", exact: true })).toBeVisible();
            await expect(page.getByRole("link", { name: "Write", exact: true })).toHaveCount(0);
            await page.goto(`${appUrl}/write`);
            await expect(page).toHaveURL(`${appUrl}/login`);
            await page.getByLabel("Email").fill(email);
            await page.getByLabel("Password").fill(password);
            await page.getByRole("button", { name: "Log In", exact: true }).click();
            await expect(page).toHaveURL(`${appUrl}/`);
            await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();
        });
    });
}
