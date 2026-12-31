// Measures how a few pages load on a slow phone, under the same conditions each time: npm run lab -- <file.csv>
// A lab number shows whether a change made things slower. It says nothing about real visitors.
// Conditions: last build from a local server, 390 x 844, CPU slowed 4 times, 1.6 Mbit/s down, 150 ms delay, empty cache,
// middle value of five loads.
import { writeFileSync } from "node:fs";
import { launch, share } from "./browser.mjs";
import { serve } from "./serve.mjs";

const out = process.argv[2];
const pages = process.argv.slice(3).length ? process.argv.slice(3) : ["/", "/freelance-ai-engineer/", "/voice-ai-agents/", "/ai-automation/", "/ai-mvp-development/", "/projects/vani/", "/projects/smriti/", "/de/ki-automatisierung/"];
const { address, close } = await serve();
const browser = await launch();
const rows = [];
await share(browser, pages, async (tab, path) => {
  const runs = [];
  for (let i = 0; i < 5; i++) {
    let bytes = 0, requests = 0;
    tab.seen.watch = (method, p) => {
      if (method === "Network.loadingFinished") (bytes += p.encodedDataLength, requests++);
    };
    await tab.size(390);
    await tab.run("Network.clearBrowserCache");
    await tab.run("Network.setCacheDisabled", { cacheDisabled: true });
    await tab.run("Emulation.setCPUThrottlingRate", { rate: 4 });
    await tab.run("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await tab.go(address + path);
    const seen = await tab.evaluate(() => new Promise((ok) => {
      const out = { cls: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => ((out.lcp = e.startTime), (out.what = e.element?.tagName ?? "")))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => e.hadRecentInput || (out.cls += e.value))).observe({ type: "layout-shift", buffered: true });
      setTimeout(() => ok({ ...out, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime, load: performance.getEntriesByType("navigation")[0].loadEventEnd }), 700);
    }));
    runs.push({ ...seen, bytes, requests });
  }
  const mid = (key) => runs.map((r) => r[key] ?? 0).sort((a, b) => a - b)[2];
  rows.push([path, Math.round(mid("fcp")), Math.round(mid("lcp")), mid("cls").toFixed(3), Math.round(mid("load")), Math.round(mid("bytes") / 1024), mid("requests"), runs[2].what]);
}, 2);
await browser.close();
close();
rows.sort((a, b) => pages.indexOf(a[0]) - pages.indexOf(b[0]));
const head = ["page", "first_paint_ms", "largest_paint_ms", "layout_shift", "load_ms", "kilobytes", "requests", "largest_element"];
if (out) writeFileSync(out, [head, ...rows].map((r) => r.join(",")).join("\n") + "\n");
console.log([head, ...rows].map((r) => r.map((c, i) => String(c).padEnd(i ? 17 : 30)).join("")).join("\n"));
