// Checked answers for the questions where a wrong word does harm: whose work it was, what a project really does,
// what is only an offer, and what it costs. The chat gives these with or without the language model.
// scripts/check-chat.mjs asks all of them in every language, both ways.
import { langs, pagePath, published, to, words, type Family, type Lang, type Topic } from "../i18n/index.ts";
import type { SectionId } from "../i18n/words.ts";
import { graph } from "../i18n/graph/index.ts";
import { sections } from "./hire.ts";
import { site } from "./site.ts";

// The words people use for each idea, in all ten languages.
const says = {
  agents: /\bagents?\b|\bagenten?\b|\bagentes?\b|\bagenti\b|\bagen\b|multi-?agen|エージェント|에이전트/i,
  check: /review|check|verif|vérif|prüf|kontroll|contrôl|controll|controle|revis|comprob|beoordel|confer(e|em|ir)\b|確認|検証|チェック|レビュー|검토|검증|확인|m?eriksa|meninjau|memverifikasi/i,
  evidence: /evidence|claims?\b|answers?\b|beleg|beweis|nachweis|antwort|preuve|réponse|prueba|evidencia|respuesta|\bprov[ae]\b|rispost|bewijs|antwoord|evidência|resposta|根拠|証拠|回答|답변|근거|증거|bukti|jawaban/i,
  contracts: /contracts\b|verträge|contrats\b|contratos\b|contratti\b|contracten\b|契約書|계약서|\bkontrak/i,
  crm: /\bcrm\b/i,
  tickets: /tickets?\b|chamados|問い合わせ|チケット|문의|티켓|\btiket/i,
  database: /database|\bdb\b|datenbank|bases? de données|bases? de datos|bancos? de dados|データベース|데이터베이스|basis data/i,
  sources: /multi-?source|multi[- ]?rag|(several|multiple|many|different) (data )?sources|(mehrere|verschiedene)[nr]? (daten)?quellen|(plusieurs|différentes) sources|(varias|múltiples|distintas) fuentes|(più|diverse) fonti|(meerdere|verschillende) (data)?bronnen|(várias|múltiplas|diversas) fontes|複数の(データ|情報)|여러 (데이터|출처|자료)|(berbagai|beberapa|banyak) sumber/i,
  theirs: /your (\w+ )?(client|customer)|ihre[rsmn]? kunden|(votre|vos) clients?|tus? clientes?|tuoi? client[ei]|(je|jouw|uw) klant|seus? clientes?|(クライアント|顧客|お客様)の|고객(사|의|님)|klien anda|pelanggan anda/i,
  show: /\bshow|\bsee\b|\bsend\b|\bshare\b|zeig|\bsehen|montre|\bvoir\b|partag|muestr|muéstr|enseñ|enséñ|\bver\b|mostra|vedere|\btoon|\blaat|\bzien\b|mostre|見せ|見たい|見られ|보여|공유|볼 수|tunjuk|perlihat|\blihat/i,
  inside: /neo4j|\bcode\b|quellcode|broncode|código|codice|コード|코드|\bkode\b|screenshot|スクリーンショット|스크린샷|captures? d|capturas?|schermat|tangkapan/i,
  graph: /(?<!lang)graph|graafd|\bgraf[oi]?s?\b|neo4j|グラフ|그래프/i,
  memory: /memor|remember|erinner|gedächtnis|mémoire|souvien|souvenir|recuerd|recordar|ricord|geheugen|herinner|onthou|memória|lembr|記憶|メモリ|覚え|기억|메모리|\bingat|mengingat/i,
  change: /correct|\bfix|change|update|delete|forget|remove|korrig|änder|lösch|berichtig|corrig|correg|modif|supprim|oubli|borr|elimin|olvid|cancell|verbeter|aanpass|wijzig|verwijder|vergeet|apag|excluir|訂正|修正|直せ|直す|変更|削除|忘れ|고치|고칠|수정|정정|변경|삭제|perbaiki|koreksi|ubah|hapus/i,
  phone: /(?<!i)phone|handy|telefon|téléphone|\bmobile\b|móvil|celular|cellulare|telefoon|mobiel|スマホ|スマートフォン|電話|携帯|端末|휴대폰|스마트폰|핸드폰|폰에서|ponsel|\bhp\b/i,
  model: /model|modèl|モデル|모델/i,
  tuning: /fine-?tun|finetun|\btuning|\btune\b|feinabstimm|ajuste fino|\bafinar|affinage|affiner|verfijn|チューニング|追加学習|튜닝|미세 조정|penyetelan/i,
  n8n: /\bn8n\b/i,
  reception: /receptioni|réceptionni|recepcioni|telefonassist|telefonagent|telefonist|centralin|telefoonassist|receptie|atendente|atendimento|(voice|phone) (agent|assistant|bot)|agent vocal|agente (de voz|vocal)|電話対応|電話応対|受付|음성 (에이전트|안내)|전화 (응대|상담|안내)|접수원|resepsionis|agen (suara|telepon)/i,
  government: /government|regierung|behörde|gouvernement|gobierno|governo|governativ|overheid|政府|行政|官公庁|정부|관공서|pemerintah/i,
  cost: /\bcosts?\b|\bpric(e|es|ing)\b|(?<!in )\bcharges?\b|\bfees?\b|\bbudget|(hourly|daily|day|your|his) rates?\b|kosten|kostet|\bpreis|stundensatz|tagessatz|honorar|coût|\bprix\b|cuesta|cuánto (cobra|vale|sale)|\bprecios?\b|presupuesto|\bcost([aoi]\b|ar|er)|prezz|preventivo|prijs|uurtarief|\bcust(a|am|ar|ará|aria|o|os)(?![a-zà-ü])|preço|orçamento|\bquanto (você |ele )?cobra|\btarif|費用|料金|価格|いくら|見積|비용|가격|요금|예산|견적|biaya|harga/i,
};
type Idea = keyof typeof says;

