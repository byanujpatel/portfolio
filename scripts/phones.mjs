// Draws the picture of this website on three phones, for the page where Anuj offers to build one.
// After a redesign: npm run build, then npm run art:phones
import sharp from "sharp";
import { launch, share } from "./browser.mjs";
import { serve } from "./serve.mjs";

const [width, height, gap] = [304, 608, 24]; // each phone in the picture
const { address, close } = await serve();
const browser = await launch();
const shots = [];
await share(browser, ["/de/", "/ja/", "/es/"].entries(), async (tab, [i, path]) => {
  await tab.run("Emulation.setDeviceMetricsOverride", { width: 390, height: 780, deviceScaleFactor: 2, mobile: true });
  // As someone sees it whose phone is set to that language, without the offer to switch
  await tab.run("Emulation.setUserAgentOverride", { userAgent: await tab.evaluate("navigator.userAgent"), acceptLanguage: path.slice(1, 3) });
  await tab.go(address + path);
  await tab.evaluate(() => document.fonts.ready.then(() => new Promise((ok) => setTimeout(ok, 600))));
  shots[i] = await tab.photo();
});
await browser.close();
close();
const shape = (fill, line) => Buffer.from(`<svg width="${width}" height="${height}"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="24" fill="${fill}" stroke="${line}" stroke-width="2"/></svg>`);
const phones = await Promise.all(shots.map((shot) => sharp(shot).resize(width, height, { fit: "cover", position: "top" }).composite([{ input: shape("none", "#cfd6e2") }, { input: shape("#fff", "#fff"), blend: "dest-in" }]).png().toBuffer()));
const { size } = await sharp({ create: { width: 3 * width + 2 * gap, height, channels: 4, background: "#0000" } })
  .composite(phones.map((input, i) => ({ input, left: i * (width + gap), top: 0 })))
  .webp({ quality: 74 })
  .toFile("public/shots/site-on-phones.webp");
console.log(`public/shots/site-on-phones.webp, ${3 * width + 2 * gap} × ${height}, ${Math.round(size / 1024)} KB`);
