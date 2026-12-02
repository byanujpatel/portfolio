import { defineMiddleware } from "astro:middleware";
import { SESSION_COOKIE, isAuthed } from "./studio/auth";

// Locks /studio and /api/studio behind the studio password. Public pages are untouched.
export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  const isStudio = path === "/studio" || path.startsWith("/studio/") || path.startsWith("/api/studio/");
  if (!isStudio || ctx.isPrerendered) return next();

  // The login page and the scheduled-report endpoint check access themselves.
  const open = path.startsWith("/studio/login") || path === "/api/studio/cron";
  if (!open && !isAuthed(ctx.cookies.get(SESSION_COOKIE)?.value)) {
    if (path.startsWith("/api/")) return new Response("Unauthorized", { status: 401 });
    return ctx.redirect("/studio/login", 303);
  }

  const res = await next();
  try {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
  } catch {
    // Some responses (redirects) have immutable headers.
  }
  return res;
});
