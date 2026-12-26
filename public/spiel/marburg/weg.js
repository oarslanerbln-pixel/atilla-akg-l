/* Inhalte des Schlosswegs. Geschichte, Personen, Tor und Katze sind erfunden, der Weg ist verkürzt gezeichnet.
   Wahr und belegt (staedte/marburg/recherche.md, Nachtrag): drei Beschläge je Türflügel; der Name der Kugelkirche kommt von der Kapuze „Kogel“ oder „Gugel“ (Tafel an der Kirche). */
window.WEG = {
  breite: 2050, hoehe: 1146,
  pfad: [[60, 1078], [640, 1088], [700, 1078], [1050, 893], [1185, 868], [1425, 722], [1500, 702], [2000, 702]],   // Linie, auf der Jonas geht
  sitze: [[628, 722], [1345, 574], [1925, 590]],   // Plätze der Krähe: Mauer, Pfeiler, Brüstung
  ziele: {
    tuer: { name: "Blaue Tür", feld: [225, 450, 560, 1010], bei: [592, 0, -1] },
    tafel: { name: "Tafel an der Kirche", feld: [24, 560, 96, 665], bei: [215, 0, -1] },
    alter: { name: "Alter Mann", x: 122, y: 1092, h: 232, bei: [262, 5, -1] },
    kraehe: { name: "Krähe" },
    nuss: { name: "Walnuss", x: 1122, y: 898, h: 32, bei: [1068, 8, 1] },
    glocke: { name: "Glocke am Haus", x: 630, y: 640, h: 150, bei: [585, -15, 1] },
    nachbarin: { name: "Fenster", feld: [660, 485, 808, 635], bei: [585, -15, 1] },
    katze: { name: "Katze auf dem Dach", x: 838, y: 462, h: 104, bei: [690, -15, 1] },
    schluessel: { name: "Schlüssel an der Dachrinne", x: 880, y: 560, h: 102, bei: [690, -15, 1] },
    tor: { name: "Tor", x: 1424, y: 738, h: 200, bei: [1318, 0, 1] },
    ida: { name: "Frau auf der Terrasse", x: 1800, y: 716, h: 218, bei: [1655, 10, 1] },
    burg: { name: "Schloss", feld: [1330, 70, 1810, 470] }
  },
  auftrag: { tuer: "Sieh dir die blaue Tür an!", weg: "Such den Schlüssel!", hol: "Hol den Schlüssel!", auf: "Schließ das Tor auf!", rauf: "Wer zeichnet da oben?" },
  texte: {
    anfang: [["Jonas", "Die blaue Tür! Und schau, wer da schon sitzt."], ["Jonas", "Diesmal hat sie wenigstens nichts im Schnabel."]],
    tuerFertig: [["Jonas", "Drei Beschläge, nicht vier. Der Schlüssel hängt, wo nur Vögel hinkommen."]],
    alter: [["Alter Mann", "Das Tor zum Schloss? Zu. Der Schlüssel hängt dort an der Dachrinne."], ["Jonas", "Wer hängt denn da einen Schlüssel hin?"], ["Alter Mann", "Jemand mit Humor. Du kommst da nicht hoch. Aber die Krähe da auf der Mauer, die schon."]],
    alterKraehe: [["Alter Mann", "Für eine Walnuss macht die alles. Auf der Treppe liegt meistens eine."]],
    alterNuss: [["Alter Mann", "Na los, gib ihr die Nuss. Ich schaue zu."]],
    alterKatze: [["Alter Mann", "Die Dicke auf dem Dach? Das ist Minka. Die rührt sich nur, wenn es Futter gibt."], ["Alter Mann", "Bei der Nachbarin bimmelt man dafür. Hat sie ihr beigebracht. Oder umgekehrt."]],
    alterEnde: [["Alter Mann", "Ich sitze hier seit dreißig Jahren. So gut war es noch nie."]],
    alterGibNuss: [["Alter Mann", "Nett von dir. Aber da beiße ich mir die Zähne aus."]],
    alterGibSchluessel: [["Alter Mann", "Das Tor ist da oben, Junge. Nicht bei mir."]],
    kraehe: [["Jonas", "Sie schaut auf meine Tasche. Ich glaube, sie hat Hunger."]],
    kraeheNuss: [["Jonas", "Hier. Du hilfst mir, und ich teile mit dir. Abgemacht?"]],
    kraehePartner: [["Jonas", "Sie nickt! Ab jetzt kann ich sie losschicken."]],
    kraeheWieder: [["Jonas", "Meine Krähe. Na ja, sie sieht das vermutlich andersherum."]],
    kraeheSchluessel: [["Jonas", "Nein, den behalte ich. Dich kenne ich."]],
    nuss: [["Jonas", "Eine Walnuss. Nicht für mich, ich habe keinen Schnabel."]],
    hoch: [["Jonas", "Viel zu hoch. Da bräuchte ich Flügel."]],
    glocke: [["Jonas", "An die Glocke komme ich von hier unten nicht ran."]],
    fenster: [["Jonas", "Schöne Blumen. Zu Hause scheint niemand zu sein."]],
    katze: [["Jonas", "Die ist dick. Die bewegt sich bestimmt nur fürs Essen."]],
    tor: [["Jonas", "Abgeschlossen. Dahinter geht es zum Schloss."]],
    torOffen: [["Jonas", "Es klemmt, es quietscht … und es ist offen!"]],
    torNuss: [["Jonas", "Das ist ein Schloss, kein Nussknacker."]],
    ida: [["Jonas", "Da oben sitzt jemand und zeichnet. Von hier erkenne ich nichts."]],
    burg: [["Jonas", "Das Schloss. Da will ich hin."]],
    k: {
      katze: [["Jonas", "Einmal gefaucht, und schon ist sie wieder da. Die Katze muss erst weg."]],
      alter: [["Alter Mann", "Finger weg von meiner Mütze! Schnabel auch!"]],
      tuer: [["Jonas", "Sie klopft an. Höflich ist sie ja."]],
      tor: [["Jonas", "Sie passt durch die Stäbe. Ich nicht."]],
      burg: [["Jonas", "Einmal um den Turm und zurück. Angeberin."]],
      nachbarin: [["Jonas", "Eine Blüte? Danke. Hilft nicht, aber danke."]],
      ida: [["Jonas", "Sie hat sich kraulen lassen. Wer ist das da oben?"]],
      tafel: [["Jonas", "Lesen kann sie also auch nicht."]],
      glockeWieder: [["Jonas", "Einmal klingeln reicht. Die Katze frisst schon."]],
      nix: [["Jonas", "Das kann ich selbst."]]
    },
    nachbarin: [["Nachbarin", "Minka! Essen ist fertig!"]],
    nachbarinDanach: [["Nachbarin", "Und wer hat jetzt geklingelt?"], ["Jonas", "Äh. Ein Vogel."]],
    schluessel: [["Jonas", "Der Schlüssel! Du bist die beste Krähe von Marburg."]],
    finale: [["Ida", "Da bist du ja. Ich habe schon drei Seiten voll."], ["Jonas", "Ida! Du hättest einfach anrufen können."], ["Ida", "Dann hättest du wieder nur aufs Telefon geschaut."], ["Jonas", "Und die Krähe?"], ["Ida", "Die arbeitet für mich. Seit Jahren. Setz dich, gleich wird das Licht schön."]]
  },
  tuer: {
    frage: "Das hier ist Idas Zeichnung. Eine Sache hat sie geschwindelt. Wie viele rote Beschläge hat <b>ein Türflügel</b> wirklich?",
    vier: "So hat Ida es gezeichnet. Schau dir die echte Tür an!", falsch: "Schau noch mal auf die echte Tür.",
    gut: ["Drei! Du schaust ja doch hin.", "Das Tor zum Schloss ist abgeschlossen. Der Schlüssel hängt da, wo nur Vögel hinkommen.", "Ida"]
  },
  tafel: {
    start: "Hier hängt an der echten Kirche eine Tafel. Was darauf steht, erfährst du nur vor Ort. Bist du gerade in Marburg?",
    frage: "Die Kirche heißt Kugelkirche. Wonach? Die Antwort steht auf der Tafel.", wahl: ["Nach einer Kugel", "Nach einer Kapuze", "Nach einem Kegel"], richtig: 1,
    falsch: "Das dachte Jonas auch. Lies noch mal genau.", gut: "Laut Tafel bauten Brüder sie um 1517. Ihre spitze Kapuze hieß „Kogel“ oder „Gugel“. Daraus wurde die Kugelkirche.",
    spaeter: "Dann bleibt dieses Fundstück verdeckt. Es wartet in der Kugelgasse auf dich."
  },
  schluss: ["Das da unten ist Marburg. Gezeichnet habe ich. Gelaufen bist du.", "Ida"],
  schlussText: "Das ist eine Probe mit zwei Orten. Im fertigen Spiel kommen weitere dazu, und welche das sind, entscheidet Marburg. Der Weg ist verkürzt gezeichnet. Tor, Katze und Nachbarin sind erfunden."
};
