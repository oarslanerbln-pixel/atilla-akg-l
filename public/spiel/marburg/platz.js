/* Inhalte des Marktplatzes. Die Geschichte und alle Personen sind erfunden.
   Wahr und belegt (staedte/marburg/recherche.md): Der Hahn auf dem Rathaus schlägt zur vollen Stunde mit den Flügeln, dazu bläst ein Trompeter. */
window.PLATZ = {
  breite: 2050, hoehe: 1146,
  sitze: [[789, 862], [1809, 768], [84, 866]], // wo die Krähe landet: Tafel, Laterne, Geländer
  ziele: {
    blumenfrau: { name: "Blumenfrau", x: 400, y: 1030, h: 330, bei: [585, 1030, -1] },
    uhrmacher: { name: "Uhrmacher", x: 1255, y: 1010, h: 318, bei: [1085, 1020, 1] },
    kraehe: { name: "Krähe", h: 105 },
    stein: { name: "Loser Stein", x: 1945, y: 1092, h: 46, bei: [1865, 1080, 1] },
    uhr: { name: "Rathausuhr", feld: [1060, 230, 1180, 420], bei: [1000, 965, 1] },
    seite: { name: "Idas Seite", x: 1500, y: 1070, h: 40, bei: [1440, 1070, 1] }
  },
  auftrag: ["Hol die Seite zurück!", "Bring die Uhr zum Laufen!", "Heb die Seite auf!"],
  texte: {
    anfang: [["Jonas", "He! Das ist meine Seite! Na ja, Idas Seite."]],
    kraehe: [
      [["Jonas", "Fast! Sie ist zu schnell."]],
      [["Jonas", "Schon wieder weg. Die lacht mich doch aus."]],
      [["Jonas", "So fange ich sie nie. Sie müsste sich richtig erschrecken."]]
    ],
    blumenfrau: [["Blumenfrau", "Die Krähe? Die klaut hier alles. Angst hat sie nur vor dem Hahn."], ["Jonas", "Vor welchem Hahn?"], ["Blumenfrau", "Na, dem ganz oben auf dem Rathaus! Zur vollen Stunde schlägt er mit den Flügeln. Nur heute nicht. Frag den Uhrmacher."]],
    blumenfrauWieder: [["Blumenfrau", "Frag den Uhrmacher, was mit dem Hahn los ist. Und lehn dich nicht an den Tisch, der wackelt."]],
    uhrmacher: [["Uhrmacher", "Gleich ist volle Stunde, und die Uhr steht! Jemand hat meine Kurbel genommen."], ["Jonas", "Wer denn?"], ["Uhrmacher", "Heute früh lag sie noch beim Blumenstand. Ohne Uhr schlägt der Hahn nicht, und nur vor dem hat die Krähe Angst."]],
    uhrmacherWieder: [["Uhrmacher", "Ohne Kurbel keine Uhr. Ohne Uhr kein Hahn. Schau mal beim Blumenstand."]],
    tisch: [["Jonas", "Was klemmt da unter deinem Tischbein?"], ["Blumenfrau", "Das alte Eisending? Ohne das kippt mir alles um. Bring mir etwas Flaches, Schweres, dann kannst du es haben."]],
    tischWieder: [["Blumenfrau", "Etwas Flaches, Schweres, mein Junge. Sonst rollen die Tulpen den Marktplatz runter."]],
    steinNehmen: [["Jonas", "Ein loser Pflasterstein. Ganz schön schwer."]],
    steinFrueh: [["Blumenfrau", "Ein Stein? Verkaufen kann ich den nicht."]],
    tausch: [["Blumenfrau", "Passt genau! Da, nimm dein Eisending."], ["Jonas", "Das ist die Kurbel!"]],
    steinUhrmacher: [["Uhrmacher", "Mit einem Stein? So repariert man Fenster, keine Uhren."]],
    steinKraehe: [["Jonas", "Nein. Auf Vögel wirft man nicht."]],
    kurbelKraehe: [["Jonas", "Die Krähe kann man leider nicht aufziehen."]],
    kurbelBlume: [["Blumenfrau", "Behalt sie. Mein Tisch steht jetzt besser als das Rathaus."]],
    kurbelUhr: [["Jonas", "Da komme ich nicht ran. Das ist etwas für den Uhrmacher."]],
    uhr: [["Jonas", "Die Uhr steht. Und der Hahn da oben rührt sich nicht."]],
    blumenfrauSchluss: [["Blumenfrau", "Hast du den Hahn gesehen? Herrlich! Jetzt lauf, deine Seite liegt da."]],
    blumenfrauEnde: [["Blumenfrau", "Na los, der Uhrmacher wartet auf seine Kurbel!"]],
    kurbelGeben: [["Uhrmacher", "Meine Kurbel! Jetzt schau nach oben, Junge. Ganz nach oben."]],
    rathaustuer: [[["Stimme", "Wer da?"], ["Jonas", "Jonas. Ich suche eine Krähe."], ["Stimme", "Hier sind nur Akten. Die fliegen nicht."]], [["Stimme", "Immer noch nur Akten."]]],
    schaufenster: [[["Jonas", "Sitzt die Frisur? … Nein."]], [["Jonas", "Immer noch nicht."]]],
    haustuer: [[["Stimme", "Wir kaufen nichts!"], ["Jonas", "Ich verkaufe auch nichts!"], ["Stimme", "Dann erst recht nicht!"]], [["Jonas", "Ich lasse die lieber in Ruhe."]]],
    danach: [["Jonas", "Ha! Sie hat die Seite fallen lassen!"]],
    fertig: [["Uhrmacher", "Läuft wie geschmiert. Heb deine Seite auf, bevor der Wind sie holt."]]
  },
  brief: ["Jonas,", "tausendmal bist du am Rathaus vorbeigelaufen. Hast du je gesehen, was ganz oben sitzt?", "Geh jetzt zur Kirche mit der blauen Tür. Zähl die Beschläge. Und glaub mir nicht alles.", "Ida"],
  vorOrt: "Zur vollen Stunde schlägt der Hahn wirklich mit den Flügeln, und ein Trompeter bläst dazu. Wo steht der Trompeter? Das siehst du nur vom Marktplatz aus."
};
