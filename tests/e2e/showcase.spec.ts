import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("Quick To-Do adds, edits, completes with persistence", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "New quick to-do" });
  await input.fill("Review release notes");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Review release notes")).toBeVisible();
  await page.getByRole("button", { name: "Review release notes" }).click();
  const editArea = page.getByRole("textbox", { name: "Edit" });
  await editArea.fill("Review the launch notes");
  await editArea.press("Enter");
  await page.getByRole("button", { name: "Mark done" }).click();
  await page.reload();
  await expect(page.getByText("Review the launch notes")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mark not done" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("Scratchpad notebook persists and keyboard tabs work", async ({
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

test("Scratchpad selection toolbar appears for multi-character selection", async ({
  page,
}) => {
  const editor = page.getByRole("textbox", { name: "Scratchpad note" });
  await editor.fill("Alpha beta gamma");
  await editor.focus();
  await page.evaluate(() => {
    const el = document.getElementById("scratch-note");
    if (!(el instanceof HTMLTextAreaElement)) return;
    el.setSelectionRange(0, el.value.length);
    el.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
  });
  await expect(
    page.getByRole("toolbar", { name: "Selection actions" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Quick to-do" }).click();
  await expect(
    page
      .locator(".todo-panel")
      .getByRole("button", { name: "Alpha beta gamma" }),
  ).toBeVisible();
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
  await expect(page.locator("#citation-heading")).toBeVisible();
  await page.getByRole("option", { name: /DOC-04/ }).click();
  await expect(page.getByText("Synthetic", { exact: true })).toBeVisible();
  await expect(page.getByText(/Source: DOC-04/)).toBeVisible();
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
  expect(
    await page.evaluate(() => localStorage.getItem("iow-public-locale")),
  ).toBe("ar");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", { name: "مساحة العمليات الذكية" }),
  ).toBeVisible();
});