export const intents = ["infolanze", "sources", "review", "private", "alphaaudit", "memory", "awaaz", "offers", "government", "cost"] as const;
export type Intent = (typeof intents)[number];

const test = (question: string) => {
  const q = question.normalize("NFC");
  return {
    q,
    all: (...ideas: Idea[]) => ideas.every((idea) => says[idea].test(q)),
    count: (...ideas: Idea[]) => ideas.filter((idea) => says[idea].test(q)).length,
  };
};

export function intentOf(question: string): Intent | undefined {
  const { q, all, count } = test(question);
  if (all("show", "theirs") && count("inside", "database")) return "private";
  if (/infolanze/i.test(q) && all("agents")) return "infolanze";
  if (/alpha\s?audit/i.test(q) && (/neo4j/i.test(q) || all("graph", "database"))) return "alphaaudit";
  if (/awaaz/i.test(q) && all("phone", "model")) return "awaaz";
  if (all("memory", "change")) return "memory";
  if (all("sources") || count("contracts", "crm", "tickets", "database") > 1) return "sources";
  if (all("agents", "check", "evidence")) return "review";
  if (count("tuning", "n8n", "reception") > 1) return "offers";
  if (all("government")) return "government";
  if (all("cost")) return "cost";
}

// Where each answer leads. `example` names the page that has a public example, once that page is live.
const target: Record<Intent, { topic: Topic; id?: string; example?: Family }> = {
  infolanze: { topic: "hire", id: "work" },
  sources: { topic: "multi-source", example: "rag" },
  review: { topic: "multi-agent" },
  private: { topic: "graph", example: "graph" },
  alphaaudit: { topic: "neo4j" },
  memory: { topic: "memory", example: "memory" },
  awaaz: { topic: "phone-only" },
  offers: { topic: "hire" },
  government: { topic: "hire", id: "work" },
  cost: { topic: "hire" },
};

