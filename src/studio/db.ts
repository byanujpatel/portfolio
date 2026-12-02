// Database access. Production: Neon Postgres via DATABASE_URL (added by Vercel Storage).
// Local dev without DATABASE_URL: an embedded Postgres (PGlite) stored in ./.studio-db.
import { neon } from "@neondatabase/serverless";

type Query = (text: string, params?: unknown[]) => Promise<any[]>;

const SCHEMA = [
  `create table if not exists ideas (
     id serial primary key, title text not null, pillar text, notes text,
     created_at timestamptz not null default now())`,
  `create table if not exists posts (
     id serial primary key,
     idea_id int references ideas(id) on delete set null,
     parent_post_id int references posts(id) on delete set null,
     platform text not null, status text not null default 'posted',
     posted_at timestamptz, url text, format text, media text,
     text text not null,
     created_at timestamptz not null default now(), updated_at timestamptz not null default now())`,
  `create table if not exists metrics (
     post_id int not null references posts(id) on delete cascade,
     checkpoint text not null,
     impressions int, reactions int, comments int, reposts int, saves int,
     profile_views int, follows int, clicks int,
     recorded_at timestamptz not null default now(),
     primary key (post_id, checkpoint))`,
  `create table if not exists tags (
     post_id int primary key references posts(id) on delete cascade,
     hook_type text, topic text, tone text, structure text, cta_type text,
     specificity int, jargon int, summary text,
     model text, prompt_version text, tagged_at timestamptz not null default now())`,
  `create table if not exists reports (
     id serial primary key, kind text not null,
     period_start timestamptz, period_end timestamptz,
     stats jsonb, narrative text, model text,
     created_at timestamptz not null default now())`,
  `create table if not exists followers (
     day date not null, platform text not null, count int not null,
     primary key (day, platform))`,
  `create index if not exists posts_platform_posted on posts (platform, posted_at)`,
];

let queryPromise: Promise<Query> | null = null;
let migrated: Promise<void> | null = null;

function env(name: string): string | undefined {
  return process.env[name] || (import.meta.env as any)[name];
}

async function makeQuery(): Promise<Query> {
  const url = env("DATABASE_URL") || env("POSTGRES_URL");
  if (url) {
    const sql: any = neon(url);
    return async (text, params = []) => {
      const res = await sql.query(text, params);
      return Array.isArray(res) ? res : res.rows;
    };
  }
  if (import.meta.env.PROD) throw new Error("DATABASE_URL is not set. Create a Neon database in Vercel → Storage.");
  const mod = "@electric-sql/pglite";
  const { PGlite } = await import(/* @vite-ignore */ mod);
  const db = new PGlite(env("STUDIO_LOCAL_DB") || "./.studio-db");
  return async (text, params = []) => (await db.query(text, params)).rows;
}

export async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!queryPromise) queryPromise = makeQuery();
  const run = await queryPromise;
  if (!migrated) migrated = (async () => { for (const stmt of SCHEMA) await run(stmt); })();
  await migrated;
  return (await run(text, params)) as T[];
}

export async function one<T = any>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}

export function dbConfigured(): boolean {
  return Boolean(env("DATABASE_URL") || env("POSTGRES_URL")) || !import.meta.env.PROD;
}
