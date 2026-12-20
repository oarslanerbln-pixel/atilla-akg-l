import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { blindIndex, seal, unseal } from "@/lib/concierge/crypto";
import { db } from "@/lib/concierge/db";
import { sendMail } from "@/lib/mail";
import { siteUrl } from "@/lib/site";
import { MAIL, type Sprache } from "./texte";

// Meine Weltkarte (public/weltkarte): sign-in by e-mail without a password. The map's backup lives
// under a secret code (weltkarte_sicherungen); this table ties an address to that code, so the
// link can be mailed and mailed again on a new device. Travel news only after the double opt-in.

export type { Sprache };
export const CODE = /^[A-Za-z0-9_-]{22}$/;
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAILS_PRO_STUNDE = 3;

const sha = (value: string) => createHash("sha256").update(value, "utf8").digest("hex");
export const emailHash = (email: string) => blindIndex(email, "weltkarte.email");
const ctx = (spalte: "email" | "code", hash: string) => `weltkarte_konten.${spalte}:${hash}`;

/** Address of the map in its language, with the backup code in the fragment (never sent to a server). */
export const kartenLink = (sprache: Sprache, code: string) =>
  `${siteUrl}/weltkarte${sprache === "de" ? "" : `/${sprache}`}#k=${code}`;

/** Stateless unsubscribe link: the row's blind index, signed with the index key. */
export const abmeldeLink = (hash: string) =>
  `${siteUrl}/api/weltkarte/news?ab=${hash}.${blindIndex(hash, "weltkarte.abmelden")}`;
export function abmeldeHash(param: string): string | null {
  const [hash, sig] = param.split(".");
  return hash && sig && blindIndex(hash, "weltkarte.abmelden") === sig ? hash : null;
}

interface Konto {
  email_hash: string;
  email_enc: string;
  code_hash: string;
  code_enc: string;
  sprache: Sprache;
  news_bestaetigt: string | null;
  news_abgemeldet: string | null;
  mails: number;
  mails_seit: string;
}

async function kontoLesen(hash: string): Promise<Konto | null> {
  const { data, error } = await db().from("weltkarte_konten").select("*").eq("email_hash", hash).maybeSingle();
  if (error) throw new Error(`weltkarte_konten: ${error.message}`);
  return data as Konto | null;
}

/** Does a backup exist under this code? */
async function sicherungDa(code: string): Promise<boolean> {
  const { data, error } = await db().rpc("weltkarte_holen", { code });
  if (error) throw new Error(`weltkarte_holen: ${error.message}`);
  return data != null;
}

/** Counts a mail for this address; false once the hourly limit is reached. */
async function darfMailen(konto: Pick<Konto, "email_hash" | "mails" | "mails_seit">): Promise<boolean> {
  const neueStunde = Date.now() - new Date(konto.mails_seit).getTime() > 3_600_000;
  const mails = neueStunde ? 0 : konto.mails;
  if (mails >= MAILS_PRO_STUNDE) return false;
  await db()
    .from("weltkarte_konten")
    .update({ mails: mails + 1, ...(neueStunde ? { mails_seit: new Date().toISOString() } : {}) })
    .eq("email_hash", konto.email_hash);
  return true;
}

type Art = "neu" | "vorhanden" | "anmelden";

async function mailen(email: string, hash: string, sprache: Sprache, code: string, art: Art, newsToken: string | null) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("mail delivery is not configured");
  const m = MAIL[sprache];
  const link = kartenLink(sprache, code);
  const news = newsToken ? `${siteUrl}/api/weltkarte/news?t=${newsToken}` : null;
  const einleitung = art === "vorhanden" ? m.vorhanden : art === "anmelden" ? m.anmelden : m.neu;
  const knopf = (href: string, text: string, haupt: boolean) =>
    `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;padding:13px 24px;border-radius:24px;text-decoration:none;font:700 15px Arial,sans-serif;${
      haupt ? "background:#e8553a;color:#ffffff" : "background:#f1e6d6;color:#1d2a2e"
    }">${text}</a></p>`;
  const p = (text: string) => `<p style="font:15px/1.5 Arial,sans-serif;color:#1d2a2e;margin:0 0 12px">${text}</p>`;
  const klein = (text: string) => `<p style="font:12.5px/1.5 Arial,sans-serif;color:#6b7478;margin:0 0 8px">${text}</p>`;
  const fuss = `${m.fuss} <a href="${siteUrl}/impressum" style="color:#6b7478">${m.impressum}</a> · <a href="${abmeldeLink(hash)}" style="color:#6b7478">${m.abmelden}</a>`;

  const html =
    `<div style="max-width:520px;margin:0 auto;padding:24px">` +
    p(`<strong style="font-size:18px">${m.titel}</strong>`) +
    p(einleitung) +
    knopf(link, m.oeffnen, true) +
    klein(m.geheim) +
    (news ? `<hr style="border:0;border-top:1px solid #eee;margin:22px 0">` + p(m.newsFrage) + knopf(news, m.newsKnopf, false) + klein(m.newsHinweis) : "") +
    `<hr style="border:0;border-top:1px solid #eee;margin:22px 0">` +
    klein(m.nichtDu) +
    klein(fuss) +
    `</div>`;
  const text = [m.titel, "", einleitung, "", `${m.oeffnen}: ${link}`, "", m.geheim,
    ...(news ? ["", m.newsFrage, `${m.newsKnopf}: ${news}`, m.newsHinweis] : []),
    "", m.nichtDu, "", `${m.fuss} ${siteUrl}/impressum`, `${m.abmelden}: ${abmeldeLink(hash)}`].join("\n");

  const sent = await sendMail(apiKey, { from, to: email, subject: m.betreff, text, html });
  if (!sent.ok) throw new Error(sent.kind === "rejected" ? `mail rejected: ${sent.detail}` : "mail provider unreachable");
}

