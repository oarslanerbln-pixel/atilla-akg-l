/**
 * /altstadt — „Altstädte Deutschland · Band 1“, the PDF guide that goes with
 * the reel series of the same name.
 *
 * Tentary sells and delivers it; this site only links there. Every figure on
 * the page (12 Altstädte plus a bonus town, 93 Stopps, 136 Seiten) is the
 * PDF's own. Change the PDF first, then here. The product is told as
 * "12 Altstädte + eine Bonus-Stadt": the sum is never written out.
 *
 * German only, like the guide. Copy comes from the product's sales sheet
 * (urunler/altstadt-guide/satis-metinleri.md in the content studio).
 */
export const altstadt = {
  /**
   * The Tentary product page. PLACEHOLDER: null until the product exists.
   * While it is null every buy button is shown switched off ("Verkauf startet
   * in Kürze"), the page is noindex and stays out of the sitemap and llms.txt.
   */
  checkout: null as string | null,
  /**
   * Final prices in euro, as the checkout charges them. Set by the owner on
   * 2 December 2026. Set to null to show no price at all.
   * The regular price is shown struck through beside the introductory one
   * (owner's decision, 2 December 2026), always with the sentence that says
   * what it is: the price from 1 January on, not an earlier one.
   * When the introductory price ends, remove `intro` and `introUntil` here and
   * the two "Einführungspreis" mentions in the copy below.
   */
  price: { intro: 14.99, regular: 19.99, introUntil: "31.12.2026" } as {
    intro: number;
    regular: number;
    introUntil: string;
  } | null,
} as const;

/** True once the guide can actually be bought from this page. */
export const altstadtLive = altstadt.checkout !== null;

/** A price the German way, with a non-breaking space: "14,99 €", "12 €". */
export const euro = (amount: number) =>
  `${amount.toLocaleString("de-DE", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}\u00a0€`;

/** "Einführungspreis 14,99 € bis 31.12.2026, danach 19,99 €", or null without a price. */
export const altstadtPriceLine = altstadt.price
  ? `Einführungspreis ${euro(altstadt.price.intro)} bis ${altstadt.price.introUntil}, danach ${euro(altstadt.price.regular)}`
  : null;

