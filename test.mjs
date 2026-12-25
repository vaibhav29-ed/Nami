import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(3500);
  p.on("pageerror", console.error);
  if (!process.env.TEST_URL)
    await p.route("**/*", (route) => {
      let path = decodeURIComponent(new URL(route.request().url()).pathname);
      return route.fulfill({
        path:
          path === "/"
            ? ".next/server/app/index.html"
            : path.startsWith("/_next/")
              ? path.replace("/_next/", ".next/")
              : path === "/icon.svg"
                ? "app/icon.svg"
                : "public" + path,
      });
    });
  await p.goto(process.env.TEST_URL || "http://localhost:3210", {
    waitUntil: "networkidle",
  });
  assert.equal(
    await p.locator(".github-stars").getAttribute("href"),
    "https://github.com/vaibhav29-ed/Nami",
  );
  assert.equal(
    await p.locator(".updates a").getAttribute("href"),
    "https://github.com/vaibhav29-ed/Nami/releases",
  );
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  for (const theme of ["dark", "light"]) {
    const install = p.locator("#install");
    const platform = install.getByRole("combobox");
    await platform.focus();
    assert.equal(await platform.inputValue(), "Windows");
    await p.keyboard.press("Tab");
    const copy = install.getByRole("button");
    if (await copy.isEnabled()) {
      assert.ok(await copy.evaluate(el => el === document.activeElement));
      await p.keyboard.press("Tab");
    } else {
      assert.equal(await install.locator("a").count(), 1);
    }
    assert.equal(await p.evaluate(() => document.activeElement.pathname), "/install.ps1");
    const guide = install.locator("summary");
    await guide.press("Enter");
    assert.ok(await install.locator("details").evaluate(el => el.open));
    await guide.press("Space");
    await p.evaluate(() => window.scrollTo(0, 0));
    for (const width of [1536, 1440, 1024, 768, 390, 360]) {
      await p.setViewportSize({ width, height: width === 1536 ? 735 : 1000 });
      const gaps = await p.evaluate(() => [
        document.body.scrollWidth - innerWidth,
        ...[".window", ".content"].map((s) => {
          let el = document.querySelector(s);
          return el.scrollWidth - el.clientWidth;
        }),
      ]);
      console.log(theme, width, gaps);
      if ([1536, 1440, 360].includes(width))
        await p.screenshot({ path: "node_modules/" + theme + width + ".png" });
      assert.ok(gaps.every((x) => x <= 1));
    }
    await click("Toggle light theme");
  }
  const search = p.locator(".window input").first();
  await search.fill("node");
  assert.equal(await p.locator("tbody tr").count(), 3);
  await search.fill("14280");
  await search.press("Enter");
  await p.locator("dialog").waitFor();
  await p.keyboard.press("Escape");
  await click("Bookmark 3000");
  await click("Bookmarks");
  await click("Stop 3000");
  await click("Confirm stop");
  assert.match(await p.locator(".window .count").innerText(), /5 active/);
  await click("Reset demo");
  await search.press("Control+Shift+p");
  await p.locator("dialog input:focus").waitFor();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await p.getByText("Simulated open · http://localhost:5173").last().waitFor();
  await p.keyboard.press("Escape");
  await click("Port Finder");
  await p.locator(".window input").fill("65536");
  await p.getByText(/Enter a port/).waitFor();
  await click("Menu");
  await p.locator("nav a").first().click();
  await p.locator("#faq summary").first().click();
} finally {
  await browser.close();
}
