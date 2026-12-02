import type { APIRoute } from "astro";
import { generateReport } from "../../../studio/ai";
import { one } from "../../../studio/db";
export const prerender = false;

// Called by Vercel Cron (Monday = weekly, Thursday = mid-week). If CRON_SECRET is set in
// Vercel, Vercel sends it as a Bearer token and we require it.
export const GET: APIRoute = async ({ request, url }) => {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization") || "";
  const ua = request.headers.get("user-agent") || "";
  const allowed = secret ? auth === `Bearer ${secret}` : ua.includes("vercel-cron");
  if (!allowed) return new Response("Forbidden", { status: 403 });

  const kind = url.searchParams.get("kind") === "midweek" ? "midweek" : "weekly";
  const recent = await one(`select id from reports where kind = $1 and created_at > now() - interval '20 hours'`, [kind]);
  if (recent) return Response.json({ skipped: true, reason: "already generated", id: recent.id });
  try {
    const id = await generateReport(kind);
    return Response.json({ ok: true, id });
  } catch (e: any) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
};
