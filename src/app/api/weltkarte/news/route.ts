import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/site";
import { abmeldeHash, newsAbmelden, newsBestaetigen } from "@/lib/weltkarte/konto";

// Links from the Weltkarte mails: ?t=<token> confirms travel news (double opt-in),
// ?ab=<hash>.<signature> unsubscribes. Both land on the map, which shows a short note (?news=…).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const karte = (sprache: string | null, news: string) =>
  NextResponse.redirect(`${siteUrl}/weltkarte${sprache && sprache !== "de" ? `/${sprache}` : ""}?news=${news}`, 303);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const token = params.get("t");
  const ab = params.get("ab");
  try {
    if (token && /^[A-Za-z0-9_-]{20,64}$/.test(token)) {
      const sprache = await newsBestaetigen(token);
      return karte(sprache, sprache ? "ja" : "alt");
    }
    if (ab) {
      const hash = abmeldeHash(ab);
      if (hash) return karte(await newsAbmelden(hash), "ab");
    }
    return karte(null, "alt");
  } catch (e) {
    console.error(`[weltkarte] news: ${e instanceof Error ? e.message : "failed"}`);
    return karte(null, "fehler");
  }
}
