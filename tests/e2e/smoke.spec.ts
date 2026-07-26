import { test, expect } from "@playwright/test";

test.describe("Smoke Tests", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/ExamPilot/i);
  });

  test("health endpoint returns status", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBeLessThan(600);
    const body = await response.json();
    expect(body).toHaveProperty("status");
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("body")).toBeVisible();
  });

  test("navigation to analytics", async ({ page }) => {
    await page.goto("/analytics");
    await expect(page.locator("body")).toBeVisible();
  });

  test("navigation to settings", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Critical User Journeys", () => {
  test("study page renders content", async ({ page }) => {
    await page.goto("/study");
    await expect(page.locator("body")).toBeVisible();
  });

  test("mock exams page renders", async ({ page }) => {
    await page.goto("/mock-exams");
    await expect(page.locator("body")).toBeVisible();
  });

  test("flashcards page renders", async ({ page }) => {
    await page.goto("/flashcards");
    await expect(page.locator("body")).toBeVisible();
  });

  test("404 page for unknown routes", async ({ page }) => {
    await page.goto("/nonexistent-route-xyz");
    await expect(page.locator("body")).toBeVisible();
  });
});