// `graph` follows `private` when the question names Neo4j, `example` when there is a public one to look at,
// and `quote` holds his own words from the page.
type Answers = Record<Intent | "graph" | "example" | "quote", string>;
const answers: Record<Lang, Answers> = {
  en: {
    infolanze: "At Infolanze, he built an assistant that answers from private documents and cites its sources. He makes no claim that several agents were involved.",
    sources: "Yes, he takes that on. One question can go to contracts, a CRM and support tickets, with an access check on each source first. If two of them disagree, you see both, with their dates. None of his public projects connects to a CRM yet.",
    review: "Yes, he can build that. One agent gathers the evidence, another checks each claim, and a person decides when they disagree. It costs more and takes longer than a single search. AlphaAudit shows a LangGraph workflow with retries, without a reviewer agent.",
    private: "Client work stays private, so there’s no database, code or screenshot to share.",
    graph: "Neo4j and GraphRAG are services he offers.",
    alphaaudit: "No. AlphaAudit is a workflow built with LangGraph. It runs its checks in parallel and tries failed ones again. It has no graph database. Neo4j applications are a separate service he offers.",
    memory: "Yes. He builds assistants where each fact keeps its date and can be corrected or deleted. Smriti, his health diary that’s now retired, stored dated notes with Supermemory. A memory for your customers would be a new build with its own access rules.",
    awaaz: "No. In Awaaz, the Android phone is the client, and a Mac on the same Wi-Fi runs the speech and privacy models. Running a model only on the phone is a separate job. He’d first test memory use, speed and offline use on your device.",
    offers: "Yes, he takes on that work, freelance or on contract. None of his public projects shows fine-tuning or n8n yet, and his voice agent Vani is a tutor that takes no bookings. So each job starts with a prototype on your own examples.",
    government: "That work went through Tech Bharat AI. He worked there on a document translation platform that 10+ Andhra Pradesh government departments used. The code and how it works stay private.",
    cost: "It depends on the work, so there’s no price list. What counts is how many sources and tools are involved, the state of the data, who may see what, and where it runs. The 15-minute call is free and in English. You can book it on the hiring page:",
    example: "There’s a public example with invented data.",
    quote: "In his words: “{text}”",
  },
  de: {
    infolanze: "Bei Infolanze hat er einen Assistenten gebaut, der aus internen Dokumenten antwortet und seine Quellen nennt. Dass mehrere Agenten beteiligt waren, behauptet er nicht.",
    sources: "Ja, solche Projekte übernimmt er. Eine Frage kann an Verträge, CRM und Support-Tickets gehen, und bei jeder Quelle werden zuerst die Zugriffsrechte geprüft. Widersprechen sich zwei Quellen, sehen Sie beide mit Datum. Keines seiner öffentlichen Projekte ist bisher an ein CRM angebunden.",
    review: "Ja, das kann er bauen. Ein Agent sammelt die Belege, ein anderer prüft jede Aussage, und bei Uneinigkeit entscheidet ein Mensch. Das kostet mehr und dauert länger als eine einzelne Suche. AlphaAudit zeigt einen LangGraph-Ablauf mit Wiederholungen, aber ohne Prüfagenten.",
    private: "Kundenprojekte bleiben vertraulich. Datenbank, Code und Screenshots kann er deshalb nicht zeigen.",
    graph: "Neo4j und GraphRAG bietet er als Leistung an.",
    alphaaudit: "Nein. AlphaAudit ist ein Ablauf auf Basis von LangGraph. Er führt Prüfungen parallel aus und wiederholt fehlgeschlagene Abrufe. Eine Graphdatenbank ist nicht dabei. Neo4j-Anwendungen sind eine eigene Leistung, die Anuj anbietet.",
    memory: "Ja. Er baut Assistenten, bei denen jede Angabe ihr Datum behält und sich korrigieren oder löschen lässt. Smriti, sein inzwischen eingestelltes Gesundheitstagebuch, speicherte datierte Notizen mit Supermemory. Ein Gedächtnis für Ihre Kunden wäre ein neues Projekt mit eigenen Zugriffsregeln.",
    awaaz: "Nein. Bei Awaaz ist das Android-Handy der Client, und ein Mac im selben WLAN führt die Sprach- und Datenschutzmodelle aus. Ein Modell nur auf dem Handy laufen zu lassen, ist eine eigene Aufgabe. Dafür testet er zuerst Speicherbedarf, Tempo und Offline-Betrieb auf Ihrem Gerät.",
    offers: "Ja, solche Aufträge übernimmt er, freiberuflich oder auf Vertragsbasis. Öffentliche Projekte mit Fine-Tuning oder n8n gibt es noch nicht, und sein Sprachagent Vani ist ein Trainer, der keine Termine bucht. Deshalb beginnt jedes Projekt mit einem Prototyp an Ihren eigenen Beispielen.",
    government: "Diese Arbeit lief über Tech Bharat AI. Dort arbeitete er an einer Übersetzungsplattform für Dokumente, die über 10 Behörden in Andhra Pradesh nutzten. Code und Funktionsweise bleiben privat.",
    cost: "Das hängt vom Projekt ab, deshalb gibt es keine Preisliste. Entscheidend sind die Zahl der Quellen und Programme, der Zustand der Daten, die Zugriffsrechte und der Ort, an dem das System läuft. Das 15-Minuten-Gespräch ist kostenlos und auf Englisch. Buchen können Sie es auf der Freelancer-Seite:",
    example: "Ein öffentliches Beispiel mit erfundenen Daten gibt es auch.",
    quote: "In seinen Worten: „{text}“",
  },
  fr: {
    infolanze: "Chez Infolanze, il a créé un assistant qui répond à partir de documents privés et cite ses sources. Il n’affirme pas que plusieurs agents y participaient.",
    sources: "Oui, il prend ce type de projet. Une question peut porter sur les contrats, le CRM et les tickets, avec un contrôle des droits d’accès sur chaque source avant la recherche. Si deux sources se contredisent, vous voyez les deux, avec leur date. Aucun de ses projets publics n’est encore relié à un CRM.",
    review: "Oui, il peut le créer. Un agent réunit les preuves, un autre vérifie chaque affirmation, et une personne tranche en cas de désaccord. Cela coûte plus cher et prend plus de temps qu’une seule recherche. AlphaAudit montre un workflow LangGraph avec de nouvelles tentatives, mais sans agent relecteur.",
    private: "Les projets de clients restent confidentiels. Il ne peut donc montrer ni base de données, ni code, ni capture d’écran.",
    graph: "Neo4j et GraphRAG font partie des services qu’il propose.",
    alphaaudit: "Non. AlphaAudit est un workflow construit avec LangGraph. Il lance ses vérifications en parallèle et réessaie celles qui échouent. Il ne contient pas de base de données orientée graphe. Les applications Neo4j sont un autre service proposé par Anuj.",
    memory: "Oui. Il crée des assistants où chaque information garde sa date et peut être corrigée ou supprimée. Smriti, son carnet de santé aujourd’hui arrêté, enregistrait des notes datées avec Supermemory. Une mémoire pour vos clients serait un nouveau projet, avec ses propres règles d’accès.",
    awaaz: "Non. Dans Awaaz, le téléphone Android sert de client, et un Mac sur le même Wi-Fi fait tourner les modèles de voix et de confidentialité. Faire tourner un modèle uniquement sur le téléphone est un autre projet. Il testerait d’abord la mémoire, la vitesse et l’usage hors ligne sur votre appareil.",
    offers: "Oui, il prend ce type de mission, en freelance ou sous contrat. Aucun de ses projets publics ne montre encore de fine-tuning ni de n8n, et son agent vocal Vani est un tuteur qui ne prend pas de rendez-vous. Chaque projet commence donc par un prototype sur vos propres exemples.",
    government: "Ce travail passait par Tech Bharat AI. Il y a travaillé sur une plateforme de traduction de documents utilisée par plus de 10 administrations de l’Andhra Pradesh. Le code et le fonctionnement restent privés.",
    cost: "Cela dépend du projet, il n’y a donc pas de grille tarifaire. Ce qui compte : le nombre de sources et d’outils, l’état des données, les droits d’accès et l’endroit où tout tourne. L’appel de 15 minutes est gratuit et se fait en anglais. Vous pouvez le réserver sur la page freelance :",
    example: "Un exemple public avec des données inventées est aussi en ligne.",
    quote: "Avec ses mots : « {text} »",
  },
  es: {
    infolanze: "En Infolanze creó un asistente que responde a partir de documentos privados y cita sus fuentes. No afirma que interviniera más de un agente.",
    sources: "Sí, acepta ese tipo de proyectos. Una pregunta puede ir a los contratos, al CRM y a los tickets, y antes se comprueban los permisos de cada fuente. Si dos fuentes se contradicen, ves las dos con su fecha. Ninguno de sus proyectos públicos está conectado todavía a un CRM.",
    review: "Sí, puede crearlo. Un agente reúne las pruebas, otro comprueba cada afirmación y una persona decide si no coinciden. Cuesta más y tarda más que una sola búsqueda. AlphaAudit muestra un flujo de LangGraph con reintentos, pero sin agente revisor.",
    private: "El trabajo de los clientes es confidencial, así que no puede enseñar bases de datos, código ni capturas.",
    graph: "Neo4j y GraphRAG son servicios que ofrece.",
    alphaaudit: "No. AlphaAudit es un flujo de trabajo hecho con LangGraph. Hace sus comprobaciones en paralelo y repite las que fallan. No tiene ninguna base de datos de grafos. Las aplicaciones con Neo4j son otro servicio que ofrece Anuj.",
    memory: "Sí. Crea asistentes en los que cada dato conserva su fecha y se puede corregir o borrar. Smriti, su diario de salud ya retirado, guardaba notas con fecha en Supermemory. Una memoria para tus clientes sería un proyecto nuevo, con sus propias reglas de acceso.",
    awaaz: "No. En Awaaz el móvil Android es el cliente, y un Mac en la misma wifi ejecuta los modelos de voz y privacidad. Ejecutar un modelo solo en el móvil es otro proyecto. Primero mediría la memoria, la velocidad y el uso sin conexión en tu dispositivo.",
    offers: "Sí, acepta ese tipo de trabajo, como freelance o por contrato. Ninguno de sus proyectos públicos muestra todavía ajuste fino ni n8n, y su agente de voz Vani es un tutor que no hace reservas. Por eso cada proyecto empieza con un prototipo con tus propios ejemplos.",
    government: "Ese trabajo pasó por Tech Bharat AI. Allí trabajó en una plataforma de traducción de documentos que usaron más de 10 departamentos del gobierno de Andhra Pradesh. El código y su funcionamiento son privados.",
    cost: "Depende del proyecto, así que no hay lista de precios. Influyen el número de fuentes y herramientas, el estado de los datos, los permisos y dónde funciona el sistema. La llamada de 15 minutos es gratis y en inglés. Puedes reservarla en la página de contratación:",
    example: "También hay un ejemplo público con datos inventados.",
    quote: "En sus palabras: «{text}»",
  },
  it: {
    infolanze: "In Infolanze ha creato un assistente che risponde partendo da documenti privati e cita le fonti. Non sostiene che ci fossero più agenti.",
    sources: "Sì, accetta progetti di questo tipo. Una domanda può andare a contratti, CRM e ticket, e prima si controllano i permessi di ogni fonte. Se due fonti si contraddicono, le vedi entrambe con la data. Nessuno dei suoi progetti pubblici è ancora collegato a un CRM.",
    review: "Sì, può crearlo. Un agente raccoglie le prove, un altro controlla ogni affermazione e, se non concordano, decide una persona. Costa di più e richiede più tempo di una sola ricerca. AlphaAudit mostra un flusso LangGraph con nuovi tentativi, ma senza un agente revisore.",
    private: "Il lavoro per i clienti resta riservato, quindi non può mostrare database, codice o schermate.",
    graph: "Neo4j e GraphRAG sono servizi che offre.",
    alphaaudit: "No. AlphaAudit è un flusso di lavoro costruito con LangGraph. Esegue i controlli in parallelo e ripete quelli falliti. Non contiene un database a grafo. Le applicazioni Neo4j sono un altro servizio che Anuj offre.",
    memory: "Sì. Crea assistenti in cui ogni informazione conserva la data e si può correggere o cancellare. Smriti, il suo diario della salute ora ritirato, salvava note datate con Supermemory. Una memoria per i tuoi clienti sarebbe un progetto nuovo, con regole di accesso proprie.",
    awaaz: "No. In Awaaz il telefono Android è il client, e un Mac sulla stessa rete Wi-Fi esegue i modelli per voce e privacy. Far girare un modello solo sul telefono è un altro progetto. Prima misurerebbe memoria, velocità e uso offline sul tuo dispositivo.",
    offers: "Sì, accetta lavori di questo tipo, come freelance o a contratto. Nessuno dei suoi progetti pubblici mostra ancora fine-tuning o n8n, e il suo agente vocale Vani è un tutor che non prende prenotazioni. Per questo ogni progetto parte da un prototipo sui tuoi esempi.",
    government: "Quel lavoro è passato da Tech Bharat AI. Lì ha lavorato a una piattaforma di traduzione di documenti usata da oltre 10 dipartimenti del governo dell’Andhra Pradesh. Il codice e il funzionamento restano privati.",
    cost: "Dipende dal progetto, quindi non c’è un listino. Contano il numero di fonti e strumenti, lo stato dei dati, i permessi e dove gira il sistema. La call di 15 minuti è gratuita e in inglese. Puoi prenotarla nella pagina freelance:",
    example: "C’è anche un esempio pubblico con dati inventati.",
    quote: "Con le sue parole: «{text}»",
  },
  nl: {
    infolanze: "Bij Infolanze bouwde hij een assistent die antwoordt op basis van interne documenten en zijn bronnen vermeldt. Hij beweert niet dat er meerdere agents bij betrokken waren.",
    sources: "Ja, zulke projecten neemt hij aan. Eén vraag kan naar contracten, het CRM en supporttickets gaan, en bij elke bron worden eerst de toegangsrechten gecontroleerd. Spreken twee bronnen elkaar tegen, dan zie je ze allebei, met de datum. Geen van zijn openbare projecten is al aan een CRM gekoppeld.",
    review: "Ja, dat kan hij bouwen. Eén agent verzamelt het bewijs, een andere controleert elke bewering, en een mens beslist als ze het oneens zijn. Dat kost meer en duurt langer dan één zoekopdracht. AlphaAudit toont een LangGraph-workflow met nieuwe pogingen, maar zonder controlerende agent.",
    private: "Klantwerk blijft vertrouwelijk, dus hij kan geen database, code of screenshots laten zien.",
    graph: "Neo4j en GraphRAG biedt hij aan als dienst.",
    alphaaudit: "Nee. AlphaAudit is een workflow die met LangGraph is gebouwd. De controles draaien tegelijk, en mislukte controles worden opnieuw geprobeerd. Er zit geen graafdatabase in. Neo4j-applicaties zijn een aparte dienst van Anuj.",
    memory: "Ja. Hij bouwt assistenten waarin elk gegeven zijn datum houdt en gecorrigeerd of verwijderd kan worden. Smriti, zijn gezondheidsdagboek dat inmiddels is gestopt, bewaarde notities met datum in Supermemory. Een geheugen voor je klanten is een nieuw project, met eigen toegangsregels.",
    awaaz: "Nee. Bij Awaaz is de Android-telefoon de client, en een Mac op hetzelfde wifinetwerk draait de spraak- en privacymodellen. Een model alleen op de telefoon draaien is een apart project. Hij zou eerst geheugengebruik, snelheid en offline gebruik op jouw toestel testen.",
    offers: "Ja, zulk werk neemt hij aan, als freelancer of op contract. Geen van zijn openbare projecten laat al fine-tuning of n8n zien, en zijn spraakagent Vani is een coach die geen afspraken boekt. Daarom begint elk project met een prototype op je eigen voorbeelden.",
    government: "Dat werk liep via Tech Bharat AI. Daar werkte hij aan een vertaalplatform voor documenten dat meer dan 10 overheidsdiensten van Andhra Pradesh gebruikten. De code en de werking blijven privé.",
    cost: "Dat hangt van het project af, dus er is geen prijslijst. Het gaat om het aantal bronnen en tools, de staat van de gegevens, de toegangsrechten en de plek waar het draait. Het gesprek van 15 minuten is gratis en in het Engels. Je kunt het boeken op de freelancepagina:",
    example: "Er staat ook een openbaar voorbeeld met verzonnen gegevens online.",
    quote: "In zijn woorden: “{text}”",
  },
  pt: {
    infolanze: "Na Infolanze, ele criou um assistente que responde com base em documentos privados e cita as fontes. Ele não afirma que havia vários agentes.",
    sources: "Sim, ele aceita esse tipo de projeto. Uma pergunta pode ir para os contratos, o CRM e os chamados, e antes são verificadas as permissões de cada fonte. Se duas fontes se contradizem, você vê as duas com a data. Nenhum dos projetos públicos dele está ligado a um CRM ainda.",
    review: "Sim, ele pode criar isso. Um agente reúne as evidências, outro confere cada afirmação e uma pessoa decide quando eles discordam. Custa mais e demora mais do que uma única busca. O AlphaAudit mostra um fluxo em LangGraph com novas tentativas, mas sem agente revisor.",
    private: "O trabalho dos clientes é confidencial, então ele não pode mostrar banco de dados, código nem capturas de tela.",
    graph: "Neo4j e GraphRAG são serviços que ele oferece.",
    alphaaudit: "Não. O AlphaAudit é um fluxo de trabalho feito com LangGraph. As verificações rodam em paralelo, e as que falham são repetidas. Ele não tem banco de dados de grafos. Aplicações em Neo4j são outro serviço que Anuj oferece.",
    memory: "Sim. Ele cria assistentes em que cada informação mantém a data e pode ser corrigida ou apagada. O Smriti, diário de saúde dele que já foi desativado, guardava notas com data no Supermemory. Uma memória para os seus clientes seria um projeto novo, com regras próprias de acesso.",
    awaaz: "Não. No Awaaz, o celular Android é o cliente, e um Mac na mesma rede Wi-Fi executa os modelos de voz e de privacidade. Rodar um modelo só no celular é outro projeto. Antes, ele testaria a memória, a velocidade e o uso sem internet no seu aparelho.",
    offers: "Sim, ele aceita esse tipo de trabalho, como freelancer ou por contrato. Nenhum dos projetos públicos dele mostra ajuste fino ou n8n ainda, e o agente de voz Vani é um tutor que não faz agendamentos. Por isso, cada projeto começa com um protótipo com os seus próprios exemplos.",
    government: "Esse trabalho passou pela Tech Bharat AI. Lá, ele trabalhou em uma plataforma de tradução de documentos usada por mais de 10 departamentos do governo de Andhra Pradesh. O código e o funcionamento são privados.",
    cost: "Depende do projeto, por isso não há tabela de preços. Contam o número de fontes e ferramentas, o estado dos dados, as permissões e onde o sistema roda. A conversa de 15 minutos é grátis e em inglês. Você pode agendar na página de contratação:",
    example: "Também há um exemplo público com dados inventados.",
    quote: "Nas palavras dele: “{text}”",
  },
  ja: {
    infolanze: "Infolanzeでは、社内文書をもとに出典つきで答えるアシスタントを開発しました。複数のエージェントを使ったとは述べていません。",
    sources: "はい、対応しています。1つの質問を契約書、CRM、問い合わせ履歴に送り、検索の前に情報源ごとの閲覧権限を確認します。内容が食い違うときは、日付と一緒に両方を示します。CRMと連携した公開事例はまだありません。",
    review: "はい、作れます。1つのエージェントが根拠を集め、別のエージェントが主張を1つずつ確認し、意見が割れたら人が判断します。1回の検索より費用も時間もかかります。AlphaAuditは再試行つきのLangGraphワークフローの例で、確認役のエージェントはいません。",
    private: "お客様の案件は非公開のため、データベースもコードも画面もお見せできません。",
    graph: "Neo4jとGraphRAGの開発は、ご依頼を受けて行います。",
    alphaaudit: "いいえ。AlphaAuditはLangGraphで作ったワークフローです。確認作業を並行して進め、失敗したものは再試行します。グラフデータベースは使っていません。Neo4jアプリの開発は別のサービスです。",
    memory: "はい。記録ごとに日付が残り、訂正も削除もできるアシスタントを作ります。すでに提供を終えた健康記録アプリのSmritiは、日付つきのメモをSupermemoryに保存していました。お客様の顧客向けの記憶機能は新しい開発になり、閲覧権限のルールも別に決めます。",
    awaaz: "いいえ。AwaazではAndroid端末がクライアントで、同じWi-FiにあるMacが音声とプライバシーのモデルを動かします。スマホだけでモデルを動かすのは別の開発です。その場合は、まずお使いの端末でメモリ、速度、オフラインでの動作を測ります。",
    offers: "はい、フリーランスまたは業務委託でお受けします。ファインチューニングとn8nの公開事例はまだなく、音声エージェントのVaniは予約を受け付けない語学の練習相手です。そのため、どの案件も実際の例を使ったプロトタイプから始めます。",
    government: "この仕事はTech Bharat AIを通じたものです。同社で文書翻訳プラットフォームの開発に携わり、アーンドラ・プラデーシュ州政府の10以上の部局が利用しました。コードと仕組みは非公開です。",
    cost: "内容によって変わるため、料金表はありません。情報源とツールの数、データの状態、閲覧権限、動かす場所で決まります。15分の相談は無料で、英語で行います。予約は次のページからどうぞ：",
    example: "架空のデータを使った公開例もあります。",
    quote: "本人の説明：「{text}」",
  },
  ko: {
    infolanze: "Infolanze에서 사내 문서를 바탕으로 출처와 함께 답하는 도우미를 만들었습니다. 여러 에이전트를 썼다고 주장하지는 않습니다.",
    sources: "네, 그런 작업을 맡습니다. 질문 하나를 계약서, CRM, 고객 문의에서 함께 찾고, 검색 전에 출처마다 접근 권한을 확인합니다. 두 출처의 내용이 다르면 날짜와 함께 둘 다 보여 줍니다. CRM을 연동한 공개 프로젝트는 아직 없습니다.",
    review: "네, 만들 수 있습니다. 한 에이전트가 근거를 모으고 다른 에이전트가 주장을 하나씩 확인하며, 의견이 갈리면 사람이 결정합니다. 검색 한 번보다 비용과 시간이 더 듭니다. AlphaAudit은 재시도가 있는 LangGraph 워크플로 사례이며, 검토 에이전트는 없습니다.",
    private: "고객사 작업은 비공개라서 데이터베이스, 코드, 화면을 보여 드릴 수 없습니다.",
    graph: "Neo4j와 GraphRAG 개발은 의뢰를 받아 진행합니다.",
    alphaaudit: "아니요. AlphaAudit은 LangGraph로 만든 워크플로입니다. 여러 확인 작업을 동시에 진행하고 실패하면 다시 시도합니다. 그래프 데이터베이스는 쓰지 않습니다. Neo4j 애플리케이션 개발은 별도의 서비스입니다.",
    memory: "네. 기록마다 날짜가 남고, 고치거나 지울 수 있는 도우미를 만듭니다. 지금은 종료한 건강 기록 앱 Smriti는 날짜가 있는 메모를 Supermemory에 저장했습니다. 고객용 기억 기능은 새로 개발해야 하고, 접근 규칙도 따로 정합니다.",
    awaaz: "아니요. Awaaz에서는 안드로이드폰이 클라이언트이고, 같은 와이파이에 있는 Mac이 음성 모델과 개인정보 보호 모델을 실행합니다. 휴대폰에서만 모델을 돌리는 것은 별도의 작업입니다. 그럴 때는 먼저 사용할 기기에서 메모리, 속도, 오프라인 동작을 측정합니다.",
    offers: "네, 프리랜서나 계약으로 맡습니다. 파인튜닝과 n8n을 보여 주는 공개 프로젝트는 아직 없고, 음성 에이전트 Vani는 예약을 받지 않는 회화 튜터입니다. 그래서 모든 일은 실제 사례로 만드는 프로토타입부터 시작합니다.",
    government: "이 일은 Tech Bharat AI를 통해 진행했습니다. 그곳에서 문서 번역 플랫폼 작업에 참여했고, 안드라프라데시 주정부의 10개 이상 부서가 사용했습니다. 코드와 작동 방식은 비공개입니다.",
    cost: "작업 내용에 따라 달라서 가격표가 없습니다. 출처와 도구의 수, 데이터 상태, 접근 권한, 실행하는 곳에 따라 정해집니다. 15분 상담은 무료이며 영어로 진행합니다. 예약은 다음 페이지에서 할 수 있습니다:",
    example: "가상 데이터로 만든 공개 예시도 있습니다.",
    quote: "본인 설명: “{text}”",
  },
  id: {
    infolanze: "Di Infolanze, ia membuat asisten yang menjawab dari dokumen internal dan menyebutkan sumbernya. Ia tidak mengklaim bahwa ada beberapa agen di dalamnya.",
    sources: "Bisa, ia menerima proyek seperti itu. Satu pertanyaan bisa dicari di kontrak, CRM, dan tiket, dan hak akses tiap sumber diperiksa lebih dulu. Jika dua sumber bertentangan, Anda melihat keduanya beserta tanggalnya. Belum ada proyek publiknya yang terhubung ke CRM.",
    review: "Bisa, ia dapat membuatnya. Satu agen mengumpulkan bukti, agen lain memeriksa setiap klaim, dan manusia memutuskan jika hasilnya berbeda. Biayanya lebih besar dan waktunya lebih lama daripada satu pencarian. AlphaAudit menunjukkan alur kerja LangGraph dengan percobaan ulang, tanpa agen pemeriksa.",
    private: "Pekerjaan klien bersifat rahasia, jadi tidak ada basis data, kode, atau tangkapan layar yang bisa ditunjukkan.",
    graph: "Neo4j dan GraphRAG adalah layanan yang ia tawarkan.",
    alphaaudit: "Bukan. AlphaAudit adalah alur kerja yang dibuat dengan LangGraph. Pemeriksaannya berjalan bersamaan, dan yang gagal dicoba lagi. Tidak ada basis data graf di dalamnya. Aplikasi Neo4j adalah layanan lain yang ditawarkan Anuj.",
    memory: "Bisa. Ia membuat asisten yang menyimpan tanggal setiap catatan, dan catatan itu bisa diperbaiki atau dihapus. Smriti, aplikasi catatan kesehatannya yang kini sudah ditutup, menyimpan catatan bertanggal dengan Supermemory. Memori untuk pelanggan Anda berarti proyek baru dengan aturan akses sendiri.",
    awaaz: "Tidak. Di Awaaz, ponsel Android berperan sebagai klien, dan Mac di jaringan Wi-Fi yang sama menjalankan model suara dan privasi. Menjalankan model hanya di ponsel adalah proyek terpisah. Untuk itu, ia lebih dulu menguji memori, kecepatan, dan penggunaan tanpa internet di perangkat Anda.",
    offers: "Bisa, ia menerima pekerjaan seperti itu, freelance atau kontrak. Belum ada proyek publiknya yang menunjukkan fine-tuning atau n8n, dan voice agent-nya, Vani, adalah tutor yang tidak menerima reservasi. Jadi setiap proyek dimulai dengan prototipe memakai contoh Anda sendiri.",
    government: "Pekerjaan itu lewat Tech Bharat AI. Di sana ia ikut mengerjakan platform penerjemah dokumen yang dipakai lebih dari 10 departemen pemerintah Andhra Pradesh. Kode dan cara kerjanya tetap tertutup.",
    cost: "Tergantung proyeknya, jadi tidak ada daftar harga. Yang menentukan adalah jumlah sumber dan alat, kondisi data, hak akses, dan tempat sistem berjalan. Konsultasi 15 menit gratis dan memakai bahasa Inggris. Anda bisa menjadwalkannya di halaman ini:",
    example: "Ada juga contoh publik dengan data rekaan.",
    quote: "Kata Anuj: “{text}”",
  },
};

