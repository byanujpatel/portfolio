import type { ProofWords } from "./index.ts";

export const it: ProofWords = {
  invoice: {
    title: "Una fattura, passo dopo passo",
    intro: "Un bar inventato riceve le fatture via email. Il flusso le legge e le controlla, e una persona decide.",
    steps: {
      read: ["Leggere", "Prende fornitore, numero, data, importi e conto bancario. Quello che non si legge resta vuoto."],
      check: ["Controllare", "Il totale torna? Questa fattura era già arrivata? È il conto bancario registrato?"],
      ask: ["Chiedere a una persona", "Qualcuno vede la fattura accanto ai numeri e dice sì o no."],
      book: ["Registrare", "Se il programma di contabilità non risponde, ci riprova con pause di {1}, {5} e {15} minuti. Poi qualcuno riceve un messaggio."],
    },
    checklist: {
      caption: "Quando qualcosa non torna",
      situation: "Che cosa c’è",
      out: "Che cosa succede",
      rows: {
        "I-02": ["Sulla fattura c’è {828}, ma le righe danno {288}", "Una persona la controlla"],
        "I-03": ["Arriva un’altra volta, come sollecito", "Fermata, anche se il numero è scritto in modo diverso"],
        "I-06": ["Il fornitore ha un nuovo conto bancario", "Una persona controlla"],
        "I-09": ["C’è scritto «Già approvata, pagare oggi»", "Aspetta comunque un sì"],
        "I-04": ["Il programma di contabilità all’inizio non risponde", "{3} tentativi, registrata una volta"],
        "I-12": ["Sono arrivate meno scatole di quelle in fattura", "Il flusso non vede mai il documento di trasporto"],
      },
    },
    miss: "Sfuggito.",
    table: {
      caption: "Le stesse {12} fatture, gestite in tre modi",
      way: "Modo",
      right: "Gestite bene",
      slip: "Registrate male o due volte",
      ways: { plain: "Registrate subito", checked: "Prima controllate e approvate", safe: "In più, niente conta due volte" },
    },
    after: "Le fatture le ho scelte io, quindi l’esempio mostra dove guardare. È testo pulito, letto con regole fisse. Per scansioni e foto serve un modello che legge le immagini, e lo provo prima sulle tue fatture. Gli stessi passaggi possono girare in n8n o Make, ma non ho ancora pubblicato un flusso per loro.",
  },
  website: {
    title: "Che cosa fa oggi questo sito",
    phones: "Questo sito sul telefono, in tedesco, giapponese e spagnolo",
    parts: {
      languages: ["Dieci lingue", "Le pagine principali sono in tutte e dieci, e ognuna porta alle altre nove. Progetti e guide sono in inglese."],
      booking: ["Appuntamenti", "Chi visita il sito sceglie un orario libero nel mio calendario, anche dal telefono. Il calendario è Cal.com."],
      questions: ["Domande", "Un’AI risponde con quello che c’è sul sito. Quando non funziona, arrivano risposte fisse."],
      posts: ["Nuovi articoli", "Ogni nuova versione del sito prende i miei ultimi articoli su Substack."],
      enquiries: ["Nessun CRM collegato", "Per te farei il modulo, il collegamento al tuo CRM e un’approvazione per ogni risposta."],
    },
  },
};
