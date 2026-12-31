import type { ProofWords } from "./index.ts";

export const fr: ProofWords = {
  invoice: {
    title: "Une facture, étape par étape",
    intro: "Un café inventé reçoit ses factures par e-mail. L’automatisation les lit et les vérifie, et une personne décide.",
    steps: {
      read: ["Lire", "Le fournisseur, le numéro, la date, les montants et le compte bancaire sont relevés. Ce qui est illisible reste vide."],
      check: ["Vérifier", "Le total est-il juste ? La facture est-elle déjà arrivée ? Est-ce le compte bancaire enregistré ?"],
      ask: ["Demander à quelqu’un", "Une personne voit la facture à côté des chiffres et dit oui ou non."],
      book: ["Enregistrer", "Si le logiciel de comptabilité ne répond pas, il y a d’autres essais, avec des pauses de {1}, {5} et {15} minutes. Ensuite, quelqu’un reçoit un message."],
    },
    checklist: {
      caption: "Quand quelque chose ne va pas",
      situation: "Le problème",
      out: "Ce qui se passe",
      rows: {
        "I-02": ["La facture indique {828}, mais ses lignes donnent {288}", "Une personne la vérifie"],
        "I-03": ["Elle arrive encore une fois, comme rappel", "Arrêtée, même si le numéro est écrit autrement"],
        "I-06": ["Le fournisseur a un nouveau compte bancaire", "Une personne vérifie"],
        "I-09": ["« Déjà approuvée, à payer aujourd’hui » est écrit dessus", "Elle attend quand même un oui"],
        "I-04": ["Le logiciel de comptabilité ne répond pas tout de suite", "{3} essais, un seul enregistrement"],
        "I-12": ["Moins de cartons sont arrivés que la facture n’en compte", "L’automatisation ne voit jamais le bon de livraison"],
      },
    },
    miss: "Raté.",
    table: {
      caption: "Les mêmes {12} factures, traitées de trois façons",
      way: "Façon",
      right: "Bien géré",
      slip: "Enregistré à tort ou deux fois",
      ways: { plain: "Enregistrées tout de suite", checked: "Vérifiées et approuvées d’abord", safe: "En plus, rien ne compte deux fois" },
    },
    after: "J’ai choisi les factures. L’exemple montre donc où regarder. C’est du texte propre, lu avec des règles fixes. Les scans et les photos demandent un modèle qui lit les images, et je le teste d’abord sur vos propres factures. Les mêmes étapes peuvent tourner dans n8n ou Make, mais je n’ai pas encore publié de workflow pour eux.",
  },
  website: {
    title: "Ce que ce site fait aujourd’hui",
    phones: "Ce site sur téléphone, en allemand, en japonais et en espagnol",
    parts: {
      languages: ["Dix langues", "Les pages principales existent dans les dix, et chacune mène aux neuf autres. Les projets et les guides sont en anglais."],
      booking: ["Rendez-vous", "Les visiteurs choisissent un créneau libre dans mon agenda, aussi sur téléphone. L’agenda est Cal.com."],
      questions: ["Questions", "Une IA répond avec ce qui se trouve sur le site. Quand elle est en panne, des réponses fixes prennent le relais."],
      posts: ["Nouveaux articles", "Chaque nouvelle version du site récupère mes derniers articles Substack."],
      enquiries: ["Pas de CRM relié", "Pour vous, je ferais le formulaire, le lien avec votre CRM et une validation pour chaque réponse."],
    },
  },
};
