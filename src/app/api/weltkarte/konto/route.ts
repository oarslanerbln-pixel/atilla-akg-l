import { NextResponse } from "next/server";
import { anmelden, CODE, EMAIL, loeschen, sichern } from "@/lib/weltkarte/konto";
import { istSprache } from "@/lib/weltkarte/texte";

// Meine Weltkarte: e-mail sign-in for the map's backup (public/weltkarte/app.js).
//   sichern   {email, code, news, sprache}  ties the address to the backup, mails the link
//   anmelden  {email, sprache}              mails the link again (new device); same answer either way
//   loeschen  {code}                        the backup was deleted: the address goes too

export const runtime = "nodejs";

// Best effort per warm instance, like /api/contact; the per-address limit is kept in the table.
const FENSTER_MS = 10 * 60_000;
const MAX = 8;
const treffer = new Map<string, number[]>();
function zuViele(ip: string): boolean {
  const jetzt = Date.now();
  const liste = (treffer.get(ip) ?? []).filter((t) => jetzt - t < FENSTER_MS);
  liste.push(jetzt);
  treffer.set(ip, liste);
  if (treffer.size > 1000) for (const [k, v] of treffer) if (v.every((t) => jetzt - t >= FENSTER_MS)) treffer.delete(k);
  return liste.length > MAX;
}

const fehler = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return fehler("invalid_json", 400);
  }
  const aktion = body.aktion;
  const code = typeof body.code === "string" && CODE.test(body.code) ? body.code : null;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const sprache = istSprache(body.sprache) ? body.sprache : "de";

  try {
    if (aktion === "loeschen") {
      if (!code) return fehler("invalid_code", 400);
      await loeschen(code);
      return NextResponse.json({ ok: true });
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    if (zuViele(ip)) return fehler("rate_limited", 429);
    // Honeypot: a person never fills it in.
    if (typeof body.company === "string" && body.company) return NextResponse.json({ ok: true });
    if (email.length > 254 || !EMAIL.test(email)) return fehler("invalid_email", 400);

    if (aktion === "anmelden") {
      await anmelden(email, sprache);
      return NextResponse.json({ ok: true });
    }
    if (aktion === "sichern") {
      if (!code) return fehler("invalid_code", 400);
      const ergebnis = await sichern(email, code, sprache, body.news === true);
      if (ergebnis === "zu_oft") return fehler("rate_limited", 429);
      if (ergebnis === "keine_sicherung") return fehler("no_backup", 404);
      return NextResponse.json({ ok: true, ergebnis });
    }
    return fehler("unknown_action", 400);
  } catch (e) {
    // No address in the log: the messages above name tables and providers only.
    console.error(`[weltkarte] ${aktion}: ${e instanceof Error ? e.message : "failed"}`);
    return fehler("failed", 502);
  }
}
