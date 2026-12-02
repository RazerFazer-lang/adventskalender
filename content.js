/* ============================================================
   ✏️  INHALTE DER 24 TÜRCHEN
   Hier kannst du alle Texte ganz einfach ändern.
   - Text zwischen den `Backticks` darf über mehrere Zeilen gehen.
   - Eine leere Zeile = neuer Absatz.
   - oeffnen: "schleife" | "deckel" | "siegel" | "rubbeln"
   - effekt:  "konfetti" | "sterne" | "herzen" | "schnee" | "glitzer"
   ============================================================ */

window.KALENDER = {
  jahr: 2026,
  name: "Niki",
  kosename: "Mausi",
  zuFrueh: "Nicht Schummeln Mausi!! <333\nAbwarten okay Pinguu? <3",
  unterschrift: "hab dich lieb mausi <3",

  tuerchen: {
    1: {
      typ: "nachricht", oeffnen: "schleife", effekt: "schnee",
      titel: "Hey Mausi!",
      text: `Willkommen in deinem eigenen Adventskalender! 🎄

Ab heute wartet jeden Tag ein Türchen auf dich – mit Nachrichten, Erinnerungen, kleinen Spielen, Gutscheinen und Liedern. Alles nur für dich, weil du für mich der wichtigste Mensch auf dieser Welt bist.

Ein Türchen pro Tag, okay? Kein Schummeln, Pinguu! 🐧`
    },

    2: {
      typ: "nachricht", oeffnen: "deckel", effekt: "sterne",
      titel: "Wie alles anfing",
      text: `Weißt du noch? Alles hat in einer WhatsApp-Gruppe angefangen. Eine von so vielen Gruppen, voll mit Nachrichten, die man meistens nur überfliegt.

Aber dann warst da du.

Ich glaube, keiner von uns hätte damals gedacht, dass aus ein paar Nachrichten mal etwas so Wertvolles wird. Ich bin so dankbar für diese eine Gruppe – denn ohne sie hätte ich dich vielleicht nie gefunden. 💫`
    },

    3: {
      typ: "lied", oeffnen: "siegel", effekt: "glitzer",
      titel: "Unser Lied Nr. 1",
      song: "Never Enough",
      kuenstler: "Loren Allred · The Greatest Showman",
      text: `Manche Lieder hört man einfach – und manche fühlt man. Das hier ist so eins.

Mach es laut, schließ kurz die Augen und denk dran: Du bist für mich mehr als genug. Immer. 🤍`
    },

    4: {
      typ: "rubbellos", oeffnen: "deckel", effekt: "konfetti",
      titel: "Rubbel mich frei!",
      gewinn: "🎬 Filmabend-Gutschein",
      text: `Du suchst den Film aus, ich sorge für die Snacks – und ich beschwer mich kein einziges Mal. Versprochen.`
    },

    5: {
      typ: "spruch", oeffnen: "rubbeln", effekt: "herzen",
      titel: "Kleine Erinnerung",
      spruch: "Manche Menschen kommen in dein Leben und plötzlich ist alles ein bisschen heller. Du bist so ein Mensch.",
      text: "Nur damit du's heute weißt. ✨"
    },

    6: {
      typ: "geschenk", oeffnen: "siegel", effekt: "sterne",
      titel: "Nikolaus-Überraschung!",
      text: `Ho ho ho, Mausi! 🎅

Heute ist Nikolaus – und der war auch bei dir. Diesmal gibt es nicht nur etwas auf dem Bildschirm…

Frag mich mal ganz unauffällig nach deiner Nikolaus-Überraschung. 👀🎁`
    },

    7: {
      typ: "quiz", oeffnen: "deckel", effekt: "konfetti",
      titel: "Das große Mausi-Quiz",
      text: "Wie gut kennst du uns? 5 Fragen – los geht's! 🧠",
      fragen: [
        { frage: "Wo haben wir uns kennengelernt?",
          antworten: ["Im Supermarkt an der Kasse", "In einer WhatsApp-Gruppe", "Auf dem Mond", "Im Pinguin-Gehege"],
          richtig: 1, info: "Die beste Gruppe aller Zeiten. 💬" },
        { frage: "Wie nenne ich dich am liebsten?",
          antworten: ["Frau Niki", "Chefin", "Mausi", "Hey du"],
          richtig: 2, info: "Mausi. Für immer. 🐭💙" },
        { frage: "Welche Tiere machen dich sofort glücklich?",
          antworten: ["Spinnen", "Tauben", "Quallen", "Katzen und Hundis"],
          richtig: 3, info: "Katzen UND Hundis – warum sich entscheiden? 🐱🐶" },
        { frage: "Welches Lied steckte in Türchen 3?",
          antworten: ["Never Enough", "Last Christmas", "Baby Shark", "Atemlos"],
          richtig: 0, info: "Never Enough – genau wie du. 🎶" },
        { frage: "Wie lieb hab ich dich?",
          antworten: ["Ganz doll", "Unendlich", "Mehr als alle Sterne", "Bis zum Mond und zurück"],
          richtig: -1, info: "Fangfrage! Alle Antworten sind viel zu klein. 🥹" }
      ]
    },

    8: {
      typ: "liste", oeffnen: "deckel", effekt: "herzen",
      titel: "Was ich an dir liebe",
      text: "Eine kleine Liste, die eigentlich unendlich lang sein müsste:",
      punkte: [
        "Dass du einfach du bist – ohne dich zu verstellen.",
        "Dass selbst eine kleine Nachricht von dir meinen ganzen Tag besser macht.",
        "Dass ich mit dir über alles reden kann.",
        "Dass du so ein großes Herz hast (besonders für Katzen und Hundis 🐱🐶).",
        "Dass du mich verstehst, manchmal sogar besser als ich mich selbst.",
        "Dass es dich gibt. 💙"
      ]
    },

    9: {
      typ: "gutschein", oeffnen: "schleife", effekt: "glitzer",
      titel: "Ein Gutschein für dich",
      gewinn: "🎧 Sprachnachrichten-Marathon",
      text: `Einlösbar, wann immer du willst: Ich höre mir alles an, was dich beschäftigt – egal wie lang, egal wie spät.`
    },

    10: {
      typ: "schneekugel", oeffnen: "deckel", effekt: "schnee",
      titel: "Schüttel mich!",
      text: "In dieser Schneekugel versteckt sich eine Nachricht. Schüttel dein Handy – oder wisch mit dem Finger über die Kugel! ❄️",
      nachricht: "Egal wie durcheinander die Welt manchmal ist – mit dir wird alles wieder ruhig und schön. 🤍"
    },

    11: {
      typ: "lied", oeffnen: "siegel", effekt: "sterne",
      titel: "Unser Lied Nr. 2",
      song: "SUIATSU",
      kuenstler: "Stray Kids",
      text: `Für die Tage, an denen du Energie brauchst: aufdrehen, mitwippen, Stray Kids machen lassen.

Und wenn du's hörst, denk an mich. 🖤`
    },

    12: {
      typ: "spruch", oeffnen: "rubbeln", effekt: "glitzer",
      titel: "Wusstest du schon?",
      spruch: "Es gibt Menschen, die man nicht sucht, sondern findet. Und dann will man sie nie wieder hergeben.",
      text: "Dich geb ich nie wieder her. 💙"
    },

    13: {
      typ: "puzzle", oeffnen: "schleife", effekt: "konfetti",
      titel: "Puzzle-Zeit",
      text: "Tippe zwei Teile nacheinander an, um sie zu tauschen. Was kommt wohl raus? 🧩",
      geschafft: "Geschafft! Und das stimmt übrigens zu 100 Prozent. 💙"
    },

    14: {
      typ: "nachricht", oeffnen: "siegel", effekt: "sterne",
      titel: "Für die grauen Tage",
      text: `Falls du heute – oder irgendwann – einen Tag hast, an dem alles zu viel ist: Lies das hier.

Du bist stark, auch wenn du dich nicht so fühlst. Du bist wertvoll, auch an Tagen, an denen du nichts schaffst. Und du bist nie allein, denn du hast mich. Immer.

Schreib mir einfach. Eine Nachricht reicht. Ich bin da. 🤍`
    },

    15: {
      typ: "rubbellos", oeffnen: "deckel", effekt: "herzen",
      titel: "Rubbellos Nr. 2",
      gewinn: "🐱🐶 Tierbilder-Flut",
      text: `Einlösbar per Nachricht: Ich schicke dir so viele Katzen- und Hundebilder, bis du nur noch lächeln kannst.`
    },

    16: {
      typ: "nachricht", oeffnen: "schleife", effekt: "glitzer",
      titel: "Danke",
      text: `Danke für jede Nachricht. Für jedes Lachen. Für jedes „Ich bin da“.

Für all die kleinen Momente, die für dich vielleicht nichts Besonderes waren – für mich aber alles.

Danke, dass du du bist, Mausi. <3`
    },

    17: {
      typ: "geschenk", oeffnen: "siegel", effekt: "konfetti",
      titel: "Psst… echte Überraschung!",
      text: `Heute gibt's nicht nur was auf dem Bildschirm. 👀

Frag mich mal nach deinem Geschenk von Türchen 17 – du wirst schon sehen. 🎁`
    },

    18: {
      typ: "lied", oeffnen: "deckel", effekt: "sterne",
      titel: "Unser Lied Nr. 3",
      song: "Misunderstood",
      kuenstler: "Hannah Bahng",
      text: `Ein Lied für die leisen Momente.

Und falls du dich je missverstanden fühlst: Ich will dich immer verstehen. Vielleicht nicht immer sofort – aber immer. 💙`
    },

    19: {
      typ: "gutschein", oeffnen: "rubbeln", effekt: "schnee",
      titel: "Noch ein Gutschein",
      gewinn: "👑 Ein Tag nach deinen Regeln",
      text: `Du bestimmst: was wir machen, was wir schauen, worüber wir reden. Ich sag zu allem Ja. (Fast allem 😄)`
    },

    20: {
      typ: "nachricht", oeffnen: "schleife", effekt: "sterne",
      titel: "Was ich mir für uns wünsche",
      text: `Dass wir uns nie aus den Augen verlieren.

Dass wir noch tausend Nachrichten, Sprachis und Insider sammeln. Dass wir zusammen lachen, bis wir nicht mehr können. Dass du immer weißt, wie wichtig du mir bist.

Und dass wir in zehn Jahren auf diesen Kalender zurückschauen und lächeln. 🌟`
    },

    21: {
      typ: "rubbellos", oeffnen: "siegel", effekt: "glitzer",
      titel: "Rubbellos Nr. 3",
      gewinn: "☕ Kakao-Date",
      text: `Mit extra Sahne und Marshmallows. Ob nebeneinander oder per Videocall: du + ich + Kakao = perfekt.`
    },

    22: {
      typ: "spruch", oeffnen: "rubbeln", effekt: "herzen",
      titel: "Ein Satz für dich",
      spruch: "Von allen Menschen auf dieser Welt bin ich so froh, dass ausgerechnet du meine beste Freundin bist.",
      text: "Ganz ehrlich. 🤍"
    },

    23: {
      typ: "nachricht", oeffnen: "schleife", effekt: "schnee",
      titel: "Nur noch einmal schlafen!",
      text: `Morgen ist Heiligabend, Mausi! 🎄

Mach's dir heute gemütlich, trink was Warmes und hör vielleicht nochmal unsere Lieder.

Und morgen… wartet das letzte und größte Türchen auf dich. Ich bin schon so aufgeregt! 🐧💫`
    },

    24: {
      typ: "finale", oeffnen: "schleife", effekt: "sterne",
      titel: "Frohe Weihnachten",
      text: `Meine liebe Mausi,

24 Türchen sind jetzt offen – aber ehrlich gesagt würden nicht mal tausend reichen, um dir zu sagen, wie viel du mir bedeutest.

Du bist der wichtigste Mensch auf dieser Welt für mich. Aus einer einfachen WhatsApp-Gruppe ist etwas geworden, das ich gegen nichts eintauschen würde. Jede Erinnerung mit dir ist toll – und selbst jede kleine Nachricht von dir ist perfekt.

Danke, dass es dich gibt. Danke, dass du meine beste Freundin bist.

Ich wünsche dir die schönsten Weihnachten: ganz viel Wärme, Kakao, Katzen, Hundis – und dass du nie vergisst, wie wundervoll du bist.

Ich bleib für immer an deiner Seite, Pinguu. 🐧`
    }
  }
};