export const altstadtCopy = {
  adLabel: "Werbung · eigenes Produkt",

  heroEyebrow: "Band 1 · 12 Monate · 12 Altstädte",
  heroTitle: "Jeden Monat eine Altstadt.",
  heroLead:
    "12 fertige Tagesrouten durch Deutschlands Altstädte. Mit Google Maps für jede Route und der Geschichte zu jedem Stopp.",
  cta: "Guide holen",
  heroSecondary: "Blick hinein",
  heroFacts: "PDF, 136 Seiten, sofort da. Einführungspreis bis 31.12.2026.",
  pending: "Verkauf startet in Kürze",
  coverAlt:
    "Titelseite des Guides Altstädte Deutschland, Band 1: Luftbild einer Altstadt mit Schloss und Stiftskirche",
  tagTop: "136 Seiten",
  tagBottom: "PDF · fürs Handy",

  problem:
    "Du fährst hin, läufst einmal über den Markt, machst ein Foto und fährst wieder. Und zu Hause liest du, was du alles verpasst hast.",

  benefitsEyebrow: "Der Guide",
  benefitsTitle: "Dieser Guide nimmt dir die Planung ab.",
  benefits: [
    {
      title: "Route öffnen, loslaufen",
      text: "Für jede Stadt eine fertige Route durch die Altstadt: 6 bis 8 Stopps in Laufreihenfolge, die du mit einem Tipp in Google Maps öffnest.",
    },
    {
      title: "Wissen, wovor du stehst",
      text: "Zu jedem Stopp die Geschichte dahinter: Legenden, Brände, Könige, Dichter. Wo etwas nur überliefert ist, steht das dabei.",
    },
    {
      title: "Abhaken",
      text: "Dein Altstadt-Pass: jede Stadt und jeden Stopp direkt im PDF abhaken, mit Datum.",
    },
  ],

  insideEyebrow: "Blick hinein",
  insideTitle: "Das steckt drin",
  pages: [
    { src: "route-trier", alt: "Guide-Seite aus Trier: Porta Nigra und Hauptmarkt mit Geschichte, Foto und Maps-Link", caption: "Trier · Stopp 1 und 2" },
    { src: "route-hm", alt: "Guide-Seite aus Hann. Münden: Alte Werrabrücke und Weserstein mit Geschichte, Foto und Maps-Link", caption: "Hann. Münden · Stopp 2 und 3" },
    { src: "pass", alt: "Der Altstadt-Pass: Liste der Städte von Januar bis Dezember mit Kästchen und Datumsfeld", caption: "Dein Altstadt-Pass" },
  ],
  details: [
    { src: "abgehakt-trier", alt: "Abhak-Liste für Trier: Porta Nigra, Dom St. Peter, Kaiserthermen und der Rest der Route", caption: "Abhaken · Trier" },
    { src: "galerie-aachen", alt: "Guide-Seite aus Aachen: Warum hierher, vier Fotos und die Anreise", caption: "Fotos und Anreise · Aachen" },
  ],
  contents: [
    "12 Altstädte, jede als eigener Tagesausflug",
    "Bonus-Stadt obendrauf: Bad Münstereifel",
    "93 Stopps mit ihrer Geschichte",
    "Ein Google-Maps-Link für jede ganze Route und für jeden einzelnen Stopp",
    "Anreise mit Bahn und Auto, Parkplätze in Altstadtnähe",
    "Fotospots mit Blickrichtung, Cafés für die Pause, praktische Hinweise",
    "Ein Vorschlag, welche Stadt in welchen Monat passt",
    "136 Seiten als PDF mit über 130 Fotos, fürs Handy gemacht",
  ],

  storyEyebrow: "Eine Geschichte aus dem Guide",
  storyTitle: "Quedlinburg, 1945",
  storyText:
    "Ein US-Leutnant stiehlt zwölf Stücke aus dem Domschatz. Zehn kommen zurück, zwei fehlen bis heute.",
  storyNote: "Solche Geschichten stehen an jedem der 93 Stopps.",
  storyAlt: "Kapitel-Aufmacher Quedlinburg: Blick über die Fachwerkstadt auf den Burgberg mit der Stiftskirche",

  citiesEyebrow: "12 Monate · 12 Altstädte",
  citiesTitle: "Welche Stadt in welchen Monat passt",
  months: [
    { month: "Januar", city: "Aachen" },
    { month: "Februar", city: "Trier" },
    { month: "März", city: "Marburg" },
    { month: "April", city: "Bamberg" },
    { month: "Mai", city: "Quedlinburg" },
    { month: "Juni", city: "Hann. Münden" },
    { month: "Juli", city: "Monschau" },
    { month: "August", city: "Xanten" },
    { month: "September", city: "Bayreuth" },
    { month: "Oktober", city: "Wetzlar" },
    { month: "November", city: "Soest" },
    { month: "Dezember", city: "Hattingen" },
  ],
  bonus: { month: "Bonus", city: "Bad Münstereifel" },
  openers: [
    { src: "aachen", alt: "Kapitel-Aufmacher Aachen: die Kuppel des Doms" },
    { src: "trier", alt: "Kapitel-Aufmacher Trier: die Porta Nigra" },
    { src: "bamberg", alt: "Kapitel-Aufmacher Bamberg: das Alte Rathaus" },
    { src: "hannmuenden", alt: "Kapitel-Aufmacher Hann. Münden: Blick über die Dächer der Altstadt" },
    { src: "monschau", alt: "Kapitel-Aufmacher Monschau: Fachwerkhäuser an der Rur" },
  ],

  authorEyebrow: "Von wem das kommt",
  authorText:
    "Ich bin Atilla. Auf Instagram zeige ich Orte, die viele übersehen. Dieser Guide ist die Serie „Altstädte Deutschland“ zum Mitnehmen.",

  faqEyebrow: "Fragen",
  faqTitle: "Kurz beantwortet",
  faq: [
    {
      q: "In welchem Format kommt der Guide?",
      a: "Als PDF mit 136 Seiten, fürs Handy gemacht. Auf dem Tablet läuft er genauso.",
    },
    {
      q: "Wie bekomme ich ihn?",
      a: "Du kaufst über Tentary, meinen Shop für digitale Produkte. Nach der Zahlung bekommst du den Download-Link. Er ist sofort da.",
    },
    {
      q: "Kann ich ihn ausdrucken?",
      a: "Ja. Das Abhaken per Antippen funktioniert in PDF-Apps mit Formularfunktion (zum Beispiel Adobe Acrobat Reader); sonst einfach ausdrucken.",
    },
    {
      q: "Sind die Angaben aktuell?",
      a: "Alle Angaben wurden im Dezember 2026 recherchiert, die Quellen stehen im Guide. Öffnungszeiten und Preise können sich ändern.",
    },
    {
      q: "Kann ich den Guide verschenken?",
      a: "Ja, mit einem eigenen Kauf für die Person, die du beschenkst. Das PDF selbst darfst du nicht weitergeben.",
    },
    {
      q: "Kommt ein Band 2?",
      a: "Band 2 ist in Arbeit. Wer Band 1 gekauft hat, bekommt zum Start 20 % Rabatt.",
    },
  ],

  finalTitle: "2027 hat zwölf Monate.",
  finalText: "Fang im Januar in Aachen an.",
  finalNote:
    "Alle Angaben wurden im Dezember 2026 recherchiert, die Quellen stehen im Guide. Öffnungszeiten und Preise können sich ändern.",

  barLabel: "Altstadt-Guide",
  newTab: "öffnet Tentary in neuem Tab",
} as const;