// Small words that give a language away: someone may ask in German on the English page. Japanese and Korean show in their letters.
// A single letter counts only with its apostrophe, as in l’agent, so "n8n" stays out of it.
const small = (words: string) => new RegExp(`(?<![\\p{L}\\p{N}])(${words.split(" ").join("|").replace(/'/g, "(?=[’'])")})(?![\\p{L}\\p{N}])`, "giu");
const giveaway: Record<Lang, RegExp> = {
  en: small("the is are was were do does did can could would will should what which who how when where why your you with and or my for this that of to in an a from on by at me i we our us he his him it its have has had not one last another directly much many show tell"),
  de: small("der die das dem den des ist sind war hat haben hatte hatten kann können könnte wird werden was wie wer wo warum welche mit und oder aber nicht sie ihr ihre ihrem ihren ihrer ihres er es ich wir uns ein eine einen einem einer für mein meine meinem unser unsere unserem unseren von vom zu zum zur im in auf bei über mir direkt direkten gegenseitig läuft kostet zeigen letzten"),
  fr: small("le la les l' d' n' j' s' c' qu' un une des du de est sont était avez avait aviez peut peuvent pouvez puis que qui quoi quel quelle quels comment combien où avec et ou mais pas ne vous votre vos nous notre nos je il elle ils cela ce cette ça mon ma mes pour sur dans plusieurs dernier entre autres en au aux y"),
  es: small("el la los las un una unos es son era puede pueden puedes puedo qué que cómo quién cuánto cuál con y o pero no tu tus su sus mi mis nuestro nuestros nuestra del de al en por para esto este varios varias otros pasado directo se te lo tenías enséñame muéstrame haces"),
  it: small("il lo la gli le i l' un uno una è sono era può possono puoi posso che chi cosa come quanto quale con e o ma non tuo tua tuoi mio mia nostro nostri nostra ai al agli del della dello dei dell di da in nel sul su per più altro scorso questo mostrami avevi si ha"),
  nl: small("de het een is zijn was kan kun kunnen wat hoe wie waar waarom welke met en of maar niet je jouw jij u uw ik we wij ons onze mijn van voor op in naar bij aan om te dit dat deze elkaar elkaars meerdere vorige laat zien heb had gaat draait"),
  pt: small("o a os as um uma uns é são era pode podem posso você vocês que quem como quanto qual com e ou mas não seu sua seus meu minha nosso nossos nossa do da dos das no na nos ao em de por para isso este vários várias outros passado direto eu te me usava tinha vai"),
  ja: /[\u3040-\u30ff]/g,
  ko: /[\uac00-\ud7af]/g,
  id: small("apakah bisa bisakah yang dan atau tetapi dengan saya anda kami kita di ke dari untuk pada berapa bagaimana siapa apa ini itu tidak adalah memakai menjalankan langsung satu sama saling beberapa bulan lalu cara tunjukkan klien oleh ia"),
};
export function languageOf(question: string, page: Lang): Lang {
  const score = (lang: Lang) => question.match(giveaway[lang])?.length ?? 0;
  const best = [...langs].sort((a, b) => score(b) - score(a))[0];
  return score(best) > score(page) ? best : page;
}

