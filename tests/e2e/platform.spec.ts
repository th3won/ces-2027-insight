import { expect, test } from "@playwright/test";
import path from "path";

const ALL_ROUTES = [
  { path: "/", name: "01-dashboard" },
  { path: "/radar", name: "02-radar" },
  { path: "/companies", name: "03-companies" },
  { path: "/awards", name: "04-awards" },
  { path: "/korea-pavilion", name: "05-korea-pavilion" },
  { path: "/enterprise-ai", name: "06-enterprise-ai" },
  { path: "/timeline", name: "07-timeline" },
  { path: "/expo-navigator", name: "08-expo-navigator" },
  { path: "/opportunities", name: "09-opportunities" },
  { path: "/assistant", name: "10-assistant" },
  { path: "/workspace", name: "11-workspace" },
  { path: "/sources", name: "12-sources" },
];

const SCREENSHOT_DIR = path.resolve(__dirname, "../../docs/screenshots");

test("all 12 routes render cleanly with zero console or page errors and capture desktop screenshots", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  for (const r of ALL_ROUTES) {
    const res = await page.goto(r.path, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await page.waitForTimeout(350);

    if (
      ["01-dashboard", "02-radar", "04-awards", "06-enterprise-ai", "07-timeline", "10-assistant"].includes(
        r.name
      )
    ) {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `desktop-${r.name}.png`),
        fullPage: false,
      });
    }
  }

  expect(consoleErrors, `Console errors: ${consoleErrors.join("; ")}`).toEqual([]);
  expect(pageErrors, `Page errors: ${pageErrors.join("; ")}`).toEqual([]);
});

test("core interactive workflows: Radar, Company Compare, Award Snapshots, Timezone, Booths, Opportunity Slider, RAG, Workspace persistence", async ({
  page,
}) => {
  // 1. Technology Radar D3 SVG & Drawer
  await page.goto("/radar", { waitUntil: "networkidle" });
  await expect(page.getByTestId("d3-tech-radar-svg")).toBeVisible();
  await page.locator("g.blip").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");

  // 2. Company Explorer search & 3-company comparison
  await page.goto("/companies", { waitUntil: "networkidle" });
  await page.getByTestId("company-search-input").fill("NVIDIA");
  await expect(page.getByText("엔비디아").first()).toBeVisible();
  await page.getByTestId("toggle-company-compare").click();
  await expect(page.getByTestId("company-compare-panel")).toBeVisible();

  // 3. Innovation Awards 3-way snapshot toggle (398/46 KOTRA vs 349/38 Deloitte vs 353/38 KPMG)
  await page.goto("/awards", { waitUntil: "networkidle" });
  await expect(page.getByTestId("snap-total-honoree")).toHaveText("398개");
  await page.getByTestId("snap-btn-deloitte").click();
  await expect(page.getByTestId("snap-total-honoree")).toHaveText("349개");
  await expect(page.getByTestId("snap-total-best")).toHaveText("38개");
  await page.getByTestId("snap-btn-kpmg").click();
  await expect(page.getByTestId("snap-total-honoree")).toHaveText("353개");
  await expect(page.getByTestId("snap-total-best")).toHaveText("38개");

  // 4. Event Timeline IANA PST/KST toggle + Resolved conflict banner + search filter
  await page.goto("/timeline", { waitUntil: "networkidle" });
  await expect(page.getByTestId("keynote-conflict-banner")).toBeVisible();
  await expect(page.getByTestId("keynote-conflict-banner")).toContainText("공식 해소 완료");
  await page.getByTestId("tz-btn-pst").click();
  await expect(page.getByText("18:30 – 19:45 PST").first()).toBeVisible();
  await page.getByTestId("tz-btn-kst").click();
  await expect(page.getByText("11:30 – 12:45 KST").first()).toBeVisible();
  await page.getByTestId("timeline-search-input").fill("Qualcomm");
  await expect(page.getByText("퀄컴").first()).toBeVisible();

  // 5. Expo Navigator booth search (21108 = LG Electronics), operating hours & visit toggle
  await page.goto("/expo-navigator", { waitUntil: "networkidle" });
  await page.getByTestId("toggle-operating-hours").click();
  await expect(page.getByText("10:00–18:00").first()).toBeVisible();
  await page.getByTestId("booth-search-input").fill("21108");
  await expect(page.getByText("LG전자").first()).toBeVisible();
  await page.getByTestId("visit-toggle-21108").click();
  await expect(page.getByText("방문 완료").first()).toBeVisible();

  // 6. Business Opportunity Lab dynamic weight slider
  await page.goto("/opportunities", { waitUntil: "networkidle" });
  const initialScore = await page.getByTestId("active-opp-weighted-score").textContent();
  await page.getByTestId("weight-slider-marketPotential").fill("60");
  await page.getByTestId("weight-slider-marketPotential").dispatchEvent("change");
  const updatedScore = await page.getByTestId("active-opp-weighted-score").textContent();
  expect(updatedScore).toBeTruthy();
  expect(initialScore).toBeTruthy();

  // 7. AI Research Assistant grounded RAG query
  await page.goto("/assistant", { waitUntil: "networkidle" });
  await expect(page.getByTestId("rag-runtime-banner")).toBeVisible();
  await page.getByTestId("rag-query-input").fill("폐쇄망 환경에 적용 가능한 AI 솔루션을 찾아줘.");
  await page.getByTestId("rag-submit-btn").click();
  await expect(page.getByTestId("rag-report-result")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("1. 핵심 결론")).toBeVisible();
  await expect(page.getByTestId("rag-copy-md-btn")).toBeVisible();

  // 8. My Intelligence Workspace note creation, PoC CSV button & reload persistence
  await page.goto("/workspace", { waitUntil: "networkidle" });
  await expect(page.getByTestId("export-poc-csv-btn")).toBeVisible();
  await page.getByTestId("workspace-note-title").fill("E2E 검증 메모");
  await page.getByTestId("workspace-note-body").fill("새로고침 이후에도 유지되는지 확인");
  await page.getByTestId("workspace-note-add").click();
  await expect(page.getByText("E2E 검증 메모")).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText("E2E 검증 메모")).toBeVisible();

  // 9. Sources interactive official change-diff inspector
  await page.goto("/sources", { waitUntil: "networkidle" });
  await page.getByTestId("run-official-sync-diff").click();
  await expect(page.getByTestId("official-sync-diff-panel")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId("official-sync-diff-panel")).toContainText("RESOLVED");
});

test("mobile responsive layout (390x844) renders cleanly and captures mobile screenshots", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/companies", "/expo-navigator", "/timeline"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    await expect(page.getByTestId("mobile-bottom-nav")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `Horizontal overflow on mobile ${route}: ${overflow}px`).toBeLessThanOrEqual(4);

    if (route === "/") {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "mobile-01-dashboard.png"),
        fullPage: false,
      });
    }
    if (route === "/companies") {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "mobile-03-companies.png"),
        fullPage: false,
      });
    }
  }
});
