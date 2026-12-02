import type { APIRoute } from "astro";
import { SESSION_COOKIE } from "../../../studio/auth";
export const prerender = false;

export const POST: APIRoute = ({ cookies, redirect }) => {
  cookies.delete(SESSION_COOKIE, { path: "/" });
  return redirect("/studio/login", 303);
};