const join = (lang: Lang, ...parts: string[]) => parts.filter(Boolean).join(lang === "ja" ? "" : " ");
const full = (lang: Lang, text: string) => (/[.。!?]$/.test(text) ? text : text + (lang === "ja" ? "。" : "."));

// The checked answer in the language of the question, with one address that works. Undefined when it is about something else.
export function checkedAnswer(question: string, page: Lang) {
  const intent = intentOf(question);
  const lang = languageOf(question, page);
  const say = answers[lang];
  if (!intent) {
    if (!published.graph || !/neo4j|graph[ -]?rag/i.test(question)) return;
    const url = site.url + to(lang, "graph");
    const text = join(lang, say.graph, say.example, graph[lang].parts.neo4j.ask);
    return { intent: "graph" as const, lang, url, answer: text + " " + url };
  }
  // Asked for a client's code without a word about graphs, the list of his work is the better address.
  const graphs = intent !== "private" || says.graph.test(question);
  const { topic, id, example } = graphs ? target[intent] : target.infolanze;
  const url = site.url + (id ? pagePath(lang, "hire") + "#" + id : to(lang, topic));
  const text = join(lang, say[intent], intent === "private" && graphs ? say.graph : "", example && published[example] ? say.example : "");
  return { intent, lang, url, answer: `${text} ${url}` };
}

