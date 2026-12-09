import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const out = new URL("../screenshots/", import.meta.url);
await mkdir(out, { recursive: true });

async function capture(name, { locale, dark = false, mobile = false }) {
  const context = await browser.newContext(
    mobile
      ? { ...devices["Pixel 7"] }
      : { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 },
  );
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4178");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  if (locale === "en") await page.getByRole("button", { name: "EN" }).click();
  if (dark) {
    await page
      .getByRole("button", {
        name: locale === "ar" ? "المظهر: داكن" : "Appearance: Dark",
      })
      .click();
  }
  const taskInput = page.getByRole("textbox", {
    name: locale === "ar" ? "مهمة جديدة" : "New task",
  });
  await taskInput.fill(
    locale === "ar" ? "مراجعة أدلة الإطلاق" : "Review release evidence",
  );
  await page
    .getByRole("button", { name: locale === "ar" ? "إضافة مهمة" : "Add task" })
    .click();
  await page
    .getByRole("textbox", {
      name: locale === "ar" ? "ملاحظة المفكرة" : "Scratchpad note",
    })
    .fill(
      locale === "ar"
        ? "متابعة التسليم\nتأكيد الخطوة التالية"
        : "Delivery follow-up\nConfirm the next step",
    );
  await page.screenshot({ path: new URL(`${name}.png`, out).pathname, fullPage: true });
  await context.close();
}

try {
  await capture("ar-light", { locale: "ar" });
  await capture("ar-dark", { locale: "ar", dark: true });
  await capture("en-light", { locale: "en" });
  await capture("en-dark", { locale: "en", dark: true });
  await capture("en-mobile-390", { locale: "en", mobile: true });
} finally {
  await browser.close();
}
