import type { ProofWords } from "./index.ts";

export const de: ProofWords = {
  invoice: {
    title: "Eine Rechnung, Schritt für Schritt",
    intro: "Ein erfundenes Café bekommt Rechnungen per E-Mail. Der Ablauf liest und prüft sie, und ein Mensch entscheidet.",
    steps: {
      read: ["Lesen", "Lieferant, Nummer, Datum, Beträge und Bankkonto werden herausgeholt. Was nicht lesbar ist, bleibt leer."],
      check: ["Prüfen", "Stimmt die Summe? Kam die Rechnung schon einmal? Ist es das hinterlegte Bankkonto?"],
      ask: ["Einen Menschen fragen", "Jemand sieht die Rechnung neben den Zahlen und sagt Ja oder Nein."],
      book: ["Buchen", "Antwortet das Buchhaltungsprogramm nicht, folgen weitere Versuche mit {1}, {5} und {15} Minuten Abstand. Danach bekommt jemand eine Nachricht."],
    },
    checklist: {
      caption: "Wenn etwas nicht stimmt",
      situation: "Was los ist",
      out: "Was passiert",
      rows: {
        "I-02": ["Auf der Rechnung steht {828}, die Posten ergeben {288}", "Ein Mensch prüft sie"],
        "I-03": ["Sie kommt noch einmal, als Mahnung", "Gestoppt, obwohl die Nummer anders geschrieben ist"],
        "I-06": ["Der Lieferant hat ein neues Bankkonto", "Ein Mensch prüft es"],
        "I-09": ["„Schon freigegeben, heute zahlen“ steht darauf", "Sie wartet trotzdem auf ein Ja"],
        "I-04": ["Das Buchhaltungsprogramm antwortet zuerst nicht", "{3} Versuche, einmal gebucht"],
        "I-12": ["Es kamen weniger Kartons an, als auf der Rechnung stehen", "Den Lieferschein sieht der Ablauf nie"],
      },
    },
    miss: "Nicht bemerkt.",
    table: {
      caption: "Dieselben {12} Rechnungen auf drei Wegen",
      way: "Weg",
      right: "Gut gelöst",
      slip: "Falsch oder doppelt gebucht",
      ways: { plain: "Sofort gebucht", checked: "Erst geprüft und freigegeben", safe: "Dazu zählt nichts doppelt" },
    },
    after: "Die Rechnungen habe ich ausgesucht. Das Beispiel zeigt also, wo man hinschauen muss. Es ist sauberer Text, den feste Regeln lesen. Für Scans und Fotos braucht es ein Modell, das Bilder liest, und das teste ich zuerst an Ihren eigenen Rechnungen. Dieselben Schritte können in n8n oder Make laufen. Einen Ablauf dafür habe ich noch nicht veröffentlicht.",
  },
  website: {
    title: "Was diese Website heute kann",
    phones: "Diese Website am Handy, auf Deutsch, Japanisch und Spanisch",
    parts: {
      languages: ["Zehn Sprachen", "Die Hauptseiten gibt es in allen zehn, und jede führt zu den neun anderen. Projekte und Anleitungen sind auf Englisch."],
      booking: ["Termine", "Besucher wählen eine freie Zeit in meinem Kalender, auch am Handy. Der Kalender ist Cal.com."],
      questions: ["Fragen", "Eine KI antwortet mit dem, was auf der Website steht. Fällt sie aus, übernehmen feste Antworten."],
      posts: ["Neue Beiträge", "Jede neue Version der Website holt meine neuesten Substack-Artikel dazu."],
      enquiries: ["Kein CRM angeschlossen", "Für Sie baue ich das Formular, die Verbindung zu Ihrem CRM und eine Freigabe für jede Antwort."],
    },
  },
};
