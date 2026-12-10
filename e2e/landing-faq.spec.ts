import { expect, test } from "@playwright/test";

const firstQuestion = "What is BizOS?";
const firstAnswerSnippet = "BizOS is a business operating system";

test.describe("landing FAQ accordion", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#faq", { waitUntil: "networkidle" });
  });

  test("opens first item and shows answer with image", async ({ page }) => {
    const section = page.locator("#faq");
    await expect(section).toBeVisible();

    const trigger = section.getByRole("button", { name: firstQuestion, exact: true });
    await trigger.click();
    await expect(section.getByText(firstAnswerSnippet)).toBeVisible();
    await expect(section.getByRole("img", { name: /business computer/i })).toBeVisible();
  });

  test("single-open accordion closes prior item", async ({ page }) => {
    const section = page.locator("#faq");
    const first = section.getByRole("button", { name: firstQuestion, exact: true });
    const second = section.getByRole("button", {
      name: "Is the questionnaire free?",
      exact: true,
    });

    await first.click();
    await expect(section.getByText(firstAnswerSnippet)).toBeVisible();

    await second.click();
    await expect(section.getByText(/Triage, profile, and path recommendations cost nothing/)).toBeVisible();
    await expect(section.getByText(firstAnswerSnippet)).toBeHidden();
  });

  test("keyboard toggles accordion trigger", async ({ page }) => {
    const trigger = page.getByRole("button", { name: firstQuestion, exact: true });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(firstAnswerSnippet)).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.getByText(firstAnswerSnippet)).toBeHidden();
  });

  test("CTA links to triage", async ({ page }) => {
    const cta = page.locator("#faq").getByRole("link", { name: "Start a BIZ" });
    await expect(cta).toHaveAttribute("href", "/triage");
  });
});