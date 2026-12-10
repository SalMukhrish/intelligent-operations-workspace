import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "Quick To-Do" }),
  ).toBeVisible();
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
  await page.getByRole("option", { name: /DOC-04/ }).scrollIntoViewIfNeeded();
  await page.getByRole("option", { name: /DOC-04/ }).click();
  await expect(page.getByText("Synthetic", { exact: true })).toBeVisible();
  await expect(page.getByText(/Source: DOC-04/)).toBeVisible();
});

test("Quick To-Do keep-visible, convert, trash restore, and end-of-day review", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "New quick to-do" });
  await input.fill("Carry this item");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Keep visible tomorrow" }).click();
  await expect(
    page.getByRole("button", { name: "Stop carrying forward" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "More actions" }).first().click();
  await page.getByRole("menuitem", { name: "Convert to task" }).click();
  await page.getByRole("tab", { name: "Tasks" }).click();
  await expect(page.getByText("Carry this item")).toBeVisible();

  await input.fill("Trash then restore");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page
    .locator(".todo-panel")
    .getByRole("button", { name: "Delete" })
    .first()
    .click();
  await page.getByRole("button", { name: "Move to trash" }).click();
  await page.getByRole("button", { name: /Trash/ }).click();
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText("Trash then restore")).toBeVisible();
});

test("Scratchpad table, bullets, review, captures, and focus view", async ({
  page,
}) => {
  await page.getByRole("tab", { name: "Bullets" }).click();
  const bullets = page.getByRole("textbox", { name: "Scratchpad note" });
  await bullets.fill("First idea");
  await expect(bullets).toHaveValue(/^- /);
  await bullets.press("Enter");
  await expect(bullets).toHaveValue(/- First idea\n- /);

  await page.getByRole("tab", { name: "Table" }).click();
  await page.getByRole("button", { name: "Add row" }).click();
  await page.getByRole("button", { name: "Add column" }).click();
  await expect(page.getByText(/4×4/)).toBeVisible();

  await page.getByRole("tab", { name: "Notebook" }).click();
  const editor = page.getByRole("textbox", { name: "Scratchpad note" });
  await editor.fill("# Handoff\nImplement release notes");
  await expect(page.getByRole("navigation", { name: "Outline" })).toBeVisible();
  await page.getByRole("button", { name: "Review notes" }).click();
  await expect(
    page.getByRole("heading", { name: "Scratchpad review" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Send to captures" }).click();
  await expect(page.getByRole("heading", { name: "Captures" })).toBeVisible();
  await page
    .getByRole("button", { name: "Open focus view" })
    .scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Open focus view" }).click();
  await expect(page.getByText("Scratchpad focus")).toBeVisible();
  await page.reload();
  await page.getByRole("tab", { name: "Notebook" }).click();
  await expect(
    page.getByRole("textbox", { name: "Scratchpad note" }),
  ).toHaveValue("# Handoff\nImplement release notes");
});

test("Scratchpad context, split panes, tasks, and table edits persist", async ({
  page,
}) => {
  await page.getByLabel("Workspace context").selectOption("ctx-delivery");
  await expect(page.locator(".scratch-context .local-pill")).toHaveText(
    "Product Delivery",
  );
  await page.reload();
  await expect(page.getByLabel("Workspace context")).toHaveValue(
    "ctx-delivery",
  );

  await page.getByRole("tab", { name: "Tasks" }).click();
  await page.getByPlaceholder("Add task").fill("Confirm delivery notes");
  await page.getByRole("button", { name: "+", exact: true }).click();
  await expect(page.getByText("Confirm delivery notes")).toBeVisible();

  await page.getByRole("tab", { name: "Split" }).click();
  await expect(page.getByLabel("Top pane")).toBeVisible();
  await expect(page.getByLabel("Bottom pane")).toBeVisible();

  await page.getByRole("tab", { name: "Table" }).click();
  const cell = page.locator(".scratch-table tbody input").first();
  await cell.fill("Owner");
  await page.reload();
  await page.getByRole("tab", { name: "Table" }).click();
  await expect(page.locator(".scratch-table tbody input").first()).toHaveValue(
    "Owner",
  );
});

test("Quick To-Do clears completed items after persistence", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "New quick to-do" });
  await input.fill("Archive finished note");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Mark done" }).click();
  await page.getByRole("button", { name: "Clear completed" }).click();
  await expect(page.getByText("Archive finished note")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Archive finished note")).toHaveCount(0);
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
