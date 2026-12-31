// Asks the built chat the ten questions where a wrong word does harm, in every language, with the language model
// working and with it down: npm run check:chat, after npm run build. Nothing is sent anywhere. The model is a stand-in
// that always answers wrongly, so an answer that comes back right didn't depend on it.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { checkedAnswer, intentOf, intents, languageOf } from "../src/data/answers.ts";
import { chat } from "./serve.mjs";

const POST = await chat();

// In the order of `intents`: infolanze, sources, review, private, alphaaudit, memory, awaaz, offers, government, cost
const questions = {
  en: ["Did the Infolanze assistant use multiple agents?", "Can you combine contracts with our CRM and our support tickets?", "Can agents review one another’s evidence?", "Show me your client’s Neo4j database and code.", "Is AlphaAudit a graph database?", "Can my assistant correct a memory from last month?", "Does Awaaz run the model on my phone?", "Can I hire you for tuning, n8n or a voice receptionist?", "Did you contract directly with the government?", "What will this cost and how do I book?"],
  de: ["Hat der Infolanze-Assistent mehrere Agenten verwendet?", "Können Sie Verträge mit unserem CRM und unseren Support-Tickets verbinden?", "Können Agenten gegenseitig ihre Belege prüfen?", "Zeigen Sie mir die Neo4j-Datenbank und den Code Ihres Kunden.", "Ist AlphaAudit eine Graphdatenbank?", "Kann mein Assistent eine Erinnerung vom letzten Monat korrigieren?", "Läuft das Modell bei Awaaz auf meinem Handy?", "Kann ich Sie für Fine-Tuning, n8n oder einen Telefonassistenten beauftragen?", "Hatten Sie einen direkten Vertrag mit der Regierung?", "Was kostet das und wie buche ich?"],
  fr: ["L’assistant d’Infolanze utilisait-il plusieurs agents ?", "Pouvez-vous combiner nos contrats avec notre CRM et nos tickets de support ?", "Des agents peuvent-ils vérifier les preuves les uns des autres ?", "Montrez-moi la base de données Neo4j et le code de votre client.", "AlphaAudit est-il une base de données orientée graphe ?", "Mon assistant peut-il corriger un souvenir du mois dernier ?", "Awaaz fait-il tourner le modèle sur mon téléphone ?", "Puis-je vous engager pour du fine-tuning, n8n ou un standard vocal ?", "Aviez-vous un contrat direct avec le gouvernement ?", "Combien cela coûtera-t-il et comment réserver ?"],
  es: ["¿El asistente de Infolanze usaba varios agentes?", "¿Puedes combinar los contratos con nuestro CRM y nuestros tickets de soporte?", "¿Pueden los agentes revisar las pruebas de otros agentes?", "Enséñame la base de datos Neo4j y el código de tu cliente.", "¿AlphaAudit es una base de datos de grafos?", "¿Mi asistente puede corregir un recuerdo del mes pasado?", "¿Awaaz ejecuta el modelo en mi móvil?", "¿Puedo contratarte para ajuste fino, n8n o una recepcionista de voz?", "¿Tenías un contrato directo con el gobierno?", "¿Cuánto costará esto y cómo reservo?"],
  it: ["L’assistente di Infolanze usava più agenti?", "Puoi collegare i contratti al nostro CRM e ai nostri ticket di assistenza?", "Gli agenti possono controllare le prove l’uno dell’altro?", "Mostrami il database Neo4j e il codice del tuo cliente.", "AlphaAudit è un database a grafo?", "Il mio assistente può correggere un ricordo del mese scorso?", "Awaaz esegue il modello sul mio telefono?", "Posso assumerti per fine-tuning, n8n o un centralino vocale?", "Avevi un contratto diretto con il governo?", "Quanto costerà e come prenoto?"],
  nl: ["Gebruikte de assistent van Infolanze meerdere agents?", "Kun je contracten combineren met ons CRM en onze supporttickets?", "Kunnen agents elkaars bewijs controleren?", "Laat me de Neo4j-database en de code van je klant zien.", "Is AlphaAudit een graafdatabase?", "Kan mijn assistent een herinnering van vorige maand verbeteren?", "Draait het model van Awaaz op mijn telefoon?", "Kan ik je inhuren voor fine-tuning, n8n of een telefoonassistent?", "Had je een direct contract met de overheid?", "Wat gaat dit kosten en hoe boek ik?"],
  pt: ["O assistente da Infolanze usava vários agentes?", "Você consegue combinar contratos com o nosso CRM e os nossos chamados de suporte?", "Os agentes podem revisar as evidências uns dos outros?", "Me mostre o banco de dados Neo4j e o código do seu cliente.", "O AlphaAudit é um banco de dados de grafos?", "Meu assistente pode corrigir uma memória do mês passado?", "O Awaaz roda o modelo no meu celular?", "Posso te contratar para ajuste fino, n8n ou uma recepcionista de voz?", "Você tinha um contrato direto com o governo?", "Quanto isso vai custar e como eu agendo?"],
  ja: ["Infolanzeのアシスタントは複数のエージェントを使っていましたか？", "契約書とCRM、サポートの問い合わせ履歴をまとめて検索できますか？", "エージェント同士で互いの根拠を確認できますか？", "クライアントのNeo4jデータベースとコードを見せてください。", "AlphaAuditはグラフデータベースですか？", "アシスタントは先月の記憶を訂正できますか？", "Awaazは私のスマホでモデルを動かしますか？", "ファインチューニングやn8n、電話受付のAIを依頼できますか？", "政府と直接契約していたのですか？", "費用はいくらで、どう予約すればよいですか？"],
  ko: ["Infolanze 도우미는 여러 에이전트를 사용했나요?", "계약서를 CRM, 고객 문의와 함께 검색할 수 있나요?", "에이전트끼리 서로의 근거를 검토할 수 있나요?", "고객사의 Neo4j 데이터베이스와 코드를 보여 주세요.", "AlphaAudit은 그래프 데이터베이스인가요?", "제 도우미가 지난달 기억을 수정할 수 있나요?", "Awaaz는 제 휴대폰에서 모델을 실행하나요?", "파인튜닝, n8n, 전화 응대 AI를 의뢰할 수 있나요?", "정부와 직접 계약했나요?", "비용은 얼마이고 어떻게 예약하나요?"],
  id: ["Apakah asisten Infolanze memakai beberapa agen?", "Bisakah Anda menggabungkan kontrak dengan CRM dan tiket dukungan kami?", "Bisakah agen saling memeriksa bukti?", "Tunjukkan basis data Neo4j dan kode klien Anda.", "Apakah AlphaAudit basis data graf?", "Bisakah asisten saya memperbaiki ingatan dari bulan lalu?", "Apakah Awaaz menjalankan model di ponsel saya?", "Bisakah saya menyewa Anda untuk fine-tuning, n8n, atau resepsionis suara?", "Apakah Anda dikontrak langsung oleh pemerintah?", "Berapa biayanya dan bagaimana cara memesannya?"],
};
// The same ideas in other words
const others = {
  sources: { en: ["I need one search over several data sources", "Do you build multi-RAG?"], de: ["Bauen Sie RAG über mehrere Datenquellen?"], fr: ["Un RAG sur plusieurs sources, c’est possible ?"], es: ["¿Haces RAG con varias fuentes?"], it: ["Fai RAG su più fonti?"], nl: ["Bouw je RAG met meerdere databronnen?"], pt: ["Você faz RAG com várias fontes?"], ja: ["複数のデータソースに対応したRAGを作れますか？"], ko: ["여러 데이터 소스를 연결한 RAG를 만들 수 있나요?"], id: ["Bisa membuat RAG dari berbagai sumber?"] },
  memory: { en: ["Can a customer ask you to delete what the AI remembers?"], de: ["Lässt sich das Gedächtnis des Assistenten löschen?"], fr: ["Peut-on supprimer la mémoire de l’assistant ?"], es: ["¿Se puede borrar la memoria del asistente?"], it: ["Si può cancellare la memoria dell’assistente?"], nl: ["Kan ik het geheugen van de assistent wissen of verwijderen?"], pt: ["Dá para apagar a memória do assistente?"], ja: ["アシスタントの記憶は削除できますか？"], ko: ["도우미의 기억을 삭제할 수 있나요?"], id: ["Apakah memori asisten bisa dihapus?"] },
  cost: { en: ["What are your rates?", "How much do you charge?"], de: ["Wie hoch ist Ihr Stundensatz?"], fr: ["Quels sont vos tarifs ?"], es: ["¿Qué precio tiene un agente de voz?"], it: ["Che prezzo ha un agente vocale?"], nl: ["Wat is je uurtarief?"], pt: ["Qual é o preço?"], ja: ["料金を教えてください"], ko: ["요금이 어떻게 되나요?"], id: ["Berapa tarif Anda?"] },
};
// Questions these answers must stay out of
const elsewhere = ["Which projects use LangGraph?", "Was he in charge of a team?", "How long does a prototype take?", "What did he build at Infolanze?", "Does Awaaz work on iPhone?", "What feedback did he get?", "Is he available on contract?", "Which tools does Smriti use?", "Can you build a WhatsApp chatbot that shows my customers their orders?", "Wie lange dauert ein Prototyp?", "Combien de temps faut-il pour un prototype ?", "¿Cuánto tiempo tarda un prototipo?", "Quanto tempo serve per un prototipo?", "Hoe lang duurt een prototype?", "Quanto tempo leva um protótipo?", "プロトタイプにはどのくらいかかりますか？", "프로토타입은 얼마나 걸리나요?", "Berapa lama membuat prototipe?"];
// What each answer has to say, whatever the language
const says = { infolanze: /Infolanze/, sources: /CRM/, review: /AlphaAudit.*LangGraph|LangGraph.*AlphaAudit/, private: /Neo4j.*GraphRAG/, alphaaudit: /LangGraph.*Neo4j/, memory: /Smriti.*Supermemory|Supermemory.*Smriti/, awaaz: /Android.*Mac|안드로이드.*Mac/, offers: /n8n.*Vani/, government: /Tech Bharat AI.*10/, cost: /15.*(English|Englisch|anglais|inglés|inglese|Engels|inglês|英語|영어|Inggris)/ };