export type Ergebnis = "gesendet" | "vorhanden" | "zu_oft" | "keine_sicherung";

/** Ties the address to the backup and mails the link; with news, the confirmation as well. */
export async function sichern(email: string, code: string, sprache: Sprache, news: boolean): Promise<Ergebnis> {
  if (!(await sicherungDa(code))) return "keine_sicherung";
  const hash = emailHash(email);
  const alt = await kontoLesen(hash);
  const jetzt = new Date().toISOString();

  // Already an account with another map that still exists: keep it and send its link.
  // Opening it on this device merges the countries ticked here (app.js, wolkeLaden).
  let art: Art = "neu";
  let mailCode = code;
  if (alt && alt.code_hash !== sha(code)) {
    const altCode = unseal(alt.code_enc, ctx("code", hash));
    if (altCode && (await sicherungDa(altCode))) { art = "vorhanden"; mailCode = altCode; }
  }

  const wilNews = news && !(alt?.news_bestaetigt && !alt.news_abgemeldet);
  const token = wilNews ? randomBytes(24).toString("base64url") : null;
  const zeile = {
    email_hash: hash,
    email_enc: seal(email, ctx("email", hash)),
    sprache,
    geaendert: jetzt,
    ...(art === "neu" ? { code_hash: sha(code), code_enc: seal(code, ctx("code", hash)) } : {}),
    ...(token ? { news_token_hash: sha(token), news_angefragt: jetzt } : {}),
  };
  const { error } = alt
    ? await db().from("weltkarte_konten").update(zeile).eq("email_hash", hash)
    : await db().from("weltkarte_konten").insert(zeile);
  if (error) throw new Error(`weltkarte_konten: ${error.message}`);

  if (!(await darfMailen(alt ?? { email_hash: hash, mails: 0, mails_seit: jetzt }))) return "zu_oft";
  await mailen(email, hash, sprache, mailCode, art, token);
  return art === "vorhanden" ? "vorhanden" : "gesendet";
}

/** New device: mails the link if the address has a map. The answer never says whether it has. */
export async function anmelden(email: string, sprache: Sprache): Promise<void> {
  const hash = emailHash(email);
  const konto = await kontoLesen(hash);
  if (!konto) return;
  const code = unseal(konto.code_enc, ctx("code", hash));
  if (!code || !(await sicherungDa(code))) return;
  if (!(await darfMailen(konto))) return;
  await mailen(email, hash, sprache, code, "anmelden", null);
}

/** The backup was deleted in the map: the address goes with it. */
export async function loeschen(code: string): Promise<void> {
  const { error } = await db().from("weltkarte_konten").delete().eq("code_hash", sha(code));
  if (error) throw new Error(`weltkarte_konten: ${error.message}`);
}

/** Double opt-in: the link from the mail. Returns the language for the page it lands on. */
export async function newsBestaetigen(token: string): Promise<Sprache | null> {
  const { data, error } = await db()
    .from("weltkarte_konten")
    .update({ news_bestaetigt: new Date().toISOString(), news_abgemeldet: null, news_token_hash: null })
    .eq("news_token_hash", sha(token))
    .select("sprache")
    .maybeSingle();
  if (error) throw new Error(`weltkarte_konten: ${error.message}`);
  return (data?.sprache as Sprache) ?? null;
}

export async function newsAbmelden(hash: string): Promise<Sprache | null> {
  const { data, error } = await db()
    .from("weltkarte_konten")
    .update({ news_abgemeldet: new Date().toISOString(), news_token_hash: null })
    .eq("email_hash", hash)
    .select("sprache")
    .maybeSingle();
  if (error) throw new Error(`weltkarte_konten: ${error.message}`);
  return (data?.sprache as Sprache) ?? null;
}
