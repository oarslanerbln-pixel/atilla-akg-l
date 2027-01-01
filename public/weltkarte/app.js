{
const {t} = SPRACHE, sp = () => SPRACHE.s;   // Texte: sprachen.js
const SPEICHER = 'weltkarte.v1';
const KN = {EU: 'Europa', AS: 'Asien', AF: 'Afrika', NA: 'Nordamerika', SA: 'Südamerika', OC: 'Ozeanien'};
const KO = ['EU', 'AS', 'AF', 'NA', 'SA', 'OC'];
let ALLE = 198;
// Partner-Links: hier die eigenen IDs eintragen. Leer = Link ohne Provision bzw. ausgeblendet.
// Pauschalreisen nur dort, wo es von Deutschland aus viele Angebote gibt
const PAUSCHAL = new Set('TR KKTC ES PT IT GR CY HR BG MT ME AL EG TN MA AE OM QA JO TH VN MY ID MV MU SC LK MX CU DO JM CV KE TZ'.split(' '));
const PARTNER = {
  check24: 'https://a.check24.net/misc/click.php?aid=18&pid=1153994&target_url=',
  gyg: 'RTQEAHP',  // GetYourGuide partner_id (steht ohnehin sichtbar in jedem Link)
  gygApp: 'https://gyg.me/atillabarbarossa-app', gygCode: 'ATILLABARBAROSSA5',   // App-Link und 5 % Rabatt (gilt in der App)
  esimCode: 'ATILLA10',   // 10 % bei eSIMurg, wird auf der Bezahlseite eingegeben
  abzCode: 'WELTKARTE15', abzText: '15 % auf deine eSIM',   // Geschenk beim Abzeichen; Code wird bei eSIMurg in Stripe angelegt, leer = ausgeblendet
  esim: 'https://esimurg.com/',  // eigener Shop; welche Seite zu welchem Land gehört, steht in daten/esim.json
  amexPlatinum: 'https://www.financeads.net/tc.php?t=66144C140129719T&subid=weltkarte', amexGold: 'https://www.financeads.net/tc.php?t=66144C140128910T&subid=weltkarte'
};
// Die Karten gibt es nur mit Wohnsitz in Deutschland, deshalb nur auf Deutsch (Entscheidung Atilla, 2026-12-20)
function amexKarten() {
  const z = (name, text, link) => `<a href="${esc(link)}" target="_blank" rel="noopener sponsored"><span><b>${name}</b>${text}</span><i>${t`Ansehen`}</i></a>`;
  return `<div class="amex"><strong>${t`Kreditkarte für deine Reise`}</strong>${z('American Express Platinum', t`Habe ich selbst. Mit Zugang zu Flughafen-Lounges weltweit.`, PARTNER.amexPlatinum)}${z('American Express Gold', t`Punkte sammeln mit Membership Rewards.`, PARTNER.amexGold)}<small>${t`Anzeige: Partnerlinks. Für Wohnsitz in Deutschland. Alle Konditionen direkt bei American Express.`}</small></div>`;
}
// Deutsch: offen. Türkisch: eingeklappt, weil viele, aber nicht alle in Deutschland wohnen (Entscheidung Atilla, 2026-12-21). Englisch: nichts.
let inDeAuf = false;
try { inDeAuf = localStorage.getItem('weltkarte.inde') === '1'; } catch (e) {}
function amex(c) {
  if (sp() === 'de') return amexKarten();
  if (sp() !== 'tr') return '';
  const paket = c && PAUSCHAL.has(c.a2) ? `<div class="paket"><a class="plink" href="${esc(pauschalLink(c.a2))}" target="_blank" rel="noopener sponsored">${esc(c.name)}: paket tatiller</a><small>Reklam: CHECK24 ortaklık bağlantısı, Almanya’dan kalkış, sayfa Almanca</small></div>` : '';
  return `<details class="inde"${inDeAuf ? ' open' : ''}><summary>🇩🇪 Almanya’da mı yaşıyorsun? <u>Sana özel fırsatlar</u></summary>${paket}${amexKarten()}</details>`;
}
// Berühmte Orte mit eigener GetYourGuide-Seite: Kennung, Name DE, TR, EN (Kennungen von getyourguide.com, 2026-12-21)
const TICKETS = {
  ES: [['alhambra-l2772', 'Alhambra', 'Elhamra Sarayı', 'Alhambra'], ['sagrada-familia-l2699', 'Sagrada Família', 'Sagrada Família', 'Sagrada Família'], ['moschee-kathedrale-von-cordoba-l4719', 'Mezquita Córdoba', 'Kurtuba Camii', 'Mezquita of Córdoba']],
  IT: [['kolosseum-l2619', 'Kolosseum', 'Kolezyum', 'Colosseum'], ['vatikanische-museen-l2738', 'Vatikanische Museen', 'Vatikan Müzeleri', 'Vatican Museums'], ['uffizien-galerie-l3953', 'Uffizien', 'Uffizi Galerisi', 'Uffizi Gallery']],
  FR: [['eiffelturm-l2600', 'Eiffelturm', 'Eyfel Kulesi', 'Eiffel Tower'], ['disneyland-paris-l2603', 'Disneyland Paris', 'Disneyland Paris', 'Disneyland Paris'], ['louvre-museum-l3224', 'Louvre', 'Louvre Müzesi', 'Louvre']],
  TR: [['kappadokien-l1400', 'Kappadokien', 'Kapadokya', 'Cappadocia'], ['topkapi-palast-l3534', 'Topkapı-Palast', 'Topkapı Sarayı', 'Topkapı Palace'], ['hagia-sophia-l2705', 'Hagia Sophia', 'Ayasofya', 'Hagia Sophia']],
  AE: [['burj-khalifa-l2703', 'Burj Khalifa', 'Burj Khalifa', 'Burj Khalifa'], ['scheich-zayid-moschee-l3682', 'Scheich-Zayid-Moschee', 'Şeyh Zayed Camii', 'Sheikh Zayed Mosque'], ['museum-der-zukunft-l167752', 'Museum der Zukunft', 'Gelecek Müzesi', 'Museum of the Future']],
  EG: [['pyramiden-von-gizeh-l4184', 'Pyramiden von Gizeh', 'Gize Piramitleri', 'Pyramids of Giza'], ['grosses-agyptisches-museum-l188477', 'Großes Ägyptisches Museum', 'Büyük Mısır Müzesi', 'Grand Egyptian Museum'], ['tal-der-konige-l73249', 'Tal der Könige', 'Krallar Vadisi', 'Valley of the Kings']],
  GB: [['london-eye-l2711', 'London Eye', 'London Eye', 'London Eye'], ['warner-bros-studio-london-l4745', 'Harry Potter Studios', 'Harry Potter Stüdyoları', 'Harry Potter Studios'], ['tower-of-london-l2708', 'Tower of London', 'Londra Kulesi', 'Tower of London']],
  NL: [['van-gogh-museum-l2695', 'Van Gogh Museum', 'Van Gogh Müzesi', 'Van Gogh Museum'], ['rijksmuseum-l2696', 'Rijksmuseum', 'Rijksmuseum', 'Rijksmuseum']],
  AT: [['schloss-schonbrunn-wien-l3940', 'Schloss Schönbrunn', 'Schönbrunn Sarayı', 'Schönbrunn Palace'], ['belvedere-l6596', 'Belvedere', 'Belvedere Sarayı', 'Belvedere']],
  DE: [['fernsehturm-berlin-l4285', 'Fernsehturm Berlin', 'Berlin Televizyon Kulesi', 'Berlin TV Tower']],
  US: [['freiheitsstatue-l2612', 'Freiheitsstatue', 'Özgürlük Heykeli', 'Statue of Liberty'], ['summit-one-vanderbilt-l165436', 'SUMMIT One Vanderbilt', 'SUMMIT One Vanderbilt', 'SUMMIT One Vanderbilt'], ['top-of-the-rock-aussichtsdeck-l3361', 'Top of the Rock', 'Top of the Rock', 'Top of the Rock']],
  CZ: [['prager-burg-l2720', 'Prager Burg', 'Prag Kalesi', 'Prague Castle']],
  HU: [['ungarisches-parlamentsgebaude-l3693', 'Parlament Budapest', 'Budapeşte Parlamentosu', 'Budapest Parliament'], ['szechenyi-thermalbad-l3695', 'Széchenyi-Bad', 'Széchenyi Kaplıcası', 'Széchenyi Baths']],
  MA: [['majorelle-garten-l3602', 'Jardin Majorelle', 'Majorelle Bahçesi', 'Jardin Majorelle'], ['bahia-palast-l3604', 'Bahia-Palast', 'Bahia Sarayı', 'Bahia Palace']]
};
// Must-Sees (Liste von Atilla freigegeben, 2026-12-22; Jerusalem bewusst nicht): id, Land, Breite, Länge, Name DE, TR, EN, GetYourGuide-Kennung ('' = kein Ticketknopf)
const MUST_GRUPPEN = [['wunder', '7 neue Weltwunder'], ['wahr', 'Wahrzeichen'], ['heilig', 'Heilige Orte'], ['natur', 'Naturwunder']];
const MUST = {
  wunder: [['mauer', 'CN', 40.4319, 116.5704, 'Chinesische Mauer', 'Çin Seddi', 'Great Wall of China', 'chinesische-mauer-l525'], ['petra', 'JO', 30.3285, 35.4444, 'Petra', 'Petra', 'Petra', 'petra-jordanien-l1624'],
    ['kolosseum', 'IT', 41.8902, 12.4922, 'Kolosseum', 'Kolezyum', 'Colosseum', 'kolosseum-l2619'], ['machu', 'PE', -13.1631, -72.545, 'Machu Picchu', 'Machu Picchu', 'Machu Picchu', 'machu-picchu-l1570'],
    ['christus', 'BR', -22.9519, -43.2105, 'Christus-Statue, Rio', 'Kurtarıcı İsa Heykeli, Rio', 'Christ the Redeemer, Rio', 'cristo-redentor-l3784'], ['chichen', 'MX', 20.6843, -88.5678, 'Chichén Itzá', 'Chichén Itzá', 'Chichén Itzá', 'chichen-itza-l785'],
    ['taj', 'IN', 27.1751, 78.0421, 'Taj Mahal', 'Tac Mahal', 'Taj Mahal', 'taj-mahal-l4856']],
  wahr: [['eiffel', 'FR', 48.8584, 2.2945, 'Eiffelturm', 'Eyfel Kulesi', 'Eiffel Tower', 'eiffelturm-l2600'], ['msm', 'FR', 48.6361, -1.5115, 'Mont-Saint-Michel', 'Mont-Saint-Michel', 'Mont-Saint-Michel', 'mont-saint-michel-l1805'],
    ['sagrada', 'ES', 41.4036, 2.1744, 'Sagrada Família', 'Sagrada Família', 'Sagrada Família', 'sagrada-familia-l2699'], ['alhambra', 'ES', 37.1761, -3.5881, 'Alhambra', 'Elhamra Sarayı', 'Alhambra', 'alhambra-l2772'],
    ['akropolis', 'GR', 37.9715, 23.7257, 'Akropolis', 'Akropolis', 'Acropolis', 'akropolis-von-athen-l3763'], ['pisa', 'IT', 43.723, 10.3966, 'Schiefer Turm von Pisa', 'Pisa Kulesi', 'Leaning Tower of Pisa', 'schiefer-turm-von-pisa-l2975'],
    ['markus', 'IT', 45.4341, 12.3388, 'Markusplatz, Venedig', 'San Marco Meydanı, Venedik', 'St Mark’s Square, Venice', 'saint-mark-s-basilica-l3934'], ['bigben', 'GB', 51.5007, -0.1246, 'Big Ben & Westminster', 'Big Ben ve Westminster', 'Big Ben & Westminster', 'westminster-abbey-l2710'],
    ['stonehenge', 'GB', 51.1789, -1.8262, 'Stonehenge', 'Stonehenge', 'Stonehenge', 'stonehenge-l522'], ['brandenburg', 'DE', 52.5163, 13.3777, 'Brandenburger Tor', 'Brandenburg Kapısı', 'Brandenburg Gate', ''],
    ['neuschwanstein', 'DE', 47.5576, 10.7498, 'Schloss Neuschwanstein', 'Neuschwanstein Şatosu', 'Neuschwanstein Castle', 'schloss-neuschwanstein-l528'], ['koeln', 'DE', 50.9413, 6.9583, 'Kölner Dom', 'Köln Katedrali', 'Cologne Cathedral', ''],
    ['karlsbruecke', 'CZ', 50.0865, 14.4114, 'Karlsbrücke, Prag', 'Karl Köprüsü, Prag', 'Charles Bridge, Prague', ''], ['mostar', 'BA', 43.3373, 17.815, 'Alte Brücke, Mostar', 'Mostar Köprüsü', 'Old Bridge, Mostar', ''],
    ['roterplatz', 'RU', 55.7539, 37.6208, 'Roter Platz, Moskau', 'Kızıl Meydan, Moskova', 'Red Square, Moscow', ''], ['gizeh', 'EG', 29.9792, 31.1342, 'Pyramiden von Gizeh', 'Gize Piramitleri', 'Pyramids of Giza', 'pyramiden-von-gizeh-l4184'],
    ['hagia', 'TR', 41.0086, 28.9802, 'Hagia Sophia', 'Ayasofya', 'Hagia Sophia', 'hagia-sophia-l2705'], ['burj', 'AE', 25.1972, 55.2744, 'Burj Khalifa', 'Burj Khalifa', 'Burj Khalifa', 'burj-khalifa-l2703'],
    ['freiheit', 'US', 40.6892, -74.0445, 'Freiheitsstatue', 'Özgürlük Heykeli', 'Statue of Liberty', 'freiheitsstatue-l2612'], ['goldengate', 'US', 37.8199, -122.4783, 'Golden Gate Bridge', 'Golden Gate Köprüsü', 'Golden Gate Bridge', ''],
    ['oper', 'AU', -33.8568, 151.2153, 'Sydney Opera House', 'Sidney Opera Binası', 'Sydney Opera House', 'sydney-opera-house-l3729'], ['angkor', 'KH', 13.4125, 103.867, 'Angkor Wat', 'Angkor Wat', 'Angkor Wat', 'angkor-wat-l4091'],
    ['fushimi', 'JP', 34.9671, 135.7727, 'Fushimi Inari, Kyoto', 'Fushimi Inari, Kyoto', 'Fushimi Inari, Kyoto', '']],
  heilig: [['mekka', 'SA', 21.4225, 39.8262, 'Mekka, Kaaba', 'Mekke, Kâbe', 'Mecca, Kaaba', ''], ['medina', 'SA', 24.4672, 39.6111, 'Medina, Prophetenmoschee', 'Medine, Mescid-i Nebevi', 'Medina, Prophet’s Mosque', ''],
    ['santiago', 'ES', 42.8806, -8.5446, 'Santiago de Compostela', 'Santiago de Compostela', 'Santiago de Compostela', 'santiago-de-compostela-l153'], ['petersdom', 'VA', 41.9022, 12.4539, 'Petersdom, Vatikan', 'Aziz Petrus Bazilikası, Vatikan', 'St Peter’s Basilica, Vatican', 'petersdom-l2617'],
    ['mezquita', 'ES', 37.8789, -4.7794, 'Mezquita von Córdoba', 'Kurtuba Camii', 'Mezquita of Córdoba', 'moschee-kathedrale-von-cordoba-l4719'], ['mevlana', 'TR', 37.8707, 32.5048, 'Mevlana-Museum, Konya', 'Mevlana Müzesi, Konya', 'Mevlana Museum, Konya', ''],
    ['blaue', 'TR', 41.0054, 28.9768, 'Blaue Moschee, Istanbul', 'Sultanahmet Camii', 'Blue Mosque, Istanbul', '']],
  natur: [['kappadokien', 'TR', 38.6431, 34.8289, 'Kappadokien', 'Kapadokya', 'Cappadocia', 'kappadokien-l1400'], ['pamukkale', 'TR', 37.9204, 29.1212, 'Pamukkale', 'Pamukkale', 'Pamukkale', 'pamukkale-l1476'],
    ['santorini', 'GR', 36.3932, 25.4615, 'Santorini', 'Santorini', 'Santorini', 'santorini-l753'], ['plitvice', 'HR', 44.8654, 15.582, 'Plitvicer Seen', 'Plitvice Gölleri', 'Plitvice Lakes', 'plitvice-lakes-national-park-l1326'],
    ['geiranger', 'NO', 62.1015, 7.094, 'Geirangerfjord', 'Geiranger Fiyordu', 'Geirangerfjord', 'geirangerfjord-l117500'], ['matterhorn', 'CH', 45.9763, 7.6586, 'Matterhorn', 'Matterhorn', 'Matterhorn', 'zermatt-l1514'],
    ['grandcanyon', 'US', 36.1069, -112.1129, 'Grand Canyon', 'Büyük Kanyon', 'Grand Canyon', 'grand-canyon-l489'], ['niagara', 'CA', 43.0896, -79.0849, 'Niagarafälle', 'Niagara Şelalesi', 'Niagara Falls', 'niagarafalle-l283'],
    ['iguazu', 'AR', -25.6953, -54.4367, 'Iguazú-Wasserfälle', 'Iguazú Şelaleleri', 'Iguazú Falls', 'iguazu-falls-argentina-l540'], ['victoria', 'ZW', -17.9243, 25.8572, 'Victoriafälle', 'Victoria Şelalesi', 'Victoria Falls', 'victoria-falls-l725'],
    ['halong', 'VN', 20.9101, 107.1839, 'Halong-Bucht', 'Ha Long Körfezi', 'Ha Long Bay', 'ha-long-bay-l934'], ['uluru', 'AU', -25.3444, 131.0369, 'Uluru', 'Uluru', 'Uluru', 'uluru-l1899'],
    ['fuji', 'JP', 35.3606, 138.7274, 'Mount Fuji', 'Fuji Dağı', 'Mount Fuji', 'mount-fuji-l7924']]
};
const MUSTL = Object.entries(MUST).flatMap(([g, l]) => l.map(([id, a2, lat, lng, de, tr, en, gyg]) => ({id, g, a2, lat, lng, n: {de, tr, en}, gyg})));
// Imperien (Idee von Atilla, 2026-12-24): id, Name, Stand, Ausschnitt [West, Süd, Ost, Nord], heutige Länder, Stufen Bronze/Silber/Gold.
// Ein Land zählt, wenn ein deutlicher Teil dazugehörte; Quellen und Grenzfälle stehen in imperien-quellen.md.
const REICHE = [
  ['rom', 'Römisches Reich', 'um 117, unter Kaiser Trajan', [-9, 26, 46, 55], 'IT VA SM ES PT AD FR MC BE LU NL DE CH LI AT SI HR HU BA ME AL XK MK GR BG RS RO GB MT CY KKTC TR SY LB IL PS JO EG LY TN DZ MA AM IQ SA', [10, 20, 35]],
  ['osman', 'Osmanisches Reich', 'zu verschiedenen Zeiten, mit Vasallen und Schutzgebieten', [-8, 9, 50, 49], 'TR KKTC CY GR BG MK XK AL ME BA RS HR HU SK RO UA SY LB IL PS JO IQ KW SA YE EG LY TN DZ MD GE AM AZ IR RU QA SD SS UG ER DJ SO ET TD NE MA ID', [8, 18, 28],
    {MD: 'Fürstentum Moldau, Vasall', GE: 'Westgeorgien, Vasallen', AM: 'zeitweise, 16. und 18. Jahrhundert', AZ: 'zeitweise, 16. und 18. Jahrhundert', IR: 'Täbris, zeitweise', RU: 'Asow und Taman, Provinz Kefe', QA: '1871 bis 1915', SD: 'Sawakin, später über Ägypten', SS: 'über Ägypten, 19. Jahrhundert', UG: 'Norden, über Ägypten', MA: 'Fès, kurz 1554 und 1576 bis 1578',
      ER: 'Massaua, Provinz Habesch', DJ: 'Küste, Provinz Habesch', SO: 'Zeila im Norden', ET: 'Harar, über Ägypten', TD: 'Tibesti und Wadai', NE: 'Oase Kawar; Agadez laut Überlieferung', ID: 'Sultanat Aceh, Schutzgebiet'}],
  ['hrr', 'Heiliges Römisches Reich', 'um 1250, zur Zeit der Staufer', [3, 42.5, 18, 54.5], 'DE AT CH LI LU BE NL CZ SI IT FR MC PL HR', [5, 9, 12]],
  ['habsburg', 'Habsburgerreich', 'Österreich-Ungarn, 1914', [9.5, 42, 26.5, 51], 'AT HU CZ SK SI HR BA PL UA RO RS ME IT', [5, 9, 12]],
  ['mongol', 'Mongolenreich', 'um 1279, mit den vier Khanaten', [28, 22, 128, 58], 'MN CN RU KZ KG UZ TJ TM AF IR IQ AZ AM GE TR UA BY MD KP KR', [4, 8, 12]],
  ['timur', 'Timuridenreich', 'um 1405, beim Tod Timurs', [36, 24, 78, 48], 'UZ TJ TM KG KZ AF IR IQ AZ AM GE TR PK IN', [3, 6, 9]],
  ['zar', 'Russisches Zarenreich', '1914, vor dem Ersten Weltkrieg', [20, 36, 135, 68], 'RU FI EE LV LT BY UA MD PL GE AM AZ KZ UZ TM KG TJ TR', [4, 9, 14]]
].map(([id, name, zeit, box, l, stufen, rand = {}]) => ({id, rand, get name() { return t(name); }, get zeit() { return t(zeit); }, box, liste: l.split(' '), stufen, reich: true}));
const STUFEN = ['Bronze', 'Silber', 'Gold'], METALLE = ['b', 's', 'g'];
const mustVon = id => MUSTL.find(m => m.id === id);
const tickets = a2 => TICKETS[a2] ? `<div class="tickets"><b>${t`Tickets für berühmte Orte`}</b><div class="knopfreihe">${TICKETS[a2].map(x => gygKnopf(gygSeite(x[0]), '🎟 ' + x[{de: 1, tr: 2, en: 3}[sp()]])).join('')}</div></div>` : '';
// Nur geprüfte Direktseiten (daten/gyg.json); ohne Eintrag gibt es keinen Knopf.
let GYG = {l: {}, s: {}};
const gygLink = (a2, stadt) => {
  const slug = stadt ? (GYG.s[a2] || {})[stadt] : GYG.l[a2];
  return slug ? gygSeite(slug) : '';
};
const gygSeite = slug => `https://www.getyourguide.com/${{de: 'de-de', tr: 'tr-tr', en: 'en-gb'}[sp()]}/${slug}/?partner_id=${encodeURIComponent(PARTNER.gyg)}`;
const gygKnopf = (url, text, klein, label) => url ? `<a class="plink${klein ? ' klein' : ''}" href="${esc(url)}" target="_blank" rel="noopener sponsored"${label ? ` aria-label="${esc(label)}"` : ''}>${text}</a>` : '';
let ESIM = {};
// Angebote für genau dieses Land: in zwei Wochen bis in einem Jahr, eine Woche, zwei Erwachsene; Kennungen aus daten/check24.json
let C24 = {};
function pauschalLink(a2) {
  const basis = 'https://www.check24.net/pauschalreisen-vergleich/?pid=1153994', l = C24[a2];
  const tag = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  return PARTNER.check24 + encodeURIComponent(!l ? basis : basis + (l[0] ? '#/suche/region?' : '#/suche/hotel?') + new URLSearchParams({...(l[0] ? {countryId: l[0]} : {}), areaId: l[1].join(','), areaSort: 'topregion',
    departureDate: tag(14), returnDate: tag(350), days: '1w', ds: 'r', kopa: 6, pageArea: 'package', roomAllocation: 'A-A', tid5: 1153994, transportType: 'flight'}));
}
const rabatt = (titel, hinweis, code, link, knopf, kurz = '') => `<div class="rz"><div><strong>${titel}</strong><span>${hinweis}</span><em>${kurz}</em></div>
  <button data-code="${code}" aria-label="${t`Rabattcode ${code} kopieren`}">${code}<i>${t`Kopieren`}</i></button><a href="${link}" target="_blank" rel="noopener sponsored">${knopf}</a></div>`;
const esimLink = a2 => ESIM[a2] ? `${PARTNER.esim}${sp()}/esim/` + ESIM[a2] + '?utm_source=weltkarte' : '';
// Orts- und Ländernamen: gespeichert wird immer der deutsche Name, angezeigt der in der gewählten Sprache
let NAMEN = {l: {}, s: {}};
const ladeNamen = async () => { NAMEN = sp() === 'de' ? {l: {}, s: {}} : await laden(`daten/namen-${sp()}.json?v=48`); };
const on = (c, n) => (NAMEN.s[c.a2] || {})[n] || n;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ı/g, 'i');
const KKTC_FLAGGE = '<svg viewBox="0 0 30 20" width="1.25em" height="0.85em" style="vertical-align:-0.1em;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.15)" aria-label="Flagge Nordzypern"><rect width="30" height="20" fill="#fff"/><rect y="2" width="30" height="2" fill="#e30a17"/><rect y="16" width="30" height="2" fill="#e30a17"/><circle cx="13" cy="10" r="4" fill="#e30a17"/><circle cx="14" cy="10" r="3.2" fill="#fff"/><polygon fill="#e30a17" points="16.6,10 18.9,9.2 18.9,10.8 17.5,8.8 17.5,11.2"/></svg>';
const flagge = a2 => a2 === 'KKTC' ? KKTC_FLAGGE : String.fromCodePoint(...[...a2].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => matchMedia('(min-width: 900px)').matches;

let st = {l: [], s: {}, w: [], m: []};
try {
  const x = JSON.parse(localStorage.getItem(SPEICHER));
  if (x && Array.isArray(x.l)) st = {l: x.l, s: x.s || {}, w: x.w || [], m: Array.isArray(x.m) ? x.m : [], t: x.t || 0, n: typeof x.n === 'string' ? x.n : ''};
} catch (e) {}
let besucht = new Set(st.l);
let wunsch = new Set(st.w);
const sichern = () => {
  const neu = JSON.stringify([st.l, st.s, st.w, st.n || '', st.m]);
  if (neu !== letzter) { if (letzter !== null) st.t = Date.now(); letzter = neu; wolkeSpeichern(); }
  try { localStorage.setItem(SPEICHER, JSON.stringify(st)); } catch (e) {}
  mitnehmen();
};
let letzter = null;

// ---------- iPhone: Karte in der Adresse mitnehmen ----------
// Die App auf dem Home-Bildschirm hat einen eigenen, leeren Speicher. Sie startet aber mit der Adresse, von der aus sie
// hinzugefügt wurde. Darum steht die Karte auf dem iPhone hinter #d=. Dieser Teil der Adresse geht nie an einen Server.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && !/Android/.test(navigator.userAgent));
const ALSAPP = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const paketLesen = h => {
  try {
    const b = (h.match(/^#d=([A-Za-z0-9_-]+)$/) || [])[1]; if (!b) return null;
    const [l, s, w, m, n] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const ok = x => Array.isArray(x) ? x.filter(y => typeof y === 'string' && y.length < 80 && !/[<>"&]/.test(y)) : [], land = x => /^[A-Z]{2,4}$/.test(x);
    const d = {l: ok(l).filter(land), s: {}, w: ok(w).filter(land), m: ok(m), n: typeof n === 'string' ? n.slice(0, 24) : ''};
    for (const [k, v] of Object.entries(s || {})) if (land(k)) d.s[k] = ok(v);
    return d.l.length || d.w.length || d.m.length ? d : null;
  } catch (e) { return null; }
};
const paket = paketLesen(location.hash);
let paketOffen = !!(IOS && !ALSAPP && paket && !st.l.length && !st.w.length);   // bis zur Antwort auf „übernehmen?“ bleibt die Adresse stehen
function mitnehmen() {
  if (!IOS || ALSAPP || (location.hash && !location.hash.startsWith('#d='))) return;
  try {
    const leer = !st.l.length && !st.w.length && !st.m.length;
    if (paketOffen && leer) return;
    const packen = s => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([st.l, s, st.w, st.m, st.n || ''])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    let p = leer ? '' : packen(st.s); if (p.length > 12000) p = packen({});
    if (location.hash !== (p && '#d=' + p)) history.replaceState(null, '', location.pathname + location.search + (p && '#d=' + p));
  } catch (e) {}
}
function paketNehmen(d) {
  st.l = vereint(st.l, d.l); st.w = vereint(st.w, d.w); st.m = vereint(st.m, d.m);
  for (const [k, v] of Object.entries(d.s)) st.s[k] = vereint(st.s[k], v);
  if (!st.n) st.n = d.n;
}

// ---------- Freiwillige Sicherung online ----------
// Erst wenn jemand „Karte sichern“ antippt. Der geheime Code steckt im Sicherungslink (#k=…);
// in der Datenbank (Supabase, Tabelle weltkarte_sicherungen) liegt nur sein Hash, dazu der selbst gewählte Name, keine E-Mail.
const WOLKE = {url: 'https://juzqurkpphkvjkfjjgtd.supabase.co/rest/v1/rpc/', key: 'sb_publishable_9Pc4o3SBfwygGcsz2ITq8g_oavyuZLf'};
const HEIM = 'https://atillabarbarossa.com/weltkarte', heim = () => HEIM + (sp() === 'de' ? '' : '/' + sp());
const nurVorschau = /claude/.test(location.hostname);   // dort sind Verbindungen nach außen gesperrt
if (location.hostname === 'atillabarbarossa.com') {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', e => ({...e, url: e.url.split(/[?#]/)[0]}));
  const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.append(s);
  fetch('/api/weltkarte/aufruf?s=' + sp(), {method: 'POST', keepalive: true}).catch(() => {});   // eigener Zähler: nur Tag und Sprache
}
const CODE = /^[A-Za-z0-9_-]{22}$/;
let code = null, wolkeTimer = null;
try { code = localStorage.getItem('weltkarte.code'); if (!CODE.test(code || '')) code = null; } catch (e) {}
const linkCode = (location.hash.match(/^#k=([A-Za-z0-9_-]{22})$/) || [])[1] || null;
const merkeCode = c => { code = c; try { c ? localStorage.setItem('weltkarte.code', c) : localStorage.removeItem('weltkarte.code'); } catch (e) {} };
const sicherLink = () => (/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname : heim()) + '#k=' + code;
async function ruf(name, daten) {
  const a = await fetch(WOLKE.url + 'weltkarte_' + name, {method: 'POST', headers: {apikey: WOLKE.key, 'Content-Type': 'application/json'}, body: JSON.stringify(daten)});
  if (!a.ok) throw new Error(name + ' ' + a.status);
  return a.status === 204 ? null : a.json();
}
function status(text) {
  const e = document.getElementById('status'); if (!e) return;
  e.innerHTML = `<button id="sichernauf">${text || (code ? t`Online gesichert` : t`Nur auf diesem Gerät`)}${code || nurVorschau ? '' : ` · <u>${t`Karte sichern`}</u>`}</button>`;
}
async function wolkeJetzt() {
  clearTimeout(wolkeTimer); wolkeTimer = null;
  if (!code) return;
  try { await ruf('sichern', {code, daten: st}); status(); }
  catch (e) { console.warn('Sichern fehlgeschlagen:', e.message); status(t`Gerade offline, auf dem Gerät gespeichert`); throw e; }
}
function wolkeSpeichern() { if (code) { clearTimeout(wolkeTimer); wolkeTimer = setTimeout(() => wolkeJetzt().catch(() => {}), 1200); } }
const vereint = (a, b) => [...new Set([...(a || []), ...(b || [])])];
// Beim Start und beim Zurückkommen: die neuere Fassung gilt. Beim ersten Öffnen eines Sicherungslinks wird zusammengeführt.
async function wolkeLaden(fertig, zuerst) {
  if (nurVorschau) return status();
  const neuCode = zuerst === true ? linkCode : zuerst;   // aus der Adresse oder in der App eingefügt
  if (neuCode && neuCode !== code) {
    try {
      const d = await ruf('holen', {code: neuCode});
      if (!d) { status(); return 'weg'; }
      merkeCode(neuCode);
      st.l = vereint(st.l, d.l); st.w = vereint(st.w, d.w); st.m = vereint(st.m, d.m);
      for (const [k, v] of Object.entries(d.s || {})) st.s[k] = vereint(st.s[k], v);
      if (!st.n && typeof d.n === 'string') st.n = d.n;
      fertig(); status(); return 'neu';
    } catch (e) { status(t`Sicherung gerade nicht erreichbar`); return 'fehler'; }
  }
  status();
  if (!code || wolkeTimer) return;
  try {
    const d = await ruf('holen', {code});
    if (d && Array.isArray(d.l) && (d.t || 0) > (st.t || 0)) { st = {l: d.l, s: d.s || {}, w: d.w || [], m: Array.isArray(d.m) ? d.m : [], t: d.t, n: typeof d.n === 'string' && d.n ? d.n : st.n}; letzter = JSON.stringify([st.l, st.s, st.w, st.n || '', st.m]); fertig(); }
    else if (!d) { merkeCode(null); status(); }   // auf einem anderen Gerät gelöscht: nicht heimlich neu anlegen
    else if ((d.t || 0) < (st.t || 0)) await wolkeJetzt();
  } catch (e) { status(t`Gerade offline, auf dem Gerät gespeichert`); }
}

const laden = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
// Alter Schreibfehler in den Ortsdaten
if (st.s.TR) st.s.TR = st.s.TR.map(n => n === 'Tralleis' ? 'Aydın' : n);
Promise.all([ladeNamen().then(() => null), laden('daten/welt.json?v=48'), laden('daten/laender.json?v=48'), laden('daten/staedte.json?v=48'), laden('daten/gyg.json?v=48'), laden('daten/esim.json?v=48'), laden('daten/check24.json?v=48')])
  .then(a => start(a.slice(1)))
  .catch(err => { $('#laden').textContent = t`Die Karte konnte nicht geladen werden.`; console.error(err); });

function start([welt, laender, staedte, gyg, esim, c24]) {
  GYG = gyg; ESIM = esim; C24 = c24;
  $('#laden').remove();
  const benennen = () => { laender.forEach(c => { c.de = c.de || c.name; c.name = NAMEN.l[c.a2] || c.de; c.q = norm(c.name); }); laender.sort((a, b) => a.name.localeCompare(b.name, sp())); };
  benennen();
  ALLE = laender.length;
  const perN3 = {};
  laender.forEach(c => { perN3[c.n3] = c; c.st = staedte[c.a2] || null; });
  // Somaliland gehört auf dieser Karte zu Somalia: beide Flächen ohne Grenze zusammenlegen
  { const g = welt.objects.countries.geometries, a = g.find(x => x.id === '706'), b = g.find(x => x.properties?.name === 'Somaliland');
    if (a && b) { const m = topojson.mergeArcs(welt, [a, b]); a.type = m.type; a.arcs = m.arcs; g.splice(g.indexOf(b), 1); } }
  const feats = topojson.feature(welt, welt.objects.countries).features;
  feats.forEach(f => { f.c = perN3[f.id] || null; });
  const klein = laender.filter(c => c.fl < 3000);
  const gesamt = {}; KO.forEach(k => { gesamt[k] = laender.filter(c => c.k === k).length; });

  let aktuell = null, suche = '', k = 1, vorher = null;

  // ---------- Werte ----------
  const orte = c => st.s[c.a2] || [];
  const treffer = c => c.st ? c.st.filter(x => orte(c).includes(x[0])).length : 0;
  const anteil = c => c.st ? treffer(c) / c.st.length : null;
  const farbe = d3.interpolateRgb('#ffad94', '#c92a0a');
  // Ist ein Imperium offen, zeigt die Karte nur dieses: Gold = gehört dazu, Orange = dazu und besucht
  let reich = null, reichGemalt = null;
  const reichAn = () => reich && reiter === 'abz' && !aktuell && !suche;
  const reichFarbe = (r, c, rest) => !r.liste.includes(c.a2) ? rest : besucht.has(c.a2) ? '#ff7a55' : r.rand[c.a2] ? '#e9dcb8' : '#d8bd84';
  const fuellung = c => {
    if (!besucht.has(c.a2)) return wunsch.has(c.a2) ? '#ffd27a' : null;
    return c.st ? farbe(Math.min(1, anteil(c) * 1.6)) : '#ff7d5c';
  };

  // ---------- Karte ----------
  const svg = d3.select('#karte');
  const g = svg.append('g');
  const proj = d3.geoNaturalEarth1();
  const pfad = d3.geoPath(proj);
  const kugel = g.append('path').datum({type: 'Sphere'}).attr('class', 'kugel');
  const flaechen = g.append('g').selectAll('path').data(feats).join('path')
    .attr('class', f => f.c ? 'land' : 'land fremd')
    .on('click', (e, f) => { if (f.c) oeffne(f.c); });
  flaechen.filter(f => f.c).append('title').text(f => f.c.name);
  const punkte = g.append('g').selectAll('circle').data(klein).join('circle').attr('class', 'mini')
    .on('click', (e, c) => oeffne(c));
  punkte.append('title').text(c => c.name);
  const pins = g.append('g').attr('class', 'pins');
  const mpins = g.append('g').attr('class', 'mpins');   // Must-Sees auf der flachen Karte

  const zoom = d3.zoom().scaleExtent([1, 60]).on('zoom', e => {
    k = e.transform.k;
    g.attr('transform', e.transform);
    groessen();
  });
  zoom.clickDistance(6);
  svg.call(zoom).on('dblclick.zoom', null);

  // Ist ein Land offen, zählt beim Tippen der nächstgelegene Punkt. So muss man ihn nicht genau treffen.
  svg.node().addEventListener('click', e => {
    if (!aktuell || !aktuell.st) return;
    const r = svg.node().getBoundingClientRect(), t = d3.zoomTransform(svg.node());
    const [x, y] = t.invert([e.clientX - r.left, e.clientY - r.top]);
    const maus = e.pointerType === 'mouse';
    const kand = aktuell.st.map(s => {
      const p = proj([s[2], s[1]]);
      return {n: s[0], d: Math.hypot(p[0] - x, p[1] - y) * t.k};
    }).filter(q => q.d < (maus ? 16 : 44)).sort((a, b) => a.d - b.d);
    if (!maus && (kand.length > 1 && kand[1].d - kand[0].d < 14 || kand.length && kand[0].d > 28)) {
      e.stopPropagation();
      return waehlen(kand.map(q => q.n), e.clientX, e.clientY);
    }
    const nah = kand.length ? kand[0].n : null;
    const f = d3.select(e.target).datum();
    if (nah) {
      e.stopPropagation();
      stadt(aktuell, nah);
      toast(orte(aktuell).includes(nah) ? t`${on(aktuell, nah)} abgehakt` : t`${on(aktuell, nah)} entfernt`, true);
    } else if (e.target.classList.contains('land') && f && f.c === aktuell) {
      e.stopPropagation();   // schon offen: nicht neu zoomen
    }
  }, true);

  let dichte = 1;   // typischer Abstand zum nächsten Ort, damit sich Punkte nicht verdecken
  function groessen() {
    punkte.attr('r', 3.2 / k);
    pins.selectAll('circle').attr('r', Math.max(3.5, Math.min(7, dichte * k * .45)) / k).attr('stroke-width', 2 / k);
    pins.selectAll('text').attr('font-size', 13 / k).attr('dy', -11 / k).attr('stroke-width', 3 / k);
    mpins.selectAll('circle').attr('r', 5.5 / k).attr('stroke-width', 1.5 / k);
    mpins.selectAll('text').attr('font-size', 13 / k).attr('dy', -12 / k).attr('stroke-width', 3 / k);
  }

  function blattOben() {
    if (desktop()) return innerHeight;
    return $('#blatt').getBoundingClientRect().top;
  }
  function sichtbar(hoehe) {
    const r = svg.node().getBoundingClientRect();
    const oben = $('#kopf').getBoundingClientRect().bottom + 4;
    const unten = desktop() ? r.height - 12 : (hoehe ?? blattOben()) - 12;
    return {x: 12, y: oben, w: r.width - 24, h: Math.max(80, unten - oben)};
  }

  let groesse = '';
  function anlegen() {
    const q = svg.node().getBoundingClientRect(), neu = q.width + 'x' + q.height;
    if (neu === groesse) return;
    const t = d3.zoomTransform(svg.node()), m = [q.width / 2, q.height / 2];
    const mitte = groesse && t.k > 1 ? proj.invert(t.invert(m)) : null, alt = proj.scale();
    groesse = neu;
    const v = sichtbar(desktop() ? null : innerHeight - 104);
    proj.fitExtent([[v.x, v.y], [v.x + v.w, v.y + v.h]], {type: 'Sphere'});
    kugel.attr('d', pfad);
    flaechen.attr('d', pfad);
    punkte.attr('cx', c => proj([c.lng, c.lat])[0]).attr('cy', c => proj([c.lng, c.lat])[1]);
    mpinsLage();
    const r = svg.node().getBoundingClientRect();
    zoom.translateExtent([[-r.width * .5, -r.height * .5], [r.width * 1.5, r.height * 1.5]]);
    zeigePins(aktuell);
    groessen();
    if (mitte) {
      const p = proj(mitte), s = Math.max(1, Math.min(60, t.k * alt / proj.scale()));
      svg.interrupt().call(zoom.transform, d3.zoomIdentity.translate(m[0], m[1]).scale(s).translate(-p[0], -p[1]));
    }
  }

  function hauptteil(f) {
    if (f.geometry.type !== 'MultiPolygon') return f;
    let best = null, max = -1;
    for (const p of f.geometry.coordinates) {
      const t = {type: 'Polygon', coordinates: p}, a = d3.geoArea(t);
      if (a > max) { max = a; best = t; }
    }
    return best;
  }

  function hinzoomen(c, hoehe) {
    if (!flach && globus) return zeigeLand3(c, hoehe);
    let x0, y0, x1, y1;
    const f = feats.find(f => f.c === c);
    if (c.st) {
      const p = c.st.map(s => proj([s[2], s[1]]));
      x0 = d3.min(p, q => q[0]); x1 = d3.max(p, q => q[0]); y0 = d3.min(p, q => q[1]); y1 = d3.max(p, q => q[1]);
    } else if (f && c.fl >= 3000) {
      [[x0, y0], [x1, y1]] = pfad.bounds(hauptteil(f));
    } else {
      const p = proj([c.lng, c.lat]); x0 = p[0] - 2; x1 = p[0] + 2; y0 = p[1] - 2; y1 = p[1] + 2;
    }
    const v = sichtbar(hoehe);
    const s = Math.max(1, Math.min(40, 0.82 / Math.max((x1 - x0) / v.w, (y1 - y0) / v.h)));
    const t = d3.zoomIdentity.translate(v.x + v.w / 2, v.y + v.h / 2).scale(s).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(ruhig ? 0 : 750).call(zoom.transform, t);
  }

  // ---------- 3D-Globus ----------
  let globus = null, flach = true, nah3 = null;
  try { flach = localStorage.getItem('weltkarte.ansicht') === 'flach'; } catch (e) { flach = false; }
  const buehne = d3.select('#nadeln'), gMini = buehne.append('g'), gPins = buehne.append('g').attr('class', 'pins');
  const gMust = buehne.append('g').attr('class', 'mpins');
  const box = new Map(feats.map(f => [f, d3.geoBounds(f)]));
  const drin = ll => ll && feats.find(f => {
    const [[a, b], [c, d]] = box.get(f);
    return f.c && ll[1] >= b && ll[1] <= d && (a <= c ? ll[0] >= a && ll[0] <= c : ll[0] >= a || ll[0] <= c) && d3.geoContains(f, ll);
  });
  const index = new Map(feats.map((f, i) => [f.c, i]));
  const farbe3 = d3.interpolateRgb('#ff7a55', '#c81f04');   // kräftiger als auf der flachen Karte
  const fuellung3 = c => reichAn() ? reichFarbe(reich, c, '#b9b5a6') : besucht.has(c.a2) ? farbe3(Math.min(1, (anteil(c) || 0) * 1.6)) : wunsch.has(c.a2) ? '#ffc04d' : '#efe4cf';
  const hoch = c => reichAn() ? (!reich.liste.includes(c.a2) ? .005 : besucht.has(c.a2) ? .04 : .022) : besucht.has(c.a2) ? .032 + .03 * Math.min(1, (anteil(c) || 0) * 1.6) : wunsch.has(c.a2) ? .016 : .006;
  function malen3() {
    if (!globus) return;
    globus.malen(i => { const c = feats[i].c; return c ? [fuellung3(c), hoch(c)] : ['#b9b5a6', .005]; }, aktuell ? index.get(aktuell) ?? -1 : -1);
    flagge3();
    gMini.selectAll('circle').style('fill', c => fuellung3(c));
  }
  // Flagge als Bild: aus dem Emoji des Geräts (Windows hat keine, dann bleibt die Fläche einfarbig)
  async function flaggenBild(a2) {
    const cv = document.createElement('canvas'), x = cv.getContext('2d', {willReadFrequently: true});
    if (a2 === 'KKTC') {
      const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(KKTC_FLAGGE.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/width="1.25em" height="0.85em" style="[^"]*"/, 'width="300" height="200"'));
      await i.decode(); cv.width = 300; cv.height = 200; x.drawImage(i, 0, 0, 300, 200); return cv;
    }
    cv.width = 260; cv.height = 220; x.font = '160px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(flagge(a2), 20, 110);
    const d = x.getImageData(0, 0, 260, 220).data; let l = 260, o = 220, r = 0, u = 0, bunt = 0;
    for (let i = 0; i < 260 * 220; i++) if (d[i * 4 + 3] > 200) {
      const a = i % 260, b = i / 260 | 0; l = Math.min(l, a); r = Math.max(r, a); o = Math.min(o, b); u = Math.max(u, b);
      if (Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 60) bunt++;
    }
    if (bunt < 400) return null;
    const b = (r - l) * .95, h = (u - o) * .86, z = document.createElement('canvas'); z.width = Math.round(b); z.height = Math.round(h);   // Rand und Welle abschneiden
    z.getContext('2d').drawImage(cv, l + (r - l) * .025, o + (u - o) * .07, b, h, 0, 0, z.width, z.height); return z;
  }
  let flaggeVon = null;
  async function flagge3() {
    const c = aktuell, f = c && feats.find(f => f.c === c);
    if (!globus || flaggeVon === c) return;
    flaggeVon = c; globus.flagge(null);
    if (!f) return;
    const b = await flaggenBild(c.a2).catch(() => null);
    if (b && aktuell === c) globus.flagge(b, d3.geoBounds(hauptteil(f)), .34);
  }
  function pins3(c) {
    gPins.selectAll('g').data(c && c.st ? c.st.map(s => ({c, n: s[0], lng: s[2], lat: s[1]})) : [], x => x.c.a2 + x.n).join(en => {
      const n = en.append('g'); n.append('circle').attr('stroke-width', 2); n.append('text').attr('font-size', 13).attr('dy', -11).attr('stroke-width', 3);
      return n;
    }).classed('an', x => orte(x.c).includes(x.n));
    gPins.selectAll('g').select('text').text(x => on(x.c, x.n));
    gPins.selectAll('g.an').raise();
  }
  function nachBild() {   // Punkte und Namen folgen dem Globus
    const weit = globus ? globus.stand.h : 2;
    gMini.selectAll('circle').each(function (c) {
      const p = globus.ort(c.lng, c.lat, index.get(c));
      this.setAttribute('cx', p.x); this.setAttribute('cy', p.y); this.style.display = p.v && c !== aktuell ? '' : 'none';
    }).attr('r', weit > 1 ? 2.6 : 5);
    const l = [];
    gPins.selectAll('g').each(function (x) {
      const p = globus.ort(x.lng, x.lat, index.get(x.c)); x.p = p; l.push(p);
      this.setAttribute('transform', `translate(${p.x},${p.y})`); this.style.display = p.v ? '' : 'none';
    });
    mustNachBild();
    if (l.length) {
      const d = l.length > 1 ? d3.median(l, a => d3.min(l, b => a === b ? Infinity : Math.hypot(a.x - b.x, a.y - b.y))) : 99;
      gPins.selectAll('circle').attr('r', Math.max(3.5, Math.min(7, d * .45)));
    }
  }
  function mustNachBild() {
    gMust.selectAll('g').each(function (m) {
      if (m.i === undefined) m.i = index.get(laender.find(c => c.a2 === m.a2)) ?? -1;
      const p = globus.ort(m.lng, m.lat, m.i); m.p = p;
      this.setAttribute('transform', `translate(${p.x},${p.y})`); this.style.display = p.v ? '' : 'none';
    });
  }
  const mustBei = (x, y, weit) => gMust.selectAll('g').data().filter(q => q.p && q.p.v).map(q => ({q, d: Math.hypot(q.p.x - x, q.p.y - y)})).filter(a => a.d < weit).sort((a, b) => a.d - b.d);
  function naechste(x, y, weit) {
    return gPins.selectAll('g').data().filter(q => q.p && q.p.v).map(q => ({q, d: Math.hypot(q.p.x - x, q.p.y - y)})).filter(a => a.d < weit).sort((a, b) => a.d - b.d);
  }
  function landBei(x, y, ll) {
    const f = drin(ll);
    const m = klein.filter(c => c !== aktuell).map(c => { const p = globus.ort(c.lng, c.lat, index.get(c)); return {c, d: p.v ? Math.hypot(p.x - x, p.y - y) : 999}; }).sort((a, b) => a.d - b.d)[0];
    if (m && m.d < (f ? 9 : 18)) return m.c;
    return f ? f.c : null;
  }
  // Enge Stelle: die nächsten Orte als große Knöpfe anbieten
  function waehlen(namen, x, y) {
    const w = $('#wahl'), c = aktuell;
    const fuelle = () => { w.innerHTML = namen.slice(0, 4).map(n => `<button data-w="${esc(n)}" aria-pressed="${orte(c).includes(n)}">${esc(on(c, n))}<i>${orte(c).includes(n) ? '✓' : ''}</i></button>`).join(''); };
    fuelle(); w.hidden = false;
    const b = w.getBoundingClientRect(), o = $('#kopf').getBoundingClientRect().bottom + 6;
    w.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, x - b.width / 2)) + 'px';
    w.style.top = Math.max(o, y - b.height - 18) + 'px';
    w.onclick = e => { const k = e.target.closest('[data-w]'); if (k && c === aktuell) { stadt(c, k.dataset.w); fuelle(); } };
  }
  addEventListener('pointerdown', e => { if (!e.target.closest('#wahl')) $('#wahl').hidden = true; }, true);

  function tippen(x, y, ll, maus) {
    if (mustAn()) { const l = mustBei(x, y, maus ? 14 : 26); if (l.length) return mustZeigen(l[0].q); }
    if (aktuell && aktuell.st) {
      const l = naechste(x, y, maus ? 16 : 44);
      if (!maus && (l.length > 1 && l[1].d - l[0].d < 14 || l.length && l[0].d > 28)) {
        const b = $('#globus').getBoundingClientRect();
        return waehlen(l.map(a => a.q.n), b.left + x, b.top + y);
      }
      if (l.length) {
        const n = l[0].q.n; stadt(aktuell, n);
        return toast(orte(aktuell).includes(n) ? t`${on(aktuell, n)} abgehakt` : t`${on(aktuell, n)} entfernt`, true);
      }
    }
    const c = landBei(x, y, ll);
    if (c && c !== aktuell) oeffne(c);
  }
  function zeigen(x, y, ll) {
    const t = $('#tipp'), mb = ll && mustAn() ? mustBei(x, y, 14) : [], l = ll && !mb.length ? naechste(x, y, 16) : [], c = ll && !l.length && !mb.length ? landBei(x, y, ll) : null;
    const text = mb.length ? mb[0].q.n[sp()] : l.length ? on(l[0].q.c, l[0].q.n) : c ? c.name : '';
    t.hidden = !text; t.textContent = text; t.style.left = x + 'px'; t.style.top = y + 'px';
    $('#globus').style.cursor = text ? 'pointer' : 'grab';
  }
  function zeigeLand3(c, hoehe) {
    const f = feats.find(f => f.c === c);
    let p = c.st ? c.st.map(s => [s[2], s[1]]) : [];
    if (f && c.fl < 2e6) { const b = d3.geoBounds(hauptteil(f)); if (b[0][0] <= b[1][0]) p = p.concat(b); }
    if (!p.length) p = [[c.lng, c.lat]];
    globus.land(p, hoehe);
  }
  function ansicht(f) {
    flach = f || !globus;
    document.body.classList.toggle('drei', !flach);
    $('#ansicht').textContent = flach ? t`Globus` : t`Flache Karte`;
    if (globus) globus.schalten(!flach);
    if (!flach) { malen3(); pins3(aktuell); aktuell ? zeigeLand3(aktuell, desktop() ? null : hoehePx(blatt.dataset.h)) : reichAn() ? reichFlug() : globus.heim(); }
    else if (aktuell) hinzoomen(aktuell, desktop() ? null : hoehePx(blatt.dataset.h));
    else if (reichAn()) reichFlug();
  }
  async function globusLaden() {
    try {
      const m = await import('./globus.js?v=48');
      gMini.selectAll('circle').data(klein).join('circle').attr('class', 'mini');
      globus = m.bauen({canvas: $('#globus'), feats, ruhig, sichtbar: h => sichtbar(h ?? (desktop() || aktuell ? null : Math.min(innerHeight - 104, Math.max(innerHeight * .5, blattOben())))), tippen, zeigen, nachBild: () => globus && nachBild()});
      window.weltkarteGlobus = globus;
      $('#ansicht').hidden = false;
      ansicht(flach);
    } catch (e) { console.warn('Globus nicht verfügbar, flache Karte bleibt', e); flach = true; }
  }

  function zeigePins(c) {
    pins3(c);
    const d = c && c.st ? c.st.map(s => ({c, n: s[0], p: proj([s[2], s[1]])})) : [];
    if (d.length > 1) dichte = d3.median(d, a => d3.min(d, b => a === b ? Infinity : Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1])));
    else dichte = 99;
    const sel = pins.selectAll('g').data(d, x => x.c.a2 + x.n).join(en => {
      const n = en.append('g').on('click', (e, x) => { e.stopPropagation(); stadt(x.c, x.n); });
      n.append('circle'); n.append('text'); n.append('title');
      return n;
    });
    sel.attr('transform', x => `translate(${x.p[0]},${x.p[1]})`).classed('an', x => orte(x.c).includes(x.n));
    sel.select('text').text(x => on(x.c, x.n));
    sel.select('title').text(x => on(x.c, x.n));
    groessen();
  }

  function malen() {
    const r = reichAn(), fl = c => r ? reichFarbe(reich, c, 'rgba(244,236,220,.32)') : fuellung(c);
    flaechen.style('fill', f => f.c && fl(f.c)).classed('aktiv', f => aktuell && f.c === aktuell);
    punkte.style('fill', c => fl(c));
    pins.selectAll('g').classed('an', x => orte(x.c).includes(x.n));
    gPins.selectAll('g').classed('an', x => orte(x.c).includes(x.n));
    gPins.selectAll('g.an').raise();
    malen3();
  }

  // ---------- Kopf ----------
  function kopf() {
    const n = besucht.size;
    $('#zahl').textContent = n;
    $('#titel').textContent = meinName ? t`Weltkarte von ${meinName}` : t`Meine Weltkarte`;
    $('#vonalle').textContent = t`von ${ALLE} Ländern`;
    $('#prozent').textContent = t`${Math.round(n / ALLE * 100)} % der Welt`;
    $('#chips').innerHTML = KO.map(kk => {
      const z = laender.filter(c => c.k === kk && besucht.has(c.a2)).length;
      return `<button class="chip" data-kont="${kk}">${t(KN[kk])}<b>${z}/${gesamt[kk]}</b></button>`;
    }).join('');
  }

  // ---------- Abzeichen ----------
  // id, Name, Länder (oder ALLE, KONT, ORTE, AF/SA für einen Kontinent, ST:xx für Städte eines Landes), Ziel. Bilder: abzeichen.js
  const EU = 'BE BG DK DE EE FI FR GR IE IT HR LV LT LU MT NL AT PL PT RO SE SK SI ES CZ HU CY';
  const ABZ = [
    ['turk', 'Turkstaaten', 'TR AZ KZ KG UZ TM KKTC'],
    ['deutsch', 'Deutschsprachig', 'DE AT CH LI'],
    ['balkan', 'Balkan', 'AL BA BG GR HR XK ME MK RS SI'],
    ['nord', 'Nordlicht', 'DK SE NO FI IS'],
    ['golf', 'Golfstaaten', 'SA AE QA BH KW OM'],
    ['soa', 'Südostasien', 'TH VN KH LA MM MY SG ID PH BN TL'],
    ['seide', 'Seidenstraße', 'TR GE AZ IR TM UZ TJ KG KZ CN', 6],
    ['mittel', 'Mittelmeer', 'ES FR MC IT MT SI HR BA ME AL GR TR CY KKTC SY LB IL PS EG LY TN DZ MA', 10],
    ['zwerg', 'Zwergstaaten', 'VA MC SM LI AD MT'],
    ['wunder', '7 Weltwunder', 'MS:wunder', 7], ['pilger', 'Pilger', 'MS:heilig', 3], ['natur', 'Naturwunder', 'MS:natur', 5],
    ['karibik', 'Karibik', 'CU DO JM HT BS BB TT AG DM GD KN LC VC', 3],
    ['inseln', 'Inselstaaten', 'IS IE GB MT CY KKTC CV MG MU SC KM MV LK SG ID PH TW JP BH CU DO JM BS BB TT AG DM GD KN LC VC NZ FJ WS TO VU SB', 5],
    ['afrika', 'Afrika-Entdecker', 'AF', 10], ['suedam', 'Südamerika', 'SA', 6],
    ['eu50', 'EU zur Hälfte', EU, 14], ['eu80', 'EU-Profi', EU, 22], ['eu100', 'EU komplett', EU, 27],
    ['kont', 'Alle Kontinente', 'KONT', 6],
    ['l10', '10 Länder', 'ALLE', 10], ['l25', '25 Länder', 'ALLE', 25], ['l50', '50 Länder', 'ALLE', 50], ['l100', '100 Länder', 'ALLE', 100],
    ['orte50', 'Stadtsammler', 'ORTE', 50], ['tr27', 'Türkei-Kenner', 'ST:TR', 27], ['tr81', 'Alle 81 Il', 'ST:TR', 81], ['de20', 'Deutschland-Kenner', 'ST:DE', 20], ['ms10', '10 Must-Sees', 'MS', 10], ['ms25', '25 Must-Sees', 'MS', 25]
  ].map(([id, name, l, ziel]) => {
    const liste = /^(ALLE|KONT|ORTE|ST:|MS)/.test(l) ? null : l === 'AF' || l === 'SA' ? laender.filter(c => c.k === l).map(c => c.a2) : l.split(' ');
    return {id, get name() { return t(name); }, art: l, liste, ziel: ziel || liste.length};
  });
  const landVon = a2 => laender.find(c => c.a2 === a2);
  const mustZahl = g => st.m.filter(id => { const m = mustVon(id); return m && (!g || m.g === g); }).length;
  const stand = a => a.liste ? a.liste.filter(x => besucht.has(x)).length : a.art.startsWith('MS') ? mustZahl(a.art.slice(3)) : a.art === 'ALLE' ? besucht.size : a.art === 'ORTE' ? orteZahl()
    : a.art === 'KONT' ? KO.filter(kk => laender.some(c => c.k === kk && besucht.has(c.a2))).length : orte(landVon(a.art.slice(3))).length;
  const einheit = a => t(a.art === 'KONT' ? 'Kontinenten' : /^(ORTE|ST:|MS)/.test(a.art) ? 'Orten' : 'Ländern');
  const fertigeAbz = () => ABZ.filter(a => stand(a) >= a.ziel);
  let abzVorher = null;
  function abzPruefen(feiern) {
    const jetzt = new Set(fertigeAbz().map(a => a.id));
    for (const r of REICHE) for (let i = 1; i <= stufe(r); i++) jetzt.add(r.id + i);
    const neu = feiern && abzVorher ? ABZ.filter(a => jetzt.has(a.id) && !abzVorher.has(a.id)) : [];
    if (feiern && abzVorher) for (const r of REICHE) if (stufe(r) && !abzVorher.has(r.id + stufe(r))) neu.push({name: `${r.name} (${t(STUFEN[stufe(r) - 1])})`});
    abzVorher = jetzt;
    return neu[neu.length - 1];   // kein Fenster beim Abhaken: nur ein Hinweis im Toast, die Feier gibt es im Reiter Abzeichen
  }
  const ring = (a, gross) => { const z = Math.min(stand(a), a.ziel), da = z >= a.ziel;
    return `<i class="ring${da ? ' da' : ''}${gross ? ' gross' : ''}" style="--p:${z / a.ziel * 100}%"><img src="${MEDAILLEN.bild(a.id)}" alt="" loading="lazy"></i>`; };
  const geschenk = () => PARTNER.abzCode ? `<div class="rabatt"><b>${t`Dein Geschenk`}</b>${rabatt(t(PARTNER.abzText), t`Für dein Abzeichen, beim Bezahlen eingeben`, PARTNER.abzCode, PARTNER.esim + sp() + '?utm_source=weltkarte', t`eSIM holen`)}</div><p class="klein">${t`Anzeige: eSIM aus unserem Shop eSIMurg`}</p>` : '';
  function feier(a) {
    dialog(`<div class="feier">${ring(a, true)}<h2>${t`Abzeichen geschafft: ${a.name}`}</h2><p>${a.liste && a.liste.length === a.ziel ? t`Du warst in allen ${a.ziel} Ländern.` : a.art === 'KONT' ? t`Du warst auf allen Kontinenten dieser Karte.` : a.art.startsWith('MS') ? t`Du hast ${stand(a)} Must-Sees gesehen.` : t`Du warst in ${stand(a)} ${einheit(a)}${a.liste ? t(' davon') : ''}.`}</p>
      ${geschenk()}
      <div class="knoepfe"><button class="haupt" data-abzteilen="${a.id}">${t`In der Story zeigen`}</button><button data-d="zu">${t`Weiter`}</button></div></div>`);
  }
  function abzDialog(a) {
    const z = stand(a);
    if (a.art.startsWith('MS')) { const l = MUSTL.filter(m => !a.art.slice(3) || m.g === a.art.slice(3)), da = new Set(st.m);
      return dialog(`<div class="feier">${ring(a, true)}<h2>${a.name}</h2><p>${t`${Math.min(z, a.ziel)} von ${a.ziel} geschafft.`}</p></div>${z >= a.ziel ? geschenk() : ''}` +
        (a.art.length > 2 ? `<div class="abzl">${l.sort((x, y) => da.has(y.id) - da.has(x.id)).map(m => `<button data-zumust="${m.id}" class="${da.has(m.id) ? 'an' : ''}">${flagge(m.a2)} ${esc(m.n[sp()])}${da.has(m.id) ? ' ✓' : ''}</button>`).join('')}</div>` : '') +
        `<div class="knoepfe">${z >= a.ziel ? `<button class="haupt" data-abzteilen="${a.id}">${t`In der Story zeigen`}</button>` : ''}<button${z >= a.ziel ? '' : ' class="haupt"'} data-zumust="">${t`Must-Sees ansehen`}</button></div>`); }
    if (!a.liste) return z >= a.ziel ? feier(a) : dialog(`<div class="feier">${ring(a, true)}<h2>${a.name}</h2><p>${t`${z} von ${a.ziel} ${einheit(a)} geschafft.`}</p>${a.art.startsWith('ST:') ? `<div class="knoepfe"><button class="haupt" data-zuland="${a.art.slice(3)}">${t`Orte ansehen`}</button></div>` : ''}</div>`);
    const l = a.liste.map(landVon).filter(Boolean).sort((x, y) => besucht.has(y.a2) - besucht.has(x.a2));
    dialog(`<div class="feier">${ring(a, true)}<h2>${a.name}</h2><p>${t`${Math.min(z, a.ziel)} von ${a.ziel} geschafft.`}</p></div>
      ${z >= a.ziel ? geschenk() : ''}<div class="abzl">${l.map(c => `<button data-zuland="${c.a2}" class="${besucht.has(c.a2) ? 'an' : ''}">${flagge(c.a2)} ${esc(c.name)}${besucht.has(c.a2) ? ' ✓' : ''}</button>`).join('')}</div>
      ${z >= a.ziel ? `<div class="knoepfe"><button class="haupt" data-abzteilen="${a.id}">${t`In der Story zeigen`}</button></div>` : ''}`);
  }
  // ---------- Imperien ----------
  const reichZahl = r => r.liste.filter(x => besucht.has(x)).length;
  const stufe = r => r.stufen.filter(n => reichZahl(r) >= n).length;   // 0 bis 3
  function reichRing(r, gross) {
    const z = reichZahl(r), s = stufe(r), ziel = r.stufen[Math.min(s, 2)];
    return `<i class="ring${s ? ' da' : ''}${gross ? ' gross' : ''}" style="--p:${Math.min(1, z / ziel) * 100}%"><img src="${MEDAILLEN.bild(r.id, METALLE[Math.max(0, s - 1)])}" alt="" loading="lazy"></i>`;
  }
  const reichListe = () => `<h3><span>${t`Auf den Spuren der Imperien`}</span></h3><div class="abz">${REICHE.map(r => `<button data-reich="${r.id}">${reichRing(r)}<b>${r.name}</b><small>${reichZahl(r)}/${r.liste.length}</small></button>`).join('')}</div>`;
  function reichTeil(r) {
    const z = reichZahl(r), s = stufe(r), n = r.liste.length, l = r.liste.map(landVon).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, sp()));
    return `<button class="zurueckreich" data-reich="">← ${t`Alle Abzeichen`}</button><div class="reichkopf">${reichRing(r)}<div><h2>${r.name}</h2><p>${r.zeit}</p></div></div>
      <div class="fortschritt"><b>${z}</b><span>${t`von ${n} heutigen Ländern`}</span><div class="balken"><div style="width:${z / n * 100}%"></div></div></div>
      <div class="stufen">${r.stufen.map((q, i) => `<span class="${i < s ? 'an' : ''}">${i < s ? '✓ ' : ''}${t(STUFEN[i])}<small>${t`ab ${q}`}</small></span>`).join('')}</div>
      ${s ? `<div class="knoepfe"><button class="haupt" data-reichteilen="${r.id}">${t`In der Story zeigen`}</button></div>` : ''}
      ${Object.keys(r.rand).length ? `<h3><span>${t`Kernland und Provinzen`}</span></h3>` : ''}${l.filter(c => !r.rand[c.a2]).map(landZeile).join('')}
      ${Object.keys(r.rand).length ? `<h3><span>${t`Vasallen und Randgebiete`}</span></h3>` : ''}${l.filter(c => r.rand[c.a2]).map(c => landZeile(c, 0, 0, t(r.rand[c.a2]))).join('')}
      <p class="probe">${t`Alte Grenzen passen nicht genau auf heutige Länder. Oft gehörte nur ein Teil dazu, manche Gebiete nur kurz oder als Vasall. Grundlage: Wikipedia.`}</p>`;
  }
  function reichFlug() {
    const [w, sued, o, n] = reich.box, h = desktop() ? null : hoehePx(blatt.dataset.h);
    if (!flach && globus) return globus.land([[w, sued], [o, n]], h);
    const e = [[w, sued], [w, n], [o, sued], [o, n], [(w + o) / 2, n]].map(q => proj(q)), v = sichtbar(h);
    const x0 = d3.min(e, q => q[0]), x1 = d3.max(e, q => q[0]), y0 = d3.min(e, q => q[1]), y1 = d3.max(e, q => q[1]);
    const s = Math.max(1, Math.min(12, .92 / Math.max((x1 - x0) / v.w, (y1 - y0) / v.h)));
    svg.transition().duration(ruhig ? 0 : 750).call(zoom.transform, d3.zoomIdentity.translate(v.x + v.w / 2, v.y + v.h / 2).scale(s).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
  }
  function reichZeigen(id) {
    reich = REICHE.find(r => r.id === id) || null;
    if (!desktop()) hoehe('mitte');
    zeichneBlatt(); $('#inhalt').scrollTop = 0;
    if (reich) return reichFlug();
    if (!flach && globus) globus.heim(); else svg.transition().duration(ruhig ? 0 : 600).call(zoom.transform, d3.zoomIdentity);
  }

  // Nächstes Ziel: das Abzeichen, das am weitesten ist; daraus das Land, das auf der Wunschliste steht oder am nächsten liegt
  function naechstesZiel() {
    if (!besucht.size) return null;
    const a = ABZ.filter(x => x.liste && stand(x) > 0 && stand(x) < x.ziel).sort((x, y) => stand(y) / y.ziel - stand(x) / x.ziel)[0];
    if (!a) return null;
    const war = laender.filter(c => besucht.has(c.a2));
    const weg = c => wunsch.has(c.a2) ? -1 : d3.min(war, w => d3.geoDistance([c.lng, c.lat], [w.lng, w.lat]));
    const c = a.liste.filter(x => !besucht.has(x)).map(landVon).filter(Boolean).sort((x, y) => weg(x) - weg(y))[0];
    return c && {a, c, fehlt: a.ziel - stand(a)};
  }
  function spielteil() {
    if (reich) return reichTeil(reich);
    const n = naechstesZiel(), da = fertigeAbz().length;
    const reihe = [...ABZ].sort((x, y) => { const p = a => { const q = stand(a) / a.ziel; return q >= 1 ? 2 : q; }; return p(y) - p(x); });
    return (n ? `<div class="ziel"><div><small>${t`Dein nächstes Ziel`}</small><b>${flagge(n.c.a2)} ${esc(n.c.name)}</b><span>${n.fehlt === 1 ? t`Dann hast du „${n.a.name}“` : t`Noch ${n.fehlt} Länder bis „${n.a.name}“`}</span></div><button data-auf="${n.c.a2}">${t`Ansehen`}</button></div>` : '') +
      reichListe() + `<h3><span>${t`Abzeichen`}</span><span>${t`${da} von ${ABZ.length}`}</span></h3><div class="abz">${reihe.map(a => `<button data-abz="${a.id}">${ring(a)}<b>${a.name}</b><small>${Math.min(stand(a), a.ziel)}/${a.ziel}</small></button>`).join('')}</div>`;
  }

  // ---------- Mit Freunden vergleichen ----------
  // Ohne Server: Name und Länder stecken im Link selbst (#f=…), die Rangliste liegt nur auf diesem Gerät.
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let freunde = lies('weltkarte.freunde', []), meinName = lies('weltkarte.name', '');
  if (typeof meinName !== 'string') meinName = '';
  if (!st.n && meinName) st.n = meinName;   // Namen aus älteren Versionen in die Sicherung übernehmen
  else if (st.n && !meinName) { meinName = st.n; schreib('weltkarte.name', meinName); }
  if (!Array.isArray(freunde)) freunde = [];
  const orteZahl = () => Object.values(st.s).reduce((n, a) => n + a.length, 0);
  const meineId = () => { let i = lies('weltkarte.id', ''); if (!/^[a-z0-9]{8}$/.test(i)) { i = [...crypto.getRandomValues(new Uint8Array(8))].map(b => (b % 36).toString(36)).join(''); schreib('weltkarte.id', i); } return i; };
  const freundLink = () => `${/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname : heim()}#f=${meineId()}.${orteZahl()}.${[...besucht].join('-')}.${encodeURIComponent(meinName).replace(/\./g, '%2E')}`;
  function freundLesen(h) {
    const m = h.match(/^#f=([a-z0-9]{8})\.(\d{1,5})\.([A-Z-]{0,700})\.(.{1,200})$/); if (!m) return null;
    let name; try { name = decodeURIComponent(m[4]).trim().slice(0, 20); } catch (e) { return null; }
    const l = [...new Set(m[3].split('-'))].filter(landVon);
    return name ? {id: m[1], o: +m[2], l, name} : null;
  }
  function rangliste() {
    const alle = [{id: 'ich', name: meinName ? t`${meinName} (du)` : t`Du`, l: [...besucht], o: orteZahl()}, ...freunde].sort((a, b) => b.l.length - a.l.length || b.o - a.o);
    return `<h3><span>${t`Freunde-Challenge`}</span></h3><button class="merk" data-name>${meinName ? `${t`Dein Name:`} <b>${esc(meinName)}</b> · <u>${t`Ändern`}</u>` : `${t`Wie heißt du?`} <u>${t`Namen eingeben`}</u>`}</button><div class="rang">${freunde.length ? alle.map((f, i) => `<button ${f.id === 'ich' ? 'class="ich" tabindex="-1"' : `data-freund="${f.id}"`}><i>${i + 1}</i><b>${esc(f.name)}</b><span>${t`${f.l.length} Länder · ${f.o} Orte`}</span></button>`).join('') : `<p>${t`Wer war in mehr Ländern? Schick deinen Freunden deine Karte und vergleicht euch.`}</p>`}<button class="haupt" data-challenge>${t`Freunde herausfordern`}</button></div>`;
  }
  function codeKopieren(e) {
    const rc = e.target.closest('[data-code]').dataset.code;
    const ok = () => toast(t`${rc} kopiert. Beim Bezahlen einfügen.`);
    const alt = () => {   // Instagram-Browser und eingebettete Ansichten sperren oft die moderne Zwischenablage
      const f = document.createElement('textarea'); f.value = rc; f.readOnly = true; f.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.append(f); f.select(); f.setSelectionRange(0, 99);
      let gut = false; try { gut = document.execCommand('copy'); } catch (x) {}
      f.remove(); gut ? ok() : toast(t`Dein Code: ${rc}`);
    };
    try { navigator.clipboard.writeText(rc).then(ok, alt); } catch (x) { alt(); }
  }
  function dialogName() {
    dialog(`<h2>${t`Dein Name`}</h2><p>${t`Er steht über deiner Karte, auf deinem Story-Bild und in der Rangliste deiner Freunde. Gespeichert wird er auf diesem Gerät und, wenn du deine Karte sicherst, auch online.`}</p>
      <input id="fname" maxlength="20" placeholder="${t`Dein Vorname`}" value="${esc(meinName)}" aria-label="${t`Dein Vorname`}" autocomplete="given-name"><div class="knoepfe"><button class="haupt" data-d="name">${t`Speichern`}</button></div>`);
  }
  function dialogChallenge() {
    dialog(`<h2>${t`Freunde herausfordern`}</h2><p>${t`Deine Freunde sehen deinen Namen und deine Länder. Schicken sie dir ihren Link zurück, stehen sie in deiner Rangliste.`}</p>
      <input id="fname" maxlength="20" placeholder="${t`Dein Vorname`}" value="${esc(meinName)}" aria-label="${t`Dein Vorname`}" autocomplete="given-name">
      <div class="knoepfe"><button class="haupt" data-d="fsenden">${t`Link schicken`}</button></div>${nurVorschau ? `<p class="klein">${t`Der Link geht erst, wenn die Karte auf der Webseite ist.`}</p>` : ''}`);
  }
  function freundDialog(f) {
    const nurDu = [...besucht].filter(x => !f.l.includes(x)).length, nurEr = f.l.filter(x => !besucht.has(x)), beide = f.l.length - nurEr.length, d = besucht.size - f.l.length;
    dialog(`<h2>${d > 0 ? t`Du führst gegen ${esc(f.name)}` : d < 0 ? t`${esc(f.name)} liegt vorn` : t`Gleichstand mit ${esc(f.name)}`}</h2>
      <div class="duell"><div><b>${besucht.size}</b>${t`Du`}</div><div><b>${f.l.length}</b>${esc(f.name)}</div></div>
      <p>${t`${beide} Länder habt ihr beide, ${nurDu} nur du, ${nurEr.length} nur ${esc(f.name)}.`}</p>
      ${nurEr.length ? `<div class="abzl">${nurEr.slice(0, 12).map(landVon).map(c => `<button data-zuland="${c.a2}">${flagge(c.a2)} ${esc(c.name)}</button>`).join('')}</div>` : ''}
      <div class="knoepfe"><button class="haupt" data-challenge>${t`Meinen Link schicken`}</button></div><button class="leise" data-fweg="${f.id}">${t`Aus der Rangliste entfernen`}</button>`);
  }
  function freundAufnehmen() {
    const f = freundLesen(location.hash); if (!f) return;
    history.replaceState(null, '', location.pathname + location.search);
    if (f.id === meineId()) return;
    freunde = [f, ...freunde.filter(x => x.id !== f.id)].slice(0, 50); schreib('weltkarte.freunde', freunde);
    reiter = 'freunde'; zeichneBlatt();
    if (besucht.size) freundDialog(f);
    else dialog(`<h2>${t`${esc(f.name)} fordert dich heraus`}</h2><div class="duell"><div><b>0</b>${t`Du`}</div><div><b>${f.l.length}</b>${esc(f.name)}</div></div><p>${t`Hak deine Länder ab, dann siehst du, wer vorn liegt.`}</p><div class="knoepfe"><button class="haupt" data-d="zu">${t`Los geht’s`}</button></div>`);
  }

  // ---------- Gruppenreisen: unverbindliches Interesse ----------
  const GRUPPE = {BA: 'Bosnien', ES: 'Andalusien', TR: 'die Türkei', TM: 'Turkmenistan', UZ: 'Usbekistan', KZ: 'Kasachstan', KG: 'Kirgisistan', AZ: 'Aserbaidschan', OM: 'Oman', MY: 'Malaysia'};
  let gemeldet = lies('weltkarte.gruppe', []);
  if (!Array.isArray(gemeldet)) gemeldet = [];
  function gruppe(c) {
    const z = GRUPPE[c.a2]; if (!z) return '';
    return `<div class="gruppe"><b>${t(`Mit mir ${z === 'Oman' ? 'in den ' : z.startsWith('die ') ? 'in ' : 'nach '}${z}?`)}</b><p>${t`Ich überlege, hierhin eine kleine Gruppenreise zu machen. Wenn genug Leute Lust haben, plane ich sie.`}</p>${gemeldet.includes(c.a2) ? `<span>${t`✓ Dein Interesse ist bei mir angekommen`}</span>` : `<button data-gruppe="${c.a2}">${t`Ich hätte Interesse`}</button>`}</div>`;
  }
  function dialogGruppe(a2) {
    const ziel = t(GRUPPE[a2].replace('die ', ''));
    dialog(`<h2>${t`Gruppenreise ${ziel}`}</h2><p>${t`Unverbindlich und kostenlos. Ich melde mich nur, wenn aus dieser Reise etwas wird.`}</p>
      <form id="gform" data-land2="${a2}"><input name="name" required maxlength="60" placeholder="${t`Dein Name`}" aria-label="${t`Dein Name`}" autocomplete="name">
      <input name="email" type="email" required maxlength="254" placeholder="${t`Deine E-Mail`}" aria-label="${t`Deine E-Mail`}" autocomplete="email">
      <select name="personen" aria-label="${t`Wie viele Personen?`}"><option value="1">${t`1 Person`}</option><option value="2">${t`2 Personen`}</option><option value="3">${t`3 Personen`}</option><option value="4">${t`4 Personen`}</option><option value="5+">${t`5 oder mehr`}</option></select>
      <input name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="falle">
      <label><input type="checkbox" name="consent" required> <span>${t`Atilla darf mir zu dieser Gruppenreise schreiben. Das kann ich jederzeit widerrufen.`} ${DS()}</span></label>
      <div class="knoepfe"><button class="haupt" type="submit">${t`Interesse senden`}</button></div><p class="klein" id="gfehler" role="alert"></p></form>`);
  }
  async function gruppeSenden(f) {
    const a2 = f.dataset.land2, d = new FormData(f), ziel = GRUPPE[a2].replace('die ', ''), k = f.querySelector('[type=submit]');
    if (nurVorschau) { $('#gfehler').textContent = t`Nur Vorschau: Senden geht erst auf der Webseite.`; return; }
    k.disabled = true; k.textContent = t`Wird gesendet …`;
    try {
      const a = await fetch('/api/contact', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({
        name: `${d.get('name')} (Gruppenreise ${ziel})`, email: d.get('email'), company: d.get('company'), consent: true,
        message: `Interesse an einer Gruppenreise: ${ziel}\nPersonen: ${d.get('personen')}\nSprache: ${sp().toUpperCase()}\n\nGesendet über die Weltkarte.`})});
      if (!a.ok) throw new Error(a.status);
      gemeldet.push(a2); schreib('weltkarte.gruppe', gemeldet); zeichneBlatt();
      dialog(`<h2>${t`Danke, ${esc(d.get('name'))}!`}</h2><p>${t`Dein Interesse an ${t(ziel)} ist bei mir angekommen. Kommen genug Leute zusammen, schreibe ich dir.`}</p><div class="knoepfe"><button class="haupt" data-d="zu">${t`Weiter`}</button></div>`);
    } catch (x) { k.disabled = false; k.textContent = t`Interesse senden`; $('#gfehler').textContent = t`Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.`; }
  }

  // ---------- Blatt ----------
  const blatt = $('#blatt');
  let reiter = 'land';
  $('#reiter').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const ausReich = reichAn(); reich = null;   // erneut auf „Abzeichen“ tippen führt zurück zur Übersicht
    reiter = b.dataset.r; $('#inhalt').scrollTop = 0;
    if (!desktop() && reiter !== 'land' && /min|klein/.test(blatt.dataset.h)) hoehe('mitte');
    zeichneBlatt();
    if (ausReich) { if (!flach && globus) globus.heim(); else svg.transition().duration(ruhig ? 0 : 600).call(zoom.transform, d3.zoomIdentity); }
  });
  const hoehe = h => { blatt.dataset.h = h; document.body.dataset.h = h; };
  // Kontinent-Leiste oben: Tippen springt in der Länderliste zu diesem Kontinent (Wunsch eines Nutzers, 2026-12-22)
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-kont]'); if (!b) return;
    if (aktuell) schliessen();
    if (suche) { suche = ''; $('#suche').value = ''; }
    reiter = 'land';
    if (!desktop() && blatt.dataset.h !== 'max') hoehe('max');
    zeichneBlatt();
    const inhalt = $('#inhalt'), h = $('#kont-' + b.dataset.kont);
    if (h) inhalt.scrollTo({top: inhalt.scrollTop + h.getBoundingClientRect().top - inhalt.getBoundingClientRect().top - 4, behavior: ruhig ? 'auto' : 'smooth'});
  });
  const kopfUnten = () => $('#kopf').getBoundingClientRect().bottom + 6;
  const kopfMass = () => document.body.style.setProperty('--kopf', kopfUnten() + 'px');
  new ResizeObserver(kopfMass).observe($('#kopf'));
  const hoehePx = h => h === 'min' ? innerHeight - 104 : h === 'klein' ? innerHeight - 250 : h === 'mitte' ? innerHeight * .5 : kopfUnten();

  const haken = (an, attr, label) =>
    `<button class="haken${an ? ' an' : ''}" ${attr} aria-pressed="${an}" aria-label="${esc(label)}"><i>${an ? '✓' : ''}</i></button>`;

  function landZeile(c, _i, _l, zusatz) {
    const p = anteil(c);
    const pc = besucht.has(c.a2) && p ? `<span class="pc">${t`${Math.round(p * 100)} %`}</span>` : '';
    return `<div class="zeile"><button class="auf" data-auf="${c.a2}"><span class="fl">${flagge(c.a2)}</span><span class="nm">${esc(c.name)}${zusatz ? `<small>${esc(zusatz)}</small>` : ''}</span>${pc}</button>` +
      haken(besucht.has(c.a2), `data-land="${c.a2}"`, t`${c.name} besucht`) + '</div>';
  }
  function stadtZeile(c, n, mitLand) {
    const an = orte(c).includes(n);
    const ziel = `data-stadt="${c.a2}" data-n="${esc(n)}"`;
    return `<div class="zeile"><button class="auf" ${mitLand ? `data-auf="${c.a2}"` : ziel}>${mitLand ? `<span class="fl">${flagge(c.a2)}</span>` : ''}<span class="nm">${esc(on(c, n))}${mitLand ? `<small>${esc(c.name)}</small>` : ''}</span></button>` +
      gygKnopf(gygLink(c.a2, n), t`Touren`, true, t`Touren in ${on(c, n)} (Anzeige)`) +
      haken(an, ziel, t`${on(c, n)} besucht`) + '</div>';
  }

  const fuss = () => `${amex()}<div class="fuss"><b>${t`Ein Geschenk von Atilla`}</b><p>${t`Ich reise als Filmer um die Welt und wollte meine eigene Karte. Jetzt gehört sie auch dir, kostenlos und ohne Download.`}</p>
    <div class="knoepfe"><button data-app>${t`Symbol aufs Handy`}</button><a href="https://www.instagram.com/atillabarbarossa" target="_blank" rel="noopener">@atillabarbarossa</a></div>
    ${sp() === 'de' ? '<p>Noch ein Geschenk: mein <a href="https://atillabarbarossa.com/punkte" target="_blank" rel="noopener">kostenloses PDF zu Punkten und Meilen</a>, für dein nächstes Land.</p>' : ''}
    <p class="klein"><a href="https://atillabarbarossa.com/impressum" target="_blank" rel="noopener">${t`Impressum`}</a> · <a href="https://atillabarbarossa.com/datenschutz${sp() === 'de' ? '' : '/' + sp()}#weltkarte" target="_blank" rel="noopener">${t`Datenschutz`}</a><br>${t`Karte: Natural Earth. Orte: GeoNames (CC BY 4.0). Länderdaten: world-countries (ODbL).`}</p></div>`;
  function liste() {
    if (suche) {
      const q = norm(suche);
      const l = laender.filter(c => c.q.includes(q));
      const s = [];
      laender.forEach(c => c.st && c.st.forEach(x => { if (norm(x[0]).includes(q) || norm(on(c, x[0])).includes(q)) s.push([c, x[0]]); }));
      if (!l.length && !s.length) return `<p class="leer">${t`Nichts gefunden. Gesucht werden Länder und ihre größeren Städte.`}</p>`;
      return (l.length ? `<h3>${t`Länder`}</h3>` + l.slice(0, 40).map(landZeile).join('') : '') +
        (s.length ? `<h3>${t`Städte`}</h3>` + s.slice(0, 40).map(([c, n]) => stadtZeile(c, n, true)).join('') : '');
    }
    const wl = laender.filter(c => wunsch.has(c.a2) && !besucht.has(c.a2));
    const kopfteil = wl.length ? `<h3><span>${t`Will ich hin`}</span><span>${wl.length}</span></h3>` + wl.map(wunschZeile).join('') : '';
    if (reiter === 'abz') return spielteil();
    if (reiter === 'must') return mustTeil();
    if (reiter === 'freunde') return rangliste();
    const merk = besucht.size >= 3 && !code && !nurVorschau ? `<button class="merk" data-sichern>${t`Damit nichts verloren geht:`} <u>${t`Karte sichern`}</u></button>` : '';
    const ig = /Instagram|FBAN|FBAV/.test(navigator.userAgent) && !code && !nurVorschau && !lies('weltkarte.igtipp', 0)
      ? `<div class="igtipp"><p>${t`Im Instagram-Browser geht deine Karte leicht verloren. Besser: oben rechts ⋯ und „Im Browser öffnen“.`}</p><button data-igweg aria-label="${t`Schließen`}">✕</button></div>` : '';
    return ig + merk + kopfteil + KO.map(kk => {
      const l = laender.filter(c => c.k === kk);
      const z = l.filter(c => besucht.has(c.a2)).length;
      return `<h3 id="kont-${kk}"><span>${t(KN[kk])}</span><span>${t`${z} von ${l.length}`}</span></h3>` + l.map(landZeile).join('');
    }).join('') + fuss();
  }

  // ---------- Must-Sees ----------
  let mustFokus = null;
  const mustAn = () => reiter === 'must' && !aktuell && !suche;
  function mustTeil() {
    const da = new Set(st.m), z = MUSTL.filter(m => da.has(m.id)).length, p = Math.round(z / MUSTL.length * 100);
    return `<div class="fortschritt"><b>${z}</b><span>${t`von ${MUSTL.length} Must-Sees gesehen`}</span><div class="balken"><div style="width:${p}%"></div></div></div><p class="mustintro">${t`Die berühmtesten Orte der Welt. Tippe auf einen Ort, dann zeigt ihn die Karte.`}</p>` +
      MUST_GRUPPEN.map(([g, name]) => { const l = MUSTL.filter(m => m.g === g);
        return `<h3><span>${t(name)}</span><span>${t`${l.filter(m => da.has(m.id)).length} von ${l.length}`}</span></h3>` + l.map(m => mustZeile(m, da.has(m.id))).join(''); }).join('') +
      `<p class="probe">${t`Anzeige: Tickets über GetYourGuide (Partnerlinks).`}</p>`;
  }
  function mustZeile(m, an) {
    const c = landVon(m.a2), nm = m.n[sp()];
    return `<div class="zeile${m.id === mustFokus ? ' fokus' : ''}"><button class="auf" data-must="${m.id}"><span class="fl">${flagge(m.a2)}</span><span class="nm">${esc(nm)}<small>${c ? esc(c.name) : ''}${m.id === 'mekka' || m.id === 'medina' ? ' · ' + t`nur für Muslime` : ''}</small></span></button>` +
      (m.gyg ? gygKnopf(gygSeite(m.gyg), t`Tickets`, true, t`Tickets für ${nm} (Anzeige)`) : '') + haken(an, `data-mhaken="${m.id}"`, t`${nm} gesehen`) + '</div>';
  }
  function mpinsLage() { mpins.selectAll('g').attr('transform', m => { const p = proj([m.lng, m.lat]); return `translate(${p[0]},${p[1]})`; }); }
  function mustPins() {
    const d = mustAn() ? MUSTL : [], da = new Set(st.m);
    for (const [ebene, flachE] of [[mpins, true], [gMust, false]]) {
      const sel = ebene.selectAll('g').data(d, m => m.id).join(en => {
        const n = en.append('g'); n.append('circle'); n.append('text');
        if (flachE) n.on('click', (e, m) => { e.stopPropagation(); mustZeigen(m); });
        else { n.select('circle').attr('r', 5.5).attr('stroke-width', 1.5); n.select('text').attr('font-size', 13).attr('dy', -12).attr('stroke-width', 3); }
        return n;
      });
      sel.classed('an', m => da.has(m.id)).classed('fokus', m => m.id === mustFokus);
      sel.select('text').text(m => m.n[sp()]);
      ebene.selectAll('g.fokus').raise();
    }
    mpinsLage(); groessen(); if (globus) nachBild();
  }
  function mustZeigen(m) {
    mustFokus = m.id;
    if (!desktop()) hoehe('klein');
    zeichneBlatt();
    const h = desktop() ? null : hoehePx('klein');
    if (!flach && globus) globus.land([[m.lng - 2.5, m.lat - 1.8], [m.lng + 2.5, m.lat + 1.8]], h);
    else { const p = proj([m.lng, m.lat]), v = sichtbar(h); svg.transition().duration(ruhig ? 0 : 750).call(zoom.transform, d3.zoomIdentity.translate(v.x + v.w / 2, v.y + v.h / 2).scale(14).translate(-p[0], -p[1])); }
  }
  function mustHaken(id) {
    merken();
    const m = mustVon(id), i = st.m.indexOf(id), nm = m.n[sp()];
    if (i >= 0) st.m.splice(i, 1); else { st.m.push(id); besucht.add(m.a2); }
    alles();
    const neu = abzPruefen(i < 0);
    toast((i < 0 ? t`${nm} abgehakt` : t`${nm} entfernt`) + (neu ? ' · 🏅 ' + neu.name : ''), true);
    if (i < 0) behaltenFragen();
  }

  function planen(c) {
    const w = wunsch.has(c.a2), e = esimLink(c.a2), pr = sp() === 'de' && PAUSCHAL.has(c.a2);   // CHECK24 nur auf Deutsch
    return `<div class="planen"><div class="knopfreihe"><button class="wunsch${w ? ' an' : ''}" data-wunsch="${c.a2}" aria-pressed="${w}">${w ? t`★ Auf der Wunschliste` : t`☆ Will ich hin`}</button>` +
      gygKnopf(gygLink(c.a2), t`Touren &amp; Tickets`) +
      (pr ? `<a class="plink" href="${esc(pauschalLink(c.a2))}" target="_blank" rel="noopener sponsored">Pauschalreisen</a>` : '') +
      `</div>${tickets(c.a2)}<details class="geschenkzu"><summary>🎁 ${t`Rabattcodes für deine Reise`}</summary><div class="rabatt">` +
      (e ? rabatt(t`10 % auf deine eSIM`, t`Internet im Urlaub, Code beim Bezahlen eingeben`, PARTNER.esimCode, e, t`eSIM holen`, t`Internet im Urlaub`) : '') +
      rabatt(t`5 % auf Touren`, t`Code gilt in der GetYourGuide-App`, PARTNER.gygCode, PARTNER.gygApp, t`App holen`, t`in der GetYourGuide-App`) + `</div></details>` +
      `<small>${t`Anzeige: Partnerlinks`}${pr ? ', Pauschalreisen über CHECK24' : ''}${e ? t`, eSIM aus unserem Shop eSIMurg` : ''}</small></div>`;
  }
  function wunschZeile(c) {
    return `<div class="zeile"><button class="auf" data-auf="${c.a2}"><span class="fl">${flagge(c.a2)}</span><span class="nm">${esc(c.name)}</span></button>` +
      gygKnopf(gygLink(c.a2), t`Touren`, true, t`Touren in ${c.name} (Anzeige)`) + '</div>';
  }

  function landInhalt(c) {
    if (!c.st) return `<p class="leer">${t`Städte für dieses Land kommen in einer späteren Version.`}</p>`;
    const z = treffer(c), p = Math.round(z / c.st.length * 100);
    return `<div class="fortschritt"><b>${t`${p} %`}</b><span>${t`${z} von ${c.st.length} Orten`}</span><div class="balken"><div style="width:${p}%"></div></div></div>` +
      c.st.map(s => stadtZeile(c, s[0], false)).join('') +
      `<p class="probe">${c.a2 === 'TR' ? t`Die 81 Il-Hauptstädte.` : t`Städte ab 100.000 Einwohnern (mindestens die 10 größten, höchstens 60).`} ${t`Quelle: GeoNames.`}</p>`;
  }

  function zeichneBlatt() {
    const inhalt = $('#inhalt'), pos = inhalt.scrollTop;
    $('#suchleiste').hidden = !!aktuell;
    $('#reiter').hidden = !!aktuell || !!suche;
    for (const b of $('#reiter').children) b.setAttribute('aria-pressed', b.dataset.r === reiter);
    $('#landleiste').hidden = !aktuell;
    if (aktuell) {
      const c = aktuell, an = besucht.has(c.a2);
      $('#landname').innerHTML = `${flagge(c.a2)} ${esc(c.name)}<small>${t(KN[c.k])}</small>`;
      $('#landname').classList.toggle('lang', c.name.length > 12);
      const h = $('#hier'); h.classList.toggle('an', an); h.textContent = an ? t`✓ Besucht` : t`Hier war ich`;
      h.setAttribute('aria-pressed', an);
      inhalt.innerHTML = planen(c) + gruppe(c) + (an ? landInhalt(c) + amex(c) : amex(c) + landInhalt(c));   // wer schon da war, sieht zuerst die Orte
    } else {
      inhalt.innerHTML = liste();
    }
    inhalt.scrollTop = pos;
    const rz = reichAn() ? reich : null; if (rz !== reichGemalt) { reichGemalt = rz; malen(); }
    mustPins();
  }

  function alles() { st.l = [...besucht]; st.w = [...wunsch]; sichern(); malen(); kopf(); zeichneBlatt(); }

  // ---------- Aktionen ----------
  function merken() { vorher = JSON.stringify(st); }
  function land(c, an) {
    merken();
    if (an) besucht.add(c.a2); else { besucht.delete(c.a2); delete st.s[c.a2]; }
    alles();
    const neu = abzPruefen(an);
    toast((an ? t`${c.name} hinzugefügt` : t`${c.name} entfernt`) + (neu ? ' · 🏅 ' + neu.name : ''), true);
    if (an) behaltenFragen();
  }
  function stadt(c, n) {
    merken();
    const a = st.s[c.a2] || (st.s[c.a2] = []);
    const i = a.indexOf(n);
    if (i >= 0) a.splice(i, 1); else { a.push(n); besucht.add(c.a2); }
    if (!a.length) delete st.s[c.a2];
    alles(); const neu = abzPruefen(i < 0); if (neu) toast('🏅 ' + t`Abzeichen geschafft: ${neu.name}`); if (i < 0) behaltenFragen();
  }
  function rueckgaengig() {
    if (!vorher) return;
    st = JSON.parse(vorher); besucht = new Set(st.l); wunsch = new Set(st.w || []); vorher = null;
    alles(); abzPruefen(); toast(t`Rückgängig gemacht`);
  }

  let listePos = 0;
  function oeffne(c) {
    if (!aktuell) listePos = $('#inhalt').scrollTop;   // beim Zurückgehen wieder dort
    aktuell = c;
    $('#inhalt').scrollTop = 0;
    let ziel = blatt.dataset.h;
    if (!desktop()) {
      if (c.st && (ziel === 'min' || ziel === 'klein')) ziel = 'mitte';
      if (!c.st || ziel === 'max') ziel = c.st ? 'mitte' : 'klein';
      hoehe(ziel);
    }
    zeichneBlatt(); malen(); zeigePins(c);
    hinzoomen(c, desktop() ? null : hoehePx(ziel));
  }
  function schliessen() {
    aktuell = null;
    $('#inhalt').scrollTop = listePos;
    zeichneBlatt(); $('#inhalt').scrollTop = listePos; malen(); zeigePins(null);
    if (reichAn()) return reichFlug();
    svg.transition().duration(ruhig ? 0 : 600).call(zoom.transform, d3.zoomIdentity);
    if (!flach && globus) globus.heim();
  }

  let tt;
  function toast(text, mitZurueck) {
    $('#toasttext').textContent = text;
    $('#toastzurueck').hidden = !mitZurueck;
    $('#toast').hidden = false;
    clearTimeout(tt); tt = setTimeout(() => { $('#toast').hidden = true; }, mitZurueck ? 5000 : 2500);
  }

  // ---------- Story-Bild ----------
  let bildBlob = null;
  async function bild(abz) {
    const rb = abz && abz.reich ? abz : null;
    const zeig = abz && abz.id ? [abz] : fertigeAbz().filter((a, i, l) => !l.some((b, j) => j > i && b.art === a.art)).slice(-3);   // je Reihe nur die höchste Stufe
    const medaillen = await Promise.all(zeig.map(a => new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = MEDAILLEN.bild(a.id, a.reich && METALLE[stufe(a) - 1]); })));
    try { await Promise.all(['200 100px Inter', '400 100px Inter', '500 100px Inter'].map(f => document.fonts.load(f))); } catch (e) {}
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
    const x = cv.getContext('2d');
    // Edel-Stil wie die Karte: dunkler Grund, eine Schrift (Inter), feine Linien, Orange nur für Besuchtes
    const sperr = v => { if ('letterSpacing' in x) x.letterSpacing = v; };
    x.fillStyle = '#0c1a1e'; x.fillRect(0, 0, 1080, 1920);
    const n = besucht.size;
    x.fillStyle = 'rgba(244,239,230,.6)'; x.font = '500 28px Inter, sans-serif'; sperr('6px'); x.fillText(t`Meine Weltkarte`.toLocaleUpperCase(sp() === 'tr' ? 'tr-TR' : 'de-DE'), 80, 150); sperr('0px');
    x.fillStyle = '#f4efe6'; x.font = '400 56px Inter, sans-serif'; x.fillText(meinName ? t`${meinName} war in` : t`Ich war in`, 80, 240);
    const zeigZahl = rb ? reichZahl(rb) : n;
    x.fillStyle = '#ff6a45'; x.font = '200 260px Inter, sans-serif'; sperr('-8px'); x.fillText(String(zeigZahl), 62, 470); sperr('0px');
    x.fillStyle = '#f4efe6'; x.font = '300 68px Inter, sans-serif'; x.fillText(t`von ${rb ? rb.liste.length : ALLE} Ländern`, 80, 560);
    zeig.forEach((a, i) => {   // geschaffte Abzeichen oben rechts
      const gr = zeig.length === 1, cx = gr ? 840 : 900, cy = gr ? 360 : 200 + i * 165, rr = gr ? 130 : 58;
      if (medaillen[i]) x.drawImage(medaillen[i], cx - rr, cy - rr, rr * 2, rr * 2);
      x.textAlign = 'center';
      x.fillStyle = '#d8bd84'; x.font = `500 ${gr ? 36 : 24}px Inter, sans-serif`; x.fillText(a.name, cx, cy + rr + (gr ? 56 : 34)); if (rb) { x.fillStyle = 'rgba(244,239,230,.6)'; x.font = '400 28px Inter, sans-serif'; x.fillText(t(STUFEN[stufe(rb) - 1]), cx, cy + rr + 100); } x.textAlign = 'left';
    });
    const p2 = d3.geoNaturalEarth1();
    if (rb) { const [w, u, o, h] = rb.box; p2.rotate([-(w + o) / 2, 0]).fitExtent([[60, 680], [1020, 1580]], {type: 'MultiPoint', coordinates: [[w, u], [w, h], [o, u], [o, h], [(w + o) / 2, h], [(w + o) / 2, u]]}).clipExtent([[0, 640], [1080, 1640]]); }
    else p2.fitExtent([[40, 620], [1040, 1180]], {type: 'Sphere'});
    const pf = d3.geoPath(p2, x);
    x.beginPath(); pf({type: 'Sphere'}); x.fillStyle = '#13292e'; x.fill();
    x.lineWidth = 0.7; x.strokeStyle = '#0c1a1e';
    for (const f of feats) {
      x.beginPath(); pf(f);
      x.fillStyle = rb ? (f.c ? reichFarbe(rb, f.c, 'rgba(244,239,230,.28)') : 'rgba(244,239,230,.18)') : (f.c && fuellung(f.c)) || 'rgba(244,239,230,' + (f.c ? .9 : .32) + ')';
      x.fill(); x.stroke();
    }
    for (const c of klein) if (besucht.has(c.a2) && (!rb || rb.liste.includes(c.a2))) {
      const [a, b] = p2([c.lng, c.lat]); x.beginPath(); x.arc(a, b, 6, 0, 7); x.fillStyle = '#ff7d5c'; x.fill();
    }
    let y = 1290;
    x.font = '400 36px Inter, sans-serif';
    if (!rb) for (const kk of KO) {
      const z = laender.filter(c => c.k === kk && besucht.has(c.a2)).length;
      x.fillStyle = '#f4efe6'; x.textAlign = 'left'; x.fillText(t(KN[kk]), 80, y + 13);
      x.fillStyle = 'rgba(244,239,230,.14)'; rund(x, 450, y - 3, 420, 6);
      x.fillStyle = '#ff6a45'; if (z) rund(x, 450, y - 3, Math.max(6, 420 * z / gesamt[kk]), 6);
      x.fillStyle = 'rgba(244,239,230,.7)'; x.textAlign = 'right'; x.fillText(`${z}/${gesamt[kk]}`, 1000, y + 14);
      y += 76;
    }
    x.textAlign = 'left';
    x.fillStyle = 'rgba(244,239,230,.2)'; x.fillRect(80, 1720, 920, 1);
    x.fillStyle = '#f4efe6'; x.font = '300 58px Inter, sans-serif';
    x.fillText(rb ? t`Und du?` : t`${Math.round(n / ALLE * 100)} % der Welt. Und du?`, 80, 1808);
    x.fillStyle = '#d8bd84'; x.font = '500 34px Inter, sans-serif'; x.fillText(heim().slice(8), 80, 1878);
    x.textAlign = 'right'; x.fillStyle = 'rgba(244,239,230,.6)'; x.font = '400 32px Inter, sans-serif'; x.fillText('@atillabarbarossa', 1000, 1878); x.textAlign = 'left';
    $('#bildimg').src = cv.toDataURL('image/png');
    bildBlob = await new Promise(r => cv.toBlob(r, 'image/png'));
    $('#bild').hidden = false;
  }
  function rund(x, a, b, w, h) { x.beginPath(); x.roundRect(a, b, w, h, h / 2); x.fill(); }

  // ---------- Sichern und App-Symbol ----------
  const ios = IOS, alsApp = ALSAPP;
  let einladung = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); einladung = e; });
  if (ios) document.querySelectorAll('link[rel=manifest], link[rel=canonical]').forEach(e => e.remove());   // iPhone übernimmt sonst die Startadresse ohne Sicherungscode
  function dialog(html) { $('#dialoginhalt').innerHTML = html; $('#dialog').hidden = false; }
  const DS = () => `<a href="/datenschutz${sp() === 'de' ? '' : '/' + sp()}#weltkarte" target="_blank" rel="noopener">${t`Datenschutz`}</a>`;
  function dialogSichern() {
    if (nurVorschau) return dialog(`<h2>${t`Nur Vorschau`}</h2><p>${t`Das Sichern funktioniert erst auf der Webseite.`}</p>`);
    dialog(code ? `<h2>${t`Deine Karte ist gesichert`}</h2><p>${t`Mit diesem Link öffnest du sie auf jedem Gerät. Wer ihn hat, kann deine Karte sehen und ändern. Teile ihn also nicht.`}</p>
      <input readonly value="${esc(sicherLink())}" id="slink" aria-label="${t`Sicherungslink`}">
      <a class="wa" href="https://wa.me/?text=${encodeURIComponent(t`Meine Weltkarte, nur für mich:` + ' ' + sicherLink())}" target="_blank" rel="noopener">${t`Mir per WhatsApp schicken`}</a><p class="klein">${t`Wähl in WhatsApp den Chat mit dir selbst.`}</p>
      <div class="knoepfe"><button data-d="senden">${t`Anders senden`}</button><button data-d="kopieren">${t`Kopieren`}</button></div>
      ${eForm(true)}
      <button class="leise" data-d="einfuegen">${t`Andere Karte dazuholen: Link einfügen`}</button>
      <button class="leise" data-d="loeschen">${t`Online-Sicherung löschen`}</button>`
    : `<h2>${t`Karte sichern`}</h2><p>${t`Im Moment liegt deine Karte nur in diesem Browser. Mit einer Sicherung geht sie nicht verloren, und du öffnest sie auch auf anderen Geräten.`}</p>
      ${eForm(false)}
      <p class="klein oder">${t`Oder ohne E-Mail, nur mit geheimem Link:`}</p><div class="knoepfe"><button data-d="anlegen">${t`Nur Link holen`}</button></div>
      <button class="leise" data-d="einfuegen">${t`Schon eine Karte? Link einfügen`}</button>
      <button class="leise" data-d="login">${t`Schon eine Karte? Link per E-Mail holen`}</button>
      <p class="klein">${t`Online gespeichert werden nur deine markierten Länder und Orte, deine Wunschliste und dein Name, falls du einen eingibst.`} ${DS()}</p>`);
  }
  // E-Mail-Anmeldung ohne Passwort: der Link kommt per Mail (Webseite: /api/weltkarte/konto). News nur mit Bestätigung in der Mail.
  const eFeld = () => `<input name="email" type="email" required maxlength="254" placeholder="${t`Deine E-Mail`}" aria-label="${t`Deine E-Mail`}" autocomplete="email">
      <input name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="falle">`;
  const eForm = gesichert => `<form id="eform"><p><b>${gesichert ? t`Link auch per E-Mail bekommen` : t`Mit E-Mail sichern`}</b><br>${t`Du bekommst deinen Link per Mail und holst ihn dir auf jedem neuen Gerät wieder. Ohne Passwort.`}</p>${eFeld()}
      <label><input type="checkbox" name="news"> <span>${t`Schick mir auch Reise-News: Gruppenreisen, Rabattcodes und neue Videos. Abmelden geht jederzeit.`}</span></label>
      <div class="knoepfe"><button class="haupt" type="submit">${gesichert ? t`Per E-Mail schicken` : t`Mit E-Mail sichern`}</button></div><p class="klein" id="efehler" role="alert"></p></form>`;
  const postfach = (text, news) => dialog(`<h2>${t`Schau in dein Postfach`}</h2><p>${text}</p>${news ? `<p>${t`Bitte bestätige in der Mail noch die Reise-News, sonst bekommst du keine.`}</p>` : ''}<p class="klein">${t`Nichts angekommen? Schau auch im Spam-Ordner nach.`}</p><div class="knoepfe"><button class="haupt" data-d="zu">${t`Weiter`}</button></div>`);
  const konto = daten => fetch('/api/weltkarte/konto', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({sprache: sp(), ...daten})});
  async function eSenden(f, anmelden) {
    const d = new FormData(f), k = f.querySelector('[type=submit]'), fe = f.querySelector('#efehler'), alt = k.textContent, news = !!d.get('news');
    if (nurVorschau) { fe.textContent = t`Nur Vorschau: Senden geht erst auf der Webseite.`; return; }
    k.disabled = true; k.textContent = t`Wird gesendet …`; fe.textContent = '';
    try {
      if (!anmelden) { if (code) await wolkeJetzt(); else if (!(await anlegenCode())) throw new Error('sichern'); }
      const a = await konto(anmelden ? {aktion: 'anmelden', email: d.get('email'), company: d.get('company')} : {aktion: 'sichern', email: d.get('email'), code, news, company: d.get('company')});
      if (a.status === 429) throw new Error('oft');
      if (a.status === 400) throw new Error('adresse');
      if (!a.ok) throw new Error(a.status);
      const j = await a.json().catch(() => ({}));
      if (anmelden) alsApp && ios ? dialog(`<h2>${t`Schau in dein Postfach`}</h2><p>${t`Kopiere den Link aus deiner Mail: Knopf lange drücken, dann „Link kopieren“. Füge ihn hier ein, dann ist deine Karte da.`}</p>${kForm()}`) : postfach(t`Wenn es zu dieser E-Mail eine Karte gibt, ist der Link jetzt unterwegs.`);
      else { schreib('weltkarte.mail', 1); postfach(j.ergebnis === 'vorhanden' ? t`Zu dieser E-Mail gibt es schon eine Karte. Öffne den Link aus der Mail hier auf diesem Gerät, dann kommen beide Karten zusammen.` : t`Wir haben dir deinen Link geschickt. Damit öffnest du deine Karte auf jedem Gerät.`, news); }
    } catch (x) {
      k.disabled = false; k.textContent = alt;
      fe.textContent = x.message === 'oft' ? t`Gerade zu viele Mails an diese Adresse. Bitte in einer Stunde noch einmal.` : x.message === 'adresse' ? t`Bitte prüf deine E-Mail-Adresse.` : t`Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.`;
    }
  }
  const dialogLogin = () => dialog(`<h2>${t`Link per E-Mail holen`}</h2><p>${t`Gib die E-Mail ein, mit der du deine Karte gesichert hast. Wir schicken dir den Link noch einmal.`}</p>
      <form id="lform">${eFeld()}<div class="knoepfe"><button class="haupt" type="submit">${t`Link schicken`}</button></div><p class="klein" id="efehler" role="alert"></p></form>`);
  // iPhone: Die App auf dem Home-Bildschirm hat einen eigenen Speicher, Links aus Mails öffnen aber Safari.
  const kForm = () => `<form id="kform"><input name="link" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t`Link hier einfügen`}" aria-label="${t`Link hier einfügen`}">
      <div class="knoepfe"><button class="haupt" type="submit">${t`Karte holen`}</button></div><p class="klein" id="kfehler" role="alert"></p></form>`;
  const dialogEinfuegen = start => dialog(`<h2>${start ? t`Hast du schon eine Karte?` : t`Link einfügen`}</h2><p>${t`Kopiere den Link aus deiner Mail: Knopf lange drücken, dann „Link kopieren“. Füge ihn hier ein, dann ist deine Karte da.`}</p>
      ${kForm()}<button class="leise" data-d="login">${t`Link noch einmal per E-Mail holen`}</button>${start ? `<button class="leise" data-d="zu">${t`Nein, neu anfangen`}</button>` : ''}`);
  async function karteHolen(f) {
    const roh = f.querySelector('[name=link]').value.trim(), c = (roh.match(/#k=([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/) || roh.match(/^([A-Za-z0-9_-]{22})$/) || [])[1], fe = f.querySelector('#kfehler'), k = f.querySelector('[type=submit]');
    if (!c) { fe.textContent = t`Das ist nicht der Link zu deiner Karte. Er steht in der Mail hinter dem Knopf.`; return; }
    if (c === code) { $('#dialog').hidden = true; toast(t`Deine gesicherte Karte ist da`); return; }
    k.disabled = true; fe.textContent = '';
    if (wolkeTimer) await wolkeJetzt().catch(() => {});
    const x = await wolkeLaden(neuLesen, c);
    if (x === 'neu') { $('#dialog').hidden = true; toast(t`Deine gesicherte Karte ist da`); return; }
    k.disabled = false; fe.textContent = x === 'weg' ? t`Zu diesem Link gibt es keine Sicherung mehr` : t`Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.`;
  }
  // Einmal nach dem fünften Land fragen, aber erst, wenn kurz nichts mehr angetippt wurde
  let frageTimer = null;
  function behaltenFragen() {
    clearTimeout(frageTimer);
    if (code || besucht.size < 5 || lies('weltkarte.gefragt', 0)) return;
    frageTimer = setTimeout(() => {
      if (code || !$('#dialog').hidden || !$('#bild').hidden) return;
      schreib('weltkarte.gefragt', 1);
      dialog(`<h2>${t`Willst du deine Karte behalten?`}</h2><p>${t`Im Moment liegt sie nur in diesem Browser. Hol dir deinen persönlichen Link und schick ihn dir per WhatsApp. Damit öffnest du deine Karte überall, ohne Konto.`}</p>
        <div class="knoepfe"><button class="haupt" data-d="sichernzeigen">${t`Ja, behalten`}</button><button data-d="zu">${t`Später`}</button></div><p class="klein">${t`Online gespeichert werden nur deine markierten Länder und Orte, deine Wunschliste und dein Name, falls du einen eingibst.`} ${DS()}</p>`);
    }, 2500);
  }
  function dialogApp() {
    if (nurVorschau) return dialog(`<h2>${t`Nur Vorschau`}</h2><p>${t`Das App-Symbol gibt es erst auf der Webseite.`}</p>`);
    if (einladung) { einladung.prompt(); einladung = null; return; }
    if (ios && !code) return dialog(`<h2>${t`Als App aufs iPhone`}</h2><p>${t`Sichere zuerst deine Karte, damit deine Länder in der App gleich da sind.`}</p><div class="knoepfe"><button class="haupt" data-d="anlegenapp">${t`Sichern und weiter`}</button></div><p class="klein">${DS()}</p>`);
    if (ios) history.replaceState(null, '', location.pathname + '#k=' + code);
    dialog(ios ? `<h2>${t`Als App aufs iPhone`}</h2><ol><li>${t`Tippe im Browser auf <b>Teilen</b> (Viereck mit Pfeil nach oben).`}</li><li>${t`Wähle <b>Zum Home-Bildschirm</b>.`}</li><li>${t`Tippe auf <b>Hinzufügen</b>.`}</li></ol><p>${t`Ist die App beim ersten Öffnen leer? Kopiere hier deinen Link und füge ihn dort ein.`}</p><div class="knoepfe"><button data-d="kopieren">${t`Link kopieren`}</button></div><p class="klein">${t`Aus Instagram geöffnet? Dann zuerst oben rechts auf die drei Punkte und „Im Browser öffnen“.`}</p>`
      : `<h2>${t`Als App aufs Handy`}</h2><ol><li>${t`Öffne im Browser das Menü mit den <b>drei Punkten</b>.`}</li><li>${t`Wähle <b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b>.`}</li></ol><p class="klein">${t`Aus Instagram geöffnet? Dann zuerst oben rechts auf die drei Punkte und „Im Browser öffnen“.`}</p>`);
  }
  async function anlegenCode() {
    const b = crypto.getRandomValues(new Uint8Array(17));
    merkeCode(btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22));
    if (!st.t) st.t = Date.now();
    try { await wolkeJetzt(); return true; } catch (e) { merkeCode(null); status(); toast(t`Sichern ging gerade nicht. Bitte später noch einmal.`); return false; }
  }
  $('#dialog').addEventListener('click', async e => {
    if (e.target.id === 'dialog' || e.target.closest('#dialogzu')) { $('#dialog').hidden = true; return; }
    if (e.target.closest('[data-code]')) return codeKopieren(e);
    const zl = e.target.closest('[data-zuland]'), at = e.target.closest('[data-abzteilen]'), fw = e.target.closest('[data-fweg]');
    if (zl) { $('#dialog').hidden = true; return oeffne(landVon(zl.dataset.zuland)); }
    const zm = e.target.closest('[data-zumust]');
    if (zm) { $('#dialog').hidden = true; if (aktuell) schliessen(); if (suche) { suche = ''; $('#suche').value = ''; } reiter = 'must'; $('#inhalt').scrollTop = 0; const m = mustVon(zm.dataset.zumust); if (m) mustZeigen(m); else { if (!desktop()) hoehe('mitte'); zeichneBlatt(); } return; }
    if (at) { $('#dialog').hidden = true; return bild(ABZ.find(a => a.id === at.dataset.abzteilen)); }
    if (fw) { freunde = freunde.filter(f => f.id !== fw.dataset.fweg); schreib('weltkarte.freunde', freunde); zeichneBlatt(); $('#dialog').hidden = true; return; }
    if (e.target.closest('[data-challenge]')) return dialogChallenge();
    const d = e.target.closest('[data-d]')?.dataset.d;
    if (d === 'zu') $('#dialog').hidden = true;
    if (d === 'name') { meinName = $('#fname').value.trim(); schreib('weltkarte.name', meinName); st.n = meinName; sichern(); kopf(); zeichneBlatt(); $('#dialog').hidden = true; }
    if (d === 'fsenden') {
      const n = $('#fname').value.trim(); if (!n) { $('#fname').focus(); return; }
      meinName = n; schreib('weltkarte.name', n); st.n = n; sichern(); kopf(); zeichneBlatt();
      const url = freundLink();
      try { await navigator.share({text: t`Ich war in ${besucht.size} Ländern. Und du?`, url}); }
      catch (x) { if (x.name !== 'AbortError') { const ok = await navigator.clipboard.writeText(url).then(() => 1, () => 0); if (ok) toast(t`Link kopiert`); else dialog(`<h2>${t`Dein Link`}</h2><p>${t`Bitte kopieren und verschicken.`}</p><input readonly value="${esc(url)}" aria-label="${t`Dein Link`}">`); } }
    }
    if (d === 'anlegen' && (nurVorschau || await anlegenCode())) dialogSichern();
    if (d === 'anlegenapp' && await anlegenCode()) dialogApp();
    if (d === 'kopieren') { try { await navigator.clipboard.writeText(sicherLink()); toast(t`Link kopiert`); } catch (x) { if (!$('#slink')) dialogSichern(); $('#slink').select(); toast(t`Bitte den markierten Link kopieren`); } }
    if (d === 'senden') { try { await navigator.share({title: t`Meine Weltkarte (Sicherung)`, url: sicherLink()}); } catch (x) { if (x.name !== 'AbortError') { try { await navigator.clipboard.writeText(sicherLink()); toast(t`Link kopiert`); } catch (y) { $('#slink').select(); } } } }
    if (d === 'loeschen') dialog(`<h2>${t`Sicherung löschen?`}</h2><p>${t`Die Online-Sicherung wird endgültig gelöscht, der Link geht dann nicht mehr. Auf diesem Gerät bleibt deine Karte.`}</p><div class="knoepfe"><button class="haupt" data-d="weg">${t`Endgültig löschen`}</button><button data-d="zurueck">${t`Behalten`}</button></div>`);
    if (d === 'zurueck' || d === 'sichernzeigen') dialogSichern();
    if (d === 'login') dialogLogin();
    if (d === 'einfuegen') dialogEinfuegen();
    if (d === 'paketja' || d === 'paketnein') { paketOffen = false; $('#dialog').hidden = true; if (d === 'paketja') { paketNehmen(paket); neuLesen(); } else mitnehmen(); }
    if (d === 'weg') { clearTimeout(wolkeTimer); wolkeTimer = null; try { await ruf('loeschen', {code}); konto({aktion: 'loeschen', code}).catch(() => {}); merkeCode(null); status(); $('#dialog').hidden = true; toast(t`Online-Sicherung gelöscht`); } catch (x) { toast(t`Löschen ging gerade nicht. Bitte später noch einmal.`); } }
  });
  $('#dialog').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'gform') gruppeSenden(e.target); if (e.target.id === 'kform') karteHolen(e.target); if (e.target.id === 'eform' || e.target.id === 'lform') eSenden(e.target, e.target.id === 'lform'); });
  $('#status').addEventListener('click', dialogSichern);
  const newsZurueck = new URLSearchParams(location.search).get('news');
  if (newsZurueck) {
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(() => toast({ja: t`Danke! Deine Reise-News sind bestätigt.`, ab: t`Erledigt: Du bekommst keine Reise-News mehr.`, alt: t`Dieser Link wurde schon benutzt.`}[newsZurueck] || t`Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.`), 900);
  }

  // ---------- Ereignisse ----------
  $('#inhalt').addEventListener('toggle', e => { if (e.target.matches('.inde')) { inDeAuf = e.target.open; try { localStorage.setItem('weltkarte.inde', inDeAuf ? '1' : '0'); } catch (x) {} } }, true);
  $('#inhalt').addEventListener('click', e => {
    if (e.target.closest('[data-igweg]')) { schreib('weltkarte.igtipp', 1); return zeichneBlatt(); }
    const mu = e.target.closest('[data-must]'), mh = e.target.closest('[data-mhaken]');
    if (mh) return mustHaken(mh.dataset.mhaken);
    if (mu) return mustZeigen(mustVon(mu.dataset.must));
    const h = e.target.closest('[data-land]'), s = e.target.closest('[data-stadt]'), o = e.target.closest('[data-auf]');
    const finde = a2 => laender.find(c => c.a2 === a2);
    const wu = e.target.closest('[data-wunsch]');
    if (e.target.closest('[data-app]')) return dialogApp();
    if (e.target.closest('[data-sichern]')) return dialogSichern();
    if (e.target.closest('[data-name]')) return dialogName();
    if (e.target.closest('[data-challenge]')) return dialogChallenge();
    const re = e.target.closest('[data-reich]'), rt = e.target.closest('[data-reichteilen]');
    if (re) return reichZeigen(re.dataset.reich);
    if (rt) return bild(REICHE.find(r => r.id === rt.dataset.reichteilen));
    const ab = e.target.closest('[data-abz]'), fr = e.target.closest('[data-freund]'), gr = e.target.closest('[data-gruppe]');
    if (ab) return abzDialog(ABZ.find(a => a.id === ab.dataset.abz));
    if (fr) return freundDialog(freunde.find(f => f.id === fr.dataset.freund));
    if (gr) return dialogGruppe(gr.dataset.gruppe);
    if (e.target.closest('[data-code]')) return codeKopieren(e);
    if (wu) { merken(); const a2 = wu.dataset.wunsch; wunsch.has(a2) ? wunsch.delete(a2) : wunsch.add(a2); alles(); }
    else if (h) { const c = finde(h.dataset.land); land(c, !besucht.has(c.a2)); }
    else if (s) stadt(finde(s.dataset.stadt), s.dataset.n);
    else if (o) oeffne(finde(o.dataset.auf));
  });
  $('#hier').addEventListener('click', () => land(aktuell, !besucht.has(aktuell.a2)));
  $('#zurueck').addEventListener('click', schliessen);
  $('#griff').addEventListener('click', () => { if (!gezogen) hoehe({min: 'klein', klein: 'mitte', mitte: 'max', max: 'klein'}[blatt.dataset.h]); });
  // Am Griff oder an der Suchleiste ziehen: das Blatt folgt dem Finger und rastet ein
  let zug = null, gezogen = false;
  addEventListener('pointermove', e => {
    if (!zug || e.pointerId !== zug.id) return;
    const d = zug.y - e.clientY;
    if (!gezogen) { if (Math.abs(d) < 8) return; gezogen = true; $('#suche').blur(); blatt.style.transition = 'none'; }
    if (e.timeStamp > zug.lt) zug.v = .6 * zug.v + .4 * (zug.ly - e.clientY) / (e.timeStamp - zug.lt);
    zug.ly = e.clientY; zug.lt = e.timeStamp;
    blatt.style.height = Math.max(104, Math.min(innerHeight - kopfUnten(), zug.h + d)) + 'px';
  });
  const ende = () => {
    if (!zug) return;
    if (gezogen) {
      const ziel = innerHeight - blatt.offsetHeight - zug.v * 180;
      blatt.style.transition = ''; blatt.offsetHeight; blatt.style.height = '';
      hoehe(['min', 'klein', 'mitte', 'max'].sort((a, b) => Math.abs(hoehePx(a) - ziel) - Math.abs(hoehePx(b) - ziel))[0]);
      setTimeout(() => { gezogen = false; }, 50);
    }
    zug = null;
  };
  addEventListener('pointerup', ende); addEventListener('pointercancel', ende);
  for (const el of [$('#griff'), $('#suchleiste'), $('#landleiste'), $('#reiter')]) {
    el.addEventListener('pointerdown', e => {
      if (desktop() || e.button) return;
      gezogen = false; zug = {y: e.clientY, h: blatt.offsetHeight, id: e.pointerId, ly: e.clientY, lt: e.timeStamp, v: 0};
    });
    el.addEventListener('click', e => { if (gezogen) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  $('#suche').addEventListener('click', () => { if (!desktop()) hoehe('max'); });
  $('#suche').addEventListener('input', e => { suche = e.target.value.trim(); $('#inhalt').scrollTop = 0; zeichneBlatt(); });
  $('#toastzurueck').addEventListener('click', rueckgaengig);
  $('#teilen').addEventListener('click', () => bild());
  $('#ansicht').addEventListener('click', () => {
    ansicht(!flach);
    try { localStorage.setItem('weltkarte.ansicht', flach ? 'flach' : 'globus'); } catch (e) {}
  });
  $('#sprache').addEventListener('click', async e => {
    const b = e.target.closest('[data-s]'); if (!b || b.dataset.s === sp()) return;
    const alt = sp(); SPRACHE.setzen(b.dataset.s);
    try { await ladeNamen(); } catch (x) { SPRACHE.setzen(alt); return toast(t`Die Karte konnte nicht geladen werden.`); }
    benennen(); SPRACHE.seite(); status();
    $('#ansicht').textContent = flach ? t`Globus` : t`Flache Karte`;
    flaechen.select('title').text(f => f.c ? f.c.name : ''); punkte.select('title').text(c => c.name);
    $('#toast').hidden = true; alles(); zeigePins(aktuell);
  });
  $('#bildzu').addEventListener('click', () => { $('#bild').hidden = true; });
  $('#bild').addEventListener('click', e => { if (e.target.id === 'bild') $('#bild').hidden = true; });
  $('#bildteilen').addEventListener('click', async () => {
    const f = bildBlob && new File([bildBlob], 'meine-weltkarte.png', {type: 'image/png'});
    try {
      if (f && navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f], text: t`Ich war in ${besucht.size} von ${ALLE} Ländern. Und du?` + ' ' + heim()});
      else toast(t`Teilen geht hier nicht. Bitte „Speichern“ nutzen.`);
    } catch (e) { if (e.name !== 'AbortError') toast(t`Teilen geht hier nicht. Bitte „Speichern“ nutzen.`); }
  });
  $('#bildladen').addEventListener('click', () => {
    try {
      const a = document.createElement('a'); a.href = $('#bildimg').src; a.download = 'meine-weltkarte.png';
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { toast(t`Bitte lange auf das Bild drücken.`); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#dialog').hidden) $('#dialog').hidden = true; else if (!$('#bild').hidden) $('#bild').hidden = true; else if (aktuell) schliessen(); }
  });
  new ResizeObserver(anlegen).observe(svg.node());
  addEventListener('claude:export', e => e.detail.setRows('#inhalt', laender.filter(c => besucht.has(c.a2)).map(c => ({
    Land: c.name, Kontinent: KN[c.k], Orte: orte(c).join(', ')
  }))));

  if (!desktop()) hoehe('klein');
  anlegen(); alles(); abzPruefen(); globusLaden(); freundAufnehmen();
  addEventListener('hashchange', freundAufnehmen);
  const neuLesen = () => {
    if (st.n && st.n !== meinName) { meinName = st.n; schreib('weltkarte.name', meinName); kopf(); }
    besucht = new Set(st.l); wunsch = new Set(st.w); alles(); abzPruefen();
  };
  wolkeLaden(neuLesen, true).then(x => {
    if (x === 'neu') toast(t`Deine gesicherte Karte ist da`);
    if (x === 'weg') toast(t`Zu diesem Link gibt es keine Sicherung mehr`);
    if (linkCode && !alsApp && !ios) history.replaceState(null, '', location.pathname + location.search);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') wolkeLaden(neuLesen);
    else if (wolkeTimer) wolkeJetzt().catch(() => {});
  });
  if ('serviceWorker' in navigator && !nurVorschau && isSecureContext && document.querySelector('base')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (ios && alsApp && paket && !code && !lies('weltkarte.paket', 0)) {   // erster Start vom Home-Bildschirm
    schreib('weltkarte.paket', 1); schreib('weltkarte.appstart', 1); paketNehmen(paket); neuLesen(); toast(t`Deine Karte ist da`);
  } else if (ios && !alsApp && paket && !code && !besucht.size && !wunsch.size) {   // z. B. aus Instagram in Safari geöffnet
    dialog(`<h2>${t`Karte übernehmen?`}</h2><p>${t`In diesem Link steckt eine Karte mit ${paket.l.length} Ländern.`}</p><div class="knoepfe"><button class="haupt" data-d="paketja">${t`Ja, übernehmen`}</button><button data-d="paketnein">${t`Nein, neu anfangen`}</button></div>`);
  } else if (ios && alsApp && !code && !linkCode && !besucht.size && !lies('weltkarte.appstart', 0)) { schreib('weltkarte.appstart', 1); dialogEinfuegen(true); }
  else if (!besucht.size) toast(t`Tippe auf ein Land, in dem du warst.`);
}
}
