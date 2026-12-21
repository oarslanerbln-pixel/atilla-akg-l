import { db } from "@/lib/concierge/db";
import { istSprache } from "@/lib/weltkarte/texte";

// Meine Weltkarte: adds one to today's count for the map's language (public/weltkarte/app.js calls it
// once per opening). Nothing about the visitor is read or stored.

export const runtime = "nodejs";

export async function POST(request: Request) {
  const sprache = new URL(request.url).searchParams.get("s");
  if (!istSprache(sprache)) return new Response(null, { status: 400 });
  // Only the map itself, not other sites.
  const herkunft = request.headers.get("sec-fetch-site");
  if (herkunft && herkunft !== "same-origin") return new Response(null, { status: 403 });
  const { error } = await db().rpc("weltkarte_aufruf", { p_sprache: sprache });
  if (error) {
    console.error(`[weltkarte] aufruf: ${error.message}`);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
