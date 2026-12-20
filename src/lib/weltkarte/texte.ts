// Texts of the Weltkarte mails and of the page the news links land on. Sent or rendered on the
// server, so they live here (like src/lib/concierge/copy.ts), not in translations.ts.

export type Sprache = "de" | "en" | "tr";
export const istSprache = (v: unknown): v is Sprache => v === "de" || v === "en" || v === "tr";

export const MAIL: Record<Sprache, Record<string, string>> = {
  de: {
    betreff: "Deine Weltkarte",
    titel: "Deine Weltkarte",
    neu: "Deine Karte ist gesichert. Mit diesem Link öffnest du sie auf jedem Handy und Computer, ganz ohne Passwort.",
    vorhanden: "Zu dieser E-Mail gibt es schon eine Weltkarte. Öffne sie mit diesem Link auf dem Gerät, auf dem du gerade Länder abgehakt hast. Dann kommen beide Karten zusammen.",
    anmelden: "Du wolltest deine Weltkarte auf einem anderen Gerät öffnen. Hier ist dein Link:",
    oeffnen: "Meine Karte öffnen",
    geheim: "Leite diese Mail nicht weiter: Wer den Link hat, kann deine Karte sehen und ändern.",
    newsFrage: "Du möchtest Reise-News von mir: Gruppenreisen, Rabattcodes und neue Videos. Bitte bestätige das noch mit einem Klick.",
    newsKnopf: "Ja, Reise-News bestätigen",
    newsHinweis: "Ohne Bestätigung bekommst du keine News. Abmelden kannst du dich jederzeit über den Link unten in jeder Mail.",
    nichtDu: "Du hast das nicht angefordert? Dann ignoriere diese Mail einfach.",
    fuss: "Atilla Barbarossa · Meine Weltkarte ·",
    impressum: "Impressum",
    abmelden: "Keine Reise-News mehr",
  },
  en: {
    betreff: "Your world map",
    titel: "Your world map",
    neu: "Your map is backed up. With this link you can open it on any phone or computer, no password needed.",
    vorhanden: "There is already a world map for this e-mail. Open it with this link on the device where you just ticked countries, and both maps will be combined.",
    anmelden: "You wanted to open your world map on another device. Here is your link:",
    oeffnen: "Open my map",
    geheim: "Don't forward this e-mail: anyone with the link can see and change your map.",
    newsFrage: "You'd like travel news from me: group trips, discount codes and new videos. Please confirm with one click.",
    newsKnopf: "Yes, confirm travel news",
    newsHinweis: "Without confirming you won't get any news. You can unsubscribe at any time with the link at the bottom of every e-mail.",
    nichtDu: "You didn't ask for this? Then simply ignore this e-mail.",
    fuss: "Atilla Barbarossa · My world map ·",
    impressum: "Legal notice",
    abmelden: "No more travel news",
  },
  tr: {
    betreff: "Dünya haritan",
    titel: "Dünya haritan",
    neu: "Haritan yedeklendi. Bu bağlantıyla onu her telefonda ve bilgisayarda açabilirsin, şifre gerekmez.",
    vorhanden: "Bu e-posta için zaten bir dünya haritası var. Az önce ülke işaretlediğin cihazda bu bağlantıyı aç, iki harita birleşsin.",
    anmelden: "Dünya haritanı başka bir cihazda açmak istedin. İşte bağlantın:",
    oeffnen: "Haritamı aç",
    geheim: "Bu e-postayı kimseye iletme: Bağlantıya sahip olan herkes haritanı görebilir ve değiştirebilir.",
    newsFrage: "Benden seyahat haberleri almak istiyorsun: grup gezileri, indirim kodları ve yeni videolar. Lütfen tek tıkla onayla.",
    newsKnopf: "Evet, seyahat haberlerini onayla",
    newsHinweis: "Onaylamazsan haber gelmez. Her e-postanın altındaki bağlantıyla istediğin zaman ayrılabilirsin.",
    nichtDu: "Bunu sen istemedin mi? O zaman bu e-postayı dikkate alma.",
    fuss: "Atilla Barbarossa · Dünya haritam ·",
    impressum: "Künye",
    abmelden: "Seyahat haberlerini durdur",
  },
};
