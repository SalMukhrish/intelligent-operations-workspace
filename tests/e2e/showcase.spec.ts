import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("Quick To-Do adds, edits, completes and restores tasks", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "New task" });
  await input.fill("Review release notes");
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByText("Review release notes")).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  await page
    .getByRole("textbox", { name: "Edit" })
    .fill("Review the launch notes");
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Mark complete" }).click();
  await page.reload();
  await expect(page.getByText("Review the launch notes")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mark incomplete" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("Scratchpad mode content persists and keyboard tabs work", async ({
  page,
}) => {
  await page.getByRole("tab", { name: "Notebook" }).click();
  const editor = page.getByRole("textbox", { name: "Scratchpad note" });
  await editor.fill("Outline the handoff");
  await page.getByRole("tab", { name: "Lined" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Bullets" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.getByRole("tab", { name: "Notebook" }).click();
  await expect(editor).toHaveValue("Outline the handoff");
  await page.reload();
  await page.getByRole("tab", { name: "Notebook" }).click();
  await expect(
    page.getByRole("textbox", { name: "Scratchpad note" }),
  ).toHaveValue("Outline the handoff");
});

test("Arabic and English update document direction and copy", async ({
  page,
}) => {
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(
    page.getByRole("heading", { name: "Quick To-Do" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "عربي" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", { name: "المهام السريعة" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("theme control switches the document color scheme", async ({ page }) => {
  await page.getByRole("button", { name: "Appearance: Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Appearance: Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("unnamed English greeting uses Hi and rotates every three seconds", async ({
  page,
}) => {
  const bubble = page.getByRole("button", { name: "Pause greeting rotation" });
  await expect(bubble).toHaveText("Hi");
  await page.waitForTimeout(3200);
  await expect(
    page.getByRole("button", { name: "Pause greeting rotation" }),
  ).toHaveText("Let's review your priorities.");
});

test("reduced motion keeps the greeting fixed; typing pauses it", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const bubble = page.getByRole("button", { name: "Pause greeting rotation" });
  await expect(bubble).toHaveText("Hi");
  await page.waitForTimeout(3200);
  await expect(bubble).toHaveText("Hi");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("textbox", { name: "New task" }).focus();
  await page.waitForTimeout(3200);
  await expect(
    page.getByRole("button", { name: "Pause greeting rotation" }),
  ).toHaveText("Hi");
});

test("390px viewport has no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("Knowledge citations switch excerpts and status labels", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Knowledge citations" }),
  ).toBeVisible();
  await page.getByRole("option", { name: /DOC-04/ }).click();
  await expect(page.getByText("Synthetic", { exact: true })).toBeVisible();
  await expect(page.getByText(/Source: DOC-04/)).toBeVisible();
});

test("Model authorization presents authorized and catalog states", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Model authorization" }),
  ).toBeVisible();
  await expect(page.getByText("Authorized").first()).toBeVisible();
  await page.getByRole("option", { name: /OpenAI/ }).click();
  await expect(
    page.getByText(
      "Catalog row for transparency. Not connected to a live inference path in this showcase.",
    ),
  ).toBeVisible();
});

test("first visit defaults to English and restores saved Arabic preference", async ({
  page,
}) => {
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(
    page.getByRole("heading", { name: "Intelligent Operations Workspace" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "عربي" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  expect(await page.evaluate(() => localStorage.getItem("iow-public-locale"))).toBe(
    "ar",
  );

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", { name: "مساحة العمليات الذكية" }),
  ).toBeVisible();
});
