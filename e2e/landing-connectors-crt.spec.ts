import { expect, test } from "@playwright/test";

test.describe("connectors orbit CRT", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  test("orbit glass shows bizOS and the hero line stays put", async ({ page }) => {
    const heading = page.getByRole("heading", { name: /Your tools, wired into your biz/i });
    await heading.scrollIntoViewIfNeeded();

    const metrics = await page.evaluate(() => {
      const planet = document.querySelector(".connectors-orbit-planet");
      const frame = planet?.querySelector(".landing-computer-mark__frame");
      const img = frame?.querySelector("img");
      const term = planet?.querySelector(".connectors-orbit-crt");
      const cursor = term?.querySelector(".hero-crt-terminal__cursor");
      const h1 = document.querySelector(".hero-overlap-brand");
      const heroTerm = document.querySelector(".hero-overlap-hex .hero-crt-terminal");
      if (!planet || !frame || !img || !term || !cursor || !h1 || !heroTerm) {
        return { ok: false as const, reason: "missing orbit crt or hero line" };
      }

      const fb = frame.getBoundingClientRect();
      const ib = img.getBoundingClientRect();
      const pb = planet.getBoundingClientRect();
      const cb = cursor.getBoundingClientRect();
      const glass = {
        left: fb.left + (47 / 419) * fb.width,
        top: fb.top + (60 / 480) * fb.height,
        right: fb.left + ((47 + 239) / 419) * fb.width,
        bottom: fb.top + ((60 + 207) / 480) * fb.height,
      };
      const range = document.createRange();
      range.selectNodeContents(term);
      const ink = range.getBoundingClientRect();
      const termStyle = getComputedStyle(term);
      const cursorStyle = getComputedStyle(cursor);
      const heroStyle = getComputedStyle(heroTerm);

      return {
        ok: true as const,
        text: (term.textContent ?? "").replace(/\s/g, ""),
        heroText: (heroTerm.textContent ?? "").replace(/\s/g, ""),
        h1: h1.textContent,
        aria: term.getAttribute("aria-hidden"),
        termCount: document.querySelectorAll(".connectors-orbit-crt").length,
        screenWash: planet.querySelector(".landing-computer-mark__screen") != null,
        nodes: document.querySelectorAll(".connectors-orbit-node").length,
        guide: document.querySelectorAll(".connectors-orbit-guide").length,
        termFamily: termStyle.fontFamily,
        heroFamily: heroStyle.fontFamily,
        h1Family: getComputedStyle(h1).fontFamily,
        textAlign: termStyle.textAlign,
        bg: termStyle.backgroundColor,
        color: termStyle.color,
        weight: termStyle.fontWeight,
        timing: cursorStyle.animationTimingFunction,
        duration: cursorStyle.animationDuration,
        animation: cursorStyle.animationName,
        planetWidth: pb.width,
        expectedPlanetWidth:
          window.innerWidth >= 1024
            ? 5.875 * 16
            : window.innerWidth >= 768
              ? 5.25 * 16
              : window.innerWidth >= 640
                ? 4.625 * 16
                : 4.125 * 16,
        frameMatchesImage:
          Math.abs(fb.width - ib.width) < 1 && Math.abs(fb.height - ib.height) < 1,
        insetLeft: ink.left - glass.left,
        insetRight: glass.right - ink.right,
        insetTop: ink.top - glass.top,
        insetBottom: glass.bottom - ink.bottom,
        cursorInGlass:
          cb.left >= glass.left - 0.5 &&
          cb.right <= glass.right + 0.5 &&
          cb.top >= glass.top - 0.5 &&
          cb.bottom <= glass.bottom + 0.5,
      };
    });

    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;
    expect(metrics.text).toBe("bizOS");
    expect(metrics.heroText).toBe("bizOS");
    expect(metrics.h1).toBe("BizOS");
    expect(metrics.aria).toBe("true");
    expect(metrics.termCount).toBe(1);
    expect(metrics.screenWash).toBe(false);
    expect(metrics.nodes).toBe(11);
    expect(metrics.guide).toBe(1);
    expect(metrics.termFamily.toLowerCase()).toContain("vt323");
    expect(metrics.heroFamily.toLowerCase()).toContain("vt323");
    expect(metrics.h1Family.toLowerCase()).not.toContain("vt323");
    expect(metrics.textAlign).toBe("left");
    expect(metrics.bg).toBe("rgba(0, 0, 0, 0)");
    expect(metrics.weight).toBe("400");
    expect(metrics.duration).toBe("1s");
    expect(metrics.timing).toContain("steps");
    expect(metrics.animation).toBe("hero-crt-cursor-blink");
    expect(metrics.color).toBe("rgb(61, 255, 110)");
    expect(Math.abs(metrics.planetWidth - metrics.expectedPlanetWidth)).toBeLessThan(2);
    expect(metrics.frameMatchesImage).toBe(true);
    expect(metrics.cursorInGlass).toBe(true);
    expect(metrics.insetLeft).toBeGreaterThan(0.5);
    expect(metrics.insetRight).toBeGreaterThan(0.5);
    expect(metrics.insetTop).toBeGreaterThan(0.5);
    expect(metrics.insetBottom).toBeGreaterThan(1);
  });

  test("other computers do not get the orbit CRT line", async ({ page }) => {
    await expect(page.locator(".how-step-hex-solo .connectors-orbit-crt")).toHaveCount(0);
    await expect(page.locator(".founding-team-cluster .connectors-orbit-crt")).toHaveCount(0);
    await expect(page.locator(".operational-flow-lockup .connectors-orbit-crt")).toHaveCount(0);
    await expect(page.locator(".hero-overlap-hex .connectors-orbit-crt")).toHaveCount(0);
  });

  test("reduced motion leaves the orbit cursor solid", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    const heading = page.getByRole("heading", { name: /Your tools, wired into your biz/i });
    await heading.scrollIntoViewIfNeeded();
    const cursor = page.locator(".connectors-orbit-crt .hero-crt-terminal__cursor");
    await expect(cursor).toHaveCSS("animation-name", "none");
    await expect(cursor).toHaveCSS("opacity", "1");
  });
});