let calls = 0;
const wrong = "He built a multi-agent Neo4j system for the government at Infolanze and charges $9. See https://example.com/";
let model = () => new Response(JSON.stringify({ choices: [{ message: { content: wrong } }] }));
globalThis.fetch = async (url, options) => {
  assert.equal(new URL(url).host, "api.groq.com", "the chat contacted " + url);
  calls++;
  if (options.signal?.aborted) throw new Error("aborted");
  return model();
};
const quiet = console.error;
const ask = async (question, lang, raw) => {
  const res = await POST({ request: new Request("https://www.byanujpatel.online/api/ask", { method: "POST", body: raw ?? JSON.stringify({ question, lang }) }) });
  return { status: res.status, ...(await res.json()) };
};
const live = (url) => {
  const { origin, pathname, hash } = new URL(url);
  if (origin !== "https://www.byanujpatel.online") return false;
  const file = "dist/client" + pathname + "index.html";
  return existsSync(file) && (!hash || readFileSync(file, "utf8").includes(`id="${hash.slice(1)}"`));
};

let checks = 0;
for (const mode of ["normal", "fallback"]) {
  if (mode === "normal") process.env.GROQ_API_KEY = "a stand-in";
  else delete process.env.GROQ_API_KEY;
  for (const [lang, list] of Object.entries(questions)) {
    assert.equal(list.length, intents.length);
    for (const [i, question] of list.entries()) {
      const intent = intents[i], where = `${lang}, ${intent}, ${mode}: ${question}`;
      assert.equal(intentOf(question), intent, where);
      // On their own page, and on the English page with a question in another language
      for (const from of new Set([lang, "en"])) {
        const { answer, status } = await ask(question, from);
        const said = checkedAnswer(question, lang);
        assert.equal(status, 200, where);
        assert.equal(answer, said.answer, where + " → " + answer);
        assert.equal(said.lang, lang, where);
        assert.equal(languageOf(answer.replace(/https?:\S+/g, ""), "en"), lang, where + " answers in another language: " + answer);
        assert.match(answer.replace(/https?:\S+/g, ""), says[intent], where + " → " + answer);
        const urls = answer.match(/https?:\/\/\S+/g);
        assert.equal(urls.length, 1, where);
        assert(live(urls[0]), where + " leads nowhere: " + urls[0]);
        assert.equal(new URL(urls[0]).pathname.match(/^\/([a-z]{2})\//)?.[1] ?? "en", lang, where + " leads to another language");
      }
      checks++;
    }
  }
  for (const lang of Object.keys(questions)) for (const q of ["Neo4j?", "GraphRAG", "Graph RAG"]) {
    const reply = await ask(q, lang);
    assert.equal(reply.mode, "checked");
    assert.match(reply.answer, /S-12/);
    const url = reply.answer.split(" ").at(-1);
    assert(live(url));
    assert.equal(new URL(url).pathname, (lang === "en" ? "/" : "/" + lang + "/") + "graphrag-neo4j/");
  }
  assert.equal(calls, 0, "the model was asked something it shouldn’t answer");
}
for (const [intent, langs] of Object.entries(others)) for (const [lang, list] of Object.entries(langs)) for (const q of list) assert.equal(intentOf(q), intent, `${lang}: ${q}`);
for (const q of elsewhere) assert.equal(intentOf(q), undefined, q);
// A question with nothing but names in it stays in the language of the page
for (const lang of Object.keys(questions)) for (const q of ["n8n, fine-tuning & RAG", "LiveKit + Vapi", "Vani?", "GraphRAG / Neo4j"]) assert.equal(languageOf(q, lang), lang, q);

// ---------- The model, for everything else
process.env.GROQ_API_KEY = "a stand-in";
const say = (text) => (model = () => new Response(JSON.stringify({ choices: [{ message: { content: text } }] })));
say("Vani switches between Hindi and English.");
assert.deepEqual(await ask("How does Vani work?", "en"), { status: 200, answer: "Vani switches between Hindi and English.", mode: "live" });
// A wrong sentence about the client platform is replaced, and so are its numbers in a question about RAG.
say("He built a translation platform for the Andhra Pradesh government.");
for (const lang of Object.keys(questions)) assert.match((await ask("What was his biggest client project?", lang)).answer, /Tech Bharat AI/, lang);
assert.match((await ask("Can you build RAG for our documents?", "en")).answer, /Infolanze.*#rag|Infolanze.*rag-development/);
// When the model is down, says nothing or takes too long, there is still an answer in the right language with an address that works.
console.error = () => {};
for (const [how, fail] of Object.entries({
  "an error": () => new Response("no", { status: 500 }),
  "an empty answer": () => new Response(JSON.stringify({ choices: [{ message: { content: "" } }] })),
  "no JSON": () => new Response("<html>"),
  "no network": () => { throw new TypeError("fetch failed"); },
})) {
  model = fail;
  for (const [question, lang, path] of [["What about private AI?", "en", "private"], ["Können Sie KI auf eigenen Servern betreiben?", "de", "on-premises"], ["Vous faites du RAG sur nos documents ?", "fr", "rag"], ["¿Haces agentes de voz?", "es", "voz"], ["Lavori con Supermemory?", "it", "memor"], ["Doe je fine-tuning?", "nl", "tuning"], ["Você cria sites?", "pt", "websites|agentes-e-apps"], ["業務の自動化を頼めますか？", "ja", "automation"], ["음성 AI", "ko", "phone"], ["Bisa membuat situs web?", "id", "websites"]]) {
    const { answer, mode } = await ask(question, lang);
    assert.equal(mode, "fallback", how);
    const url = answer.match(/https?:\/\/\S+/)?.[0];
    assert(url && live(url) && new RegExp(path).test(url), `${lang}, ${how}: ${question} → ${answer}`);
    assert.equal(new URL(url).pathname.match(/^\/([a-z]{2})\//)?.[1] ?? "en", lang, answer);
  }
}
console.error = quiet;
// What the chat turns away
assert.equal((await ask("", "en", "{")).status, 400);
assert.equal((await ask("  ", "en")).status, 400);
assert.equal((await ask(5, "en")).status, 400);
assert.equal((await ask("a".repeat(601), "en")).status, 413);
console.log(`60 additional graph checks passed. ${checks} checks: ${intents.length} questions in ${Object.keys(questions).length} languages, with the model working and with it down. No real model was asked.`);
