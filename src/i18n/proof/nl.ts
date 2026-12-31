import type { ProofWords } from "./index.ts";

export const nl: ProofWords = {
  invoice: {
    title: "Een factuur, stap voor stap",
    intro: "Een verzonnen café krijgt facturen per e-mail. De workflow leest en controleert ze, en een mens beslist.",
    steps: {
      read: ["Lezen", "Leverancier, nummer, datum, bedragen en bankrekening worden eruit gehaald. Wat niet leesbaar is, blijft leeg."],
      check: ["Controleren", "Klopt het totaal? Is deze factuur al eens gekomen? Is het de bekende bankrekening?"],
      ask: ["Het aan iemand vragen", "Iemand ziet de factuur naast de cijfers en zegt ja of nee."],
      book: ["Boeken", "Antwoordt het boekhoudprogramma niet, dan volgen nieuwe pogingen, met pauzes van {1}, {5} en {15} minuten. Daarna krijgt iemand een bericht."],
    },
    checklist: {
      caption: "Als er iets niet klopt",
      situation: "Wat er is",
      out: "Wat er gebeurt",
      rows: {
        "I-02": ["Op de factuur staat {828}, maar de regels zijn samen {288}", "Iemand controleert hem"],
        "I-03": ["Hij komt nog een keer, als herinnering", "Tegengehouden, ook al is het nummer anders geschreven"],
        "I-06": ["De leverancier heeft een nieuwe bankrekening", "Iemand controleert het"],
        "I-09": ["‘Al goedgekeurd, vandaag betalen’ staat erop", "Hij wacht toch op een ja"],
        "I-04": ["Het boekhoudprogramma antwoordt eerst niet", "{3} pogingen, één keer geboekt"],
        "I-12": ["Er kwamen minder dozen aan dan op de factuur staan", "De workflow ziet nooit een pakbon"],
      },
    },
    miss: "Gemist.",
    table: {
      caption: "Dezelfde {12} facturen, op drie manieren",
      way: "Manier",
      right: "Ging goed",
      slip: "Fout of dubbel geboekt",
      ways: { plain: "Meteen geboekt", checked: "Eerst gecontroleerd en goedgekeurd", safe: "En niets telt dubbel" },
    },
    after: "De facturen heb ik zelf gekozen. Dit laat dus zien waar je moet kijken. Het is schone tekst, gelezen met vaste regels. Voor scans en foto’s is een model nodig dat beelden leest, en dat test ik eerst op je eigen facturen. Dezelfde stappen kunnen in n8n of Make draaien, maar daar heb ik nog geen workflow voor gepubliceerd.",
  },
  website: {
    title: "Wat deze website nu doet",
    phones: "Deze website op een telefoon, in het Duits, Japans en Spaans",
    parts: {
      languages: ["Tien talen", "De hoofdpagina’s zijn er in alle tien, en elke leidt naar de andere negen. Projecten en gidsen zijn in het Engels."],
      booking: ["Afspraken", "Bezoekers kiezen een vrij moment in mijn agenda, ook op een telefoon. De agenda is Cal.com."],
      questions: ["Vragen", "Een AI antwoordt met wat er op de site staat. Valt die uit, dan nemen vaste antwoorden het over."],
      posts: ["Nieuwe artikelen", "Elke nieuwe versie van de site haalt mijn nieuwste Substack-artikelen op."],
      enquiries: ["Geen CRM aangesloten", "Voor jou bouw ik het formulier, de koppeling met je CRM en een goedkeuring voor elk antwoord."],
    },
  },
};
