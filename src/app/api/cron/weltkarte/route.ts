import { safeEqual } from "@/lib/concierge/crypto";
import { db } from "@/lib/concierge/db";
import { sendMail } from "@/lib/mail";
import { siteUrl } from "@/lib/site";

export const maxDuration = 30;

// Daily Vercel Cron (vercel.json): a short morning summary of Meine Weltkarte for Atilla, sent to
// CONTACT_TO_EMAIL. Numbers only, never an address. Days without anything new send nothing.
// Vercel sends CRON_SECRET as a bearer token; without it the endpoint stays closed.

// A Supabase filter chain; its generic types add nothing to a count.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Abfrage = any;

async function zahl(tabelle: string, filter?: (q: Abfrage) => Abfrage): Promise<number> {
  let q: Abfrage = db().from(tabelle).select("*", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count, error } = await q;
  if (error) throw new Error(`${tabelle}: ${error.message}`);
  return count ?? 0;
}

// Openings of the map on the last full day (Berlin), per language, and since counting began.
async function aufrufe() {
  const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const gestern = new Date(Date.parse(`${heute}T00:00:00Z`) - 24 * 3_600_000).toISOString().slice(0, 10);
  const { data, error } = await db().from("weltkarte_aufrufe").select("tag, sprache, anzahl").lt("tag", heute).order("tag", { ascending: false }).limit(1000);
  if (error) throw new Error(`weltkarte_aufrufe: ${error.message}`);
  const zeilen = (data ?? []) as { tag: string; sprache: string; anzahl: number }[];
  const summe = (z: typeof zeilen) => z.reduce((n, x) => n + x.anzahl, 0);
  const vonGestern = zeilen.filter((z) => z.tag === gestern);
  const je = (s: string) => summe(vonGestern.filter((z) => z.sprache === s));
  return { gestern: summe(vonGestern), gesamt: summe(zeilen), sprachen: `Deutsch ${je("de")}, Türkisch ${je("tr")}, Englisch ${je("en")}` };
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return new Response("CRON_SECRET is not configured", { status: 503 });
  if (!safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) return Response.json({ status: "not_configured" }, { status: 503 });

  const seit = new Date(Date.now() - 24 * 3_600_000).toISOString();
  const aktiv = (q: Abfrage) => q.not("news_bestaetigt", "is", null).is("news_abgemeldet", null);
  try {
    const [karten, kartenNeu, mails, mailsNeu, news, newsNeu, newsOffen, abgemeldetNeu, auf] = await Promise.all([
      zahl("weltkarte_sicherungen"),
      zahl("weltkarte_sicherungen", (q) => q.gte("erstellt", seit)),
      zahl("weltkarte_konten"),
      zahl("weltkarte_konten", (q) => q.gte("erstellt", seit)),
      zahl("weltkarte_konten", aktiv),
      zahl("weltkarte_konten", (q) => aktiv(q).gte("news_bestaetigt", seit)),
      zahl("weltkarte_konten", (q) => q.not("news_angefragt", "is", null).is("news_bestaetigt", null)),
      zahl("weltkarte_konten", (q) => q.gte("news_abgemeldet", seit)),
      aufrufe(),
    ]);
    if (!auf.gestern && !kartenNeu && !mailsNeu && !newsNeu && !abgemeldetNeu) return Response.json({ status: "nothing_new" });

    const zeilen: [string, number, number][] = [
      ["Karte geöffnet (gestern)", auf.gestern, auf.gesamt],
      ["Gesicherte Karten", kartenNeu, karten],
      ["E-Mail-Anmeldungen", mailsNeu, mails],
      ["Reise-News bestätigt", newsNeu, news],
    ];
    const text = [
      "Weltkarte, letzte 24 Stunden:",
      "",
      ...zeilen.map(([name, neu, gesamt]) => `${name}: +${neu} (insgesamt ${gesamt})`),
      ...(abgemeldetNeu ? [`Von Reise-News abgemeldet: ${abgemeldetNeu}`] : []),
      `Noch nicht bestätigt: ${newsOffen}`,
      `Geöffnet gestern: ${auf.sprachen}`,
      "",
      "Besucherzahlen: Vercel > atilla-portfolio > Analytics",
      `${siteUrl}/weltkarte`,
    ].join("\n");
    const zelle = "padding:6px 10px;border-bottom:1px solid #eee;font:14px Arial,sans-serif";
    const html =
      `<div style="max-width:480px;font:14px Arial,sans-serif;color:#1d2a2e">` +
      `<p style="font-size:16px"><strong>Weltkarte, letzte 24 Stunden</strong></p>` +
      `<table style="border-collapse:collapse;width:100%"><tr><th style="${zelle};text-align:left"></th><th style="${zelle};text-align:right">neu</th><th style="${zelle};text-align:right">insgesamt</th></tr>` +
      zeilen.map(([name, neu, gesamt]) => `<tr><td style="${zelle}">${name}</td><td style="${zelle};text-align:right"><strong>+${neu}</strong></td><td style="${zelle};text-align:right">${gesamt}</td></tr>`).join("") +
      `</table>` +
      (abgemeldetNeu ? `<p>Von Reise-News abgemeldet: ${abgemeldetNeu}</p>` : "") +
      `<p style="color:#6b7478">Geöffnet gestern: ${auf.sprachen}<br>Noch nicht bestätigt: ${newsOffen}<br>Besucherzahlen: Vercel → atilla-portfolio → Analytics</p></div>`;

    const sent = await sendMail(apiKey, { from, to, subject: `Weltkarte: ${auf.gestern}-mal geöffnet, +${kartenNeu} Karten, +${mailsNeu} E-Mails`, text, html });
    if (!sent.ok) throw new Error(sent.kind === "rejected" ? `mail rejected: ${sent.detail}` : "mail provider unreachable");
    return Response.json({ status: "sent", geoeffnet: auf.gestern, kartenNeu, mailsNeu, newsNeu });
  } catch (error) {
    console.error(`[weltkarte] daily summary: ${error instanceof Error ? error.message : "failed"}`);
    return Response.json({ status: "failed" }, { status: 500 });
  }
}
