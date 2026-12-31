// Serves the last build the way Vercel does: npm run serve
// The chat answers too. Without GROQ_API_KEY it uses its own answers and contacts nobody.
// The Vercel adapter has no `astro preview`, and the checks need real addresses.
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { brotliCompressSync, constants } from "node:zlib";

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2" };

// The chat, as built for Vercel
const chunks = ".vercel/output/functions/_render.func/dist/server/chunks/";
export const chat = async () => (await import(pathToFileURL(chunks + readdirSync(chunks).find((f) => /^ask_.*\.mjs$/.test(f))).href)).page().POST;

export function serve(port = 0, root = "dist/client") {
  const packed = new Map();
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/api/ask" && req.method === "POST") {
      let body = "";
      for await (const part of req) body += part;
      const said = await (await chat())({ request: new Request("http://localhost" + path, { method: "POST", body }) });
      return res.writeHead(said.status, { "content-type": "application/json" }).end(await said.text());
    }
    let file = join(root, normalize(path));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    const found = existsSync(file);
    if (!found) file = join(root, "404.html");
    const type = types[extname(file)] ?? "application/octet-stream";
    let body = readFileSync(file);
    const head = { "content-type": type };
    if (/text|json|xml|svg/.test(type) && /\bbr\b/.test(req.headers["accept-encoding"] ?? "")) {
      if (!packed.has(file)) packed.set(file, brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }));
      body = packed.get(file);
      head["content-encoding"] = "br";
    }
    res.writeHead(found ? 200 : 404, head).end(body);
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ address: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { address } = await serve(Number(process.argv[2] ?? 4400));
  console.log(`The last build is at ${address}`);
}
