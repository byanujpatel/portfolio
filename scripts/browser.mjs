// One headless browser, driven over its own debugging connection. No packages needed.
import { spawn } from "node:child_process";
import { existsSync, globSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const path = [
  process.env.BROWSER_PATH,
  ...globSync(homedir() + "/Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell").sort().reverse(),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));

export async function launch() {
  if (!path) throw new Error("Install Chrome, or set BROWSER_PATH to a Chromium browser.");
  const work = await mkdtemp(join(tmpdir(), "portfolio-"));
  const app = spawn(path, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const address = await new Promise((ok, no) => {
    let text = "";
    const late = setTimeout(() => no(new Error("The browser did not start.")), 20000);
    app.stderr.on("data", (d) => {
      const found = (text += d).match(/ws:\/\/\S+/);
      if (found) (clearTimeout(late), ok(found[0]));
    });
  });
  const socket = new WebSocket(address);
  await new Promise((ok) => (socket.onopen = ok));
  let count = 0;
  const waiting = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (!m.id) return listeners.get(m.sessionId)?.(m.method, m.params);
    const { ok, no } = waiting.get(m.id);
    waiting.delete(m.id);
    m.error ? no(new Error(m.error.message)) : ok(m.result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, no) => {
      waiting.set(++count, { ok, no });
      socket.send(JSON.stringify({ id: count, method, params, sessionId }));
    });

  // A fresh tab with its own cookies, storage and cache.
  async function tab() {
    const { browserContextId } = await send("Target.createBrowserContext");
    const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const seen = { errors: [], failed: [], loaded: undefined, watch: undefined };
    listeners.set(sessionId, (method, p) => {
      if (method === "Page.loadEventFired") seen.loaded?.();
      if (method === "Runtime.exceptionThrown") seen.errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
      if (method === "Runtime.consoleAPICalled" && p.type === "error") seen.errors.push(p.args.map((a) => a.value ?? a.description).join(" "));
      if (method === "Network.responseReceived" && p.response.status >= 400) seen.failed.push(`${p.response.status} ${p.response.url}`);
      seen.watch?.(method, p);
    });
    const run = (method, params) => send(method, params, sessionId);
    await Promise.all(["Page.enable", "Runtime.enable", "Network.enable"].map((m) => run(m)));
    const evaluate = async (expression) => {
      const { result, exceptionDetails } = await run("Runtime.evaluate", { expression: typeof expression === "function" ? `(${expression})()` : expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    return {
      run,
      seen,
      evaluate,
      size: (width, height = 844, mobile = width <= 960) => run("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }).then(() => run("Emulation.setTouchEmulationEnabled", { enabled: mobile })),
      async go(url) {
        seen.errors = [];
        seen.failed = [];
        const loaded = new Promise((ok) => (seen.loaded = ok));
        await run("Page.navigate", { url });
        let late; // cleared, or the script would wait for it at the end
        await Promise.race([loaded, new Promise((_, no) => (late = setTimeout(() => no(new Error(url + " did not load")), 20000)))]).finally(() => clearTimeout(late));
      },
      async key(key, code = key, windowsVirtualKeyCode = { Tab: 9, Enter: 13, Escape: 27, " ": 32 }[key], modifiers = 0) {
        await run("Input.dispatchKeyEvent", { type: key.length === 1 || key === "Enter" ? "keyDown" : "rawKeyDown", key, code, windowsVirtualKeyCode, modifiers, ...(key === "Enter" && { text: "\r" }), ...(key === " " && { text: " " }) });
        await run("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode, modifiers });
      },
      async photo(full = false) {
        const { data } = await run("Page.captureScreenshot", { format: "png", captureBeyondViewport: full, ...(full && { clip: { ...(await evaluate(() => ({ x: 0, y: 0, width: innerWidth, height: document.documentElement.scrollHeight }))), scale: 1 } }) });
        return Buffer.from(data, "base64");
      },
      close: () => send("Target.disposeBrowserContext", { browserContextId }),
    };
  }
  return {
    tab,
    async close() {
      socket.close();
      const closed = new Promise((ok) => app.once("exit", ok));
      app.kill();
      await closed;
      await rm(work, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

// Shares a list of jobs between a few tabs.
export async function share(browser, jobs, work, tabs = 6) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: Math.min(tabs, queue.length) }, async () => {
      const tab = await browser.tab();
      for (let job; (job = queue.shift()); ) await work(tab, job);
      await tab.close();
    }),
  );
}