// For the times the model can't answer: the words the site itself uses for a service. The first match wins.
const services: [Topic, RegExp][] = [
  ["fine-tuning", says.tuning],
  ["graph", /graphrag|neo4j|knowledge graph|wissensgraph|graphe|grafo|graaf|グラフ|그래프/i],
  ["memory", says.memory],
  ["private-ai", /on[- ]?prem|on[- ]?device|offline|private ai|local llm|\blokal|eigenen? server|sur site|servidores propios|server (propri|privati|aziendali)|eigen servers|servidores próprios|オンプレ|ローカル|온프레미스|로컬|server sendiri/i],
  ["multi-source", says.sources],
  ["rag", /\brag\b|retrieval|dokument|document|文書|資料|문서|\bdokumen/i],
  ["voice", new RegExp(says.reception.source + "|\\bvoice\\b|sprach|\\bvocal|\\bvoz\\b|spraak|音声|음성|\\bsuara|" + says.phone.source, "i")],
  ["websites", /(web)?sites?\b|web site|webseite|webanwendung|sitio|\bsito\b|web ?app|ウェブサイト|ホームページ|웹사이트|홈페이지|\bsitus/i],
  ["automation", /automat|automaç|\bn8n\b|\bmake\.com|自動化|자동화|otomatis/i],
  ["agents", says.agents],
  ["hire", /\bhire|freelanc|beauftrag|engager|embaucher|contratar|assumere|ingaggiare|inhuren|依頼|採用|フリーランス|고용|의뢰|프리랜서|menyewa|merekrut|mempekerjakan/i],
];
export const topicOf = (question: string) => services.find(([, pattern]) => pattern.test(question.normalize("NFC")))?.[0];
export function serviceAnswer(question: string, lang: Lang) {
  const topic = topicOf(question);
  if (!topic) return;
  const { hire, sections: written, ui } = words[lang];
  const own = written[topic as SectionId];
  const offer = hire.offers[topic as "voice" | "automation"];
  const text = own && sections[topic as SectionId] ? answers[lang].quote.replace("{text}", join(lang, own.text, own.limit)) : full(lang, (offer ?? [hire.name, ui.open]).join(lang === "ja" ? "：" : ": "));
  return `${text} ${site.url + to(lang, topic)}`;
}
