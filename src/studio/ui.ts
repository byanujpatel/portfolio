import { TZ_OFFSET, TZ_OFFSET_MIN } from "./config";

export function fmtDate(iso: string | Date | null | undefined, withTime = true): string {
  if (!iso) return "–";
  const d = new Date(new Date(iso).getTime() + TZ_OFFSET_MIN * 60_000);
  const date = d.toISOString().slice(0, 10);
  return withTime ? `${date} ${d.toISOString().slice(11, 16)}` : date;
}

/** ISO → value for <input type="datetime-local"> in the posting time zone. */
export function toLocalInput(iso: string | Date | null | undefined): string {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + TZ_OFFSET_MIN * 60_000).toISOString().slice(0, 16);
}

/** <input type="datetime-local"> value → ISO with the posting time zone. */
export function fromLocalInput(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s ? `${s}:00${TZ_OFFSET}` : null;
}

export function num(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").replace(/[,\s]/g, "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

export function str(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s || null;
}

export function todayLocal(): string {
  return new Date(Date.now() + TZ_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

export function scoreClass(x: number | null | undefined): string {
  if (x === null || x === undefined) return "s-none";
  if (x >= 1.5) return "s-great";
  if (x >= 1.1) return "s-good";
  if (x >= 0.9) return "s-even";
  if (x >= 0.6) return "s-weak";
  return "s-bad";
}
