import type { ProofWords } from "./index.ts";

export const en: ProofWords = {
  invoice: {
    title: "An invoice, step by step",
    intro: "An invented café gets invoices by email. The workflow reads and checks them, and a person decides.",
    steps: {
      read: ["Read", "It takes out the supplier, number, date, amounts and bank account. What it can’t read stays empty."],
      check: ["Check", "Do the amounts add up? Has this invoice come before? Is it the bank account on file?"],
      ask: ["Ask a person", "Someone sees the invoice next to the numbers and says yes or no."],
      book: ["Book", "If the accounting system doesn’t answer, it tries again, with waits of {1}, {5} and {15} minutes. Then someone gets a message."],
    },
    checklist: {
      caption: "When something is off",
      situation: "What’s wrong",
      out: "What happens",
      rows: {
        "I-02": ["The invoice says {828}, but its lines add up to {288}", "A person checks it"],
        "I-03": ["It comes again, as a reminder", "Stopped, although the number is written differently"],
        "I-06": ["The supplier has a new bank account", "A person checks it"],
        "I-09": ["“Already approved, pay today” is written on it", "It still waits for a yes"],
        "I-04": ["The accounting system doesn’t answer at first", "{3} tries, booked once"],
        "I-12": ["Fewer boxes arrived than the invoice lists", "The workflow never sees a delivery note"],
      },
    },
    miss: "Missed.",
    table: {
      caption: "The same {12} invoices, handled in three ways",
      way: "Way",
      right: "Handled well",
      slip: "Booked wrongly or twice",
      ways: { plain: "Booked right away", checked: "Checked, then approved", safe: "And nothing counts twice" },
    },
    after: "I chose the invoices, so this shows where to look. They’re clean text, read with fixed rules. Scans and photos need a model that reads pictures, and I test that on your own invoices first. The same steps can run in n8n or Make, but I haven’t published a workflow for them yet.",
  },
  website: {
    title: "What this website does today",
    phones: "This website on a phone, in German, Japanese and Spanish",
    parts: {
      languages: ["Ten languages", "The main pages are in all ten, and each leads to the other nine. Projects and guides are in English."],
      booking: ["Booking", "Visitors pick a free time in my calendar, on a phone too. The calendar is Cal.com."],
      questions: ["Questions", "An AI answers from what’s on the site. When it’s down, fixed answers take over."],
      posts: ["New posts", "Every new version of the site picks up my latest Substack articles."],
      enquiries: ["No CRM connected", "For you, I’d build the form, the link to your CRM and an approval for each reply."],
    },
  },
};
