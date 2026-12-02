// e2e/publish-flow.spec.js
//
// Section 4.1's device-diversity principle, and Section 4.2's chosen
// headless-browser testing strategy, applied directly: the same user
// journey is run once per viewport, not just once at an arbitrary
// default size.
//
// The whole account journey goes through the real UI: register, publish,
// log out, and log back in. No API shortcuts.
import { test, expect, devices } from "@playwright/test";
const viewports = [
    { name: "mobile", viewport: devices["iPhone 13"].viewport
    },
    { name: "desktop", viewport: { width: 1280, height: 800 }
    },
    { name: "tablet", viewport: devices["Galaxy Tab S9"].viewport
    },
];
for (const viewport of viewports) {
    test.describe(`publish flow — ${viewport.name}`, () => {
        test.use({ viewport: viewport.viewport });
        test("a new user can register, publish, log out and log back in", async ({ page }) => {
            // Verification fix: a fixed email/title collides across repeated
            // runs of this suite against the same dev database (no isolated
            // e2e database exists), and re-running the suite accumulates
            // duplicate posts until Playwright's strict-mode element
            // matching breaks. A per-run suffix sidesteps it.
            const runId = Date.now();
            const email = `e2e-${viewport.name}-${runId}@example.com`;
            const displayName = `E2E Tester ${viewport.name} ${runId}`;
            const title = `Hello from ${viewport.name} (${runId})`;

            // Register through the form: success signs in and lands on the feed.
            await page.goto("http://localhost:5173/register");
            await page.getByLabel("Display name").fill(displayName);
            await page.getByLabel("Email").fill(email);
            await page.getByLabel("Password").fill("correcthorse");
            await page.getByRole("button", { name: "Register" }).click();
            await expect(page).toHaveURL("http://localhost:5173/");
            await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();

            // Publish a post.
            await page.getByRole("link", { name: "Write", exact: true }).click();
            await page.getByLabel("Title").fill(title);
            await page.getByLabel("Body").fill("Published end to end.");
            await page.getByRole("button", { name: "Publish" }).click();
            // Verification fix: assert the navigation first, then scope the
            // text check to a real post heading, so a failed publish (which
            // leaves the typed title in the input) can't pass this test.
            await expect(page).toHaveURL("http://localhost:5173/");
            await expect(page.getByRole("heading", { name: title })).toBeVisible();
            const card = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: title }) });
            await expect(card).toContainText(`By ${displayName}`);

            // Log out: the signed-in controls disappear.
            await page.getByRole("button", { name: "Log out" }).click();
            await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
            await expect(page.getByRole("link", { name: "Write", exact: true })).toHaveCount(0);

            // Log back in with the same account.
            await page.getByRole("link", { name: "Log in" }).click();
            await page.getByLabel("Email").fill(email);
            await page.getByLabel("Password").fill("correcthorse");
            await page.getByRole("button", { name: "Log In" }).click();
            await expect(page).toHaveURL("http://localhost:5173/");
            await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();
        });
    });
}

test("a signed-out visitor to /write is sent to /login", async ({ page }) => {
    await page.goto("http://localhost:5173/write");
    await expect(page).toHaveURL("http://localhost:5173/login");
    await expect(page.getByRole("heading", { name: "Log In" })).toBeVisible();
});
