// The Astro Vercel adapter does not copy `crons` from vercel.json, so add them to the
// Build Output config after `astro build`. Times are UTC (03:30 UTC = 09:00 IST).
import fs from "node:fs";
const file = new URL("../.vercel/output/config.json", import.meta.url);
if (!fs.existsSync(file)) { console.log("vercel-crons: no .vercel/output/config.json, skipping"); process.exit(0); }
const config = JSON.parse(fs.readFileSync(file, "utf8"));
config.crons = [
  { path: "/api/studio/cron?kind=weekly", schedule: "30 3 * * 1" },
  { path: "/api/studio/cron?kind=midweek", schedule: "30 3 * * 4" },
];
fs.writeFileSync(file, JSON.stringify(config, null, 2));
console.log("vercel-crons: added", config.crons.length, "cron jobs");
