// Every project on the site. One entry feeds the home page, /projects/, its own page,
// the site chat and the llms files. Facts come from each repository's code.
// In `steps`, **double stars** mark a tool name.
import awaazTimes from "../../public/examples/awaaz/results.json" with { type: "json" };

export type Demo = {
  source: string; // where the video lives
  embed: string;
  published: string; // YYYY-MM-DD
  length: string; // ISO 8601, for search engines
  summary: string;
};
// Google wants a time and a time zone on dates in structured data. Only the day is known, so it starts at midnight in India.
export const stamp = (day: string) => day + "T00:00:00+05:30";
// An X post's number holds its exact time. For other videos only the day is known.
export const uploaded = (d: Demo) => {
  const id = d.embed.startsWith("https://platform.twitter.com/") && d.embed.match(/[?&]id=(\d+)/)?.[1];
  return id ? new Date(Number((BigInt(id) >> 22n) + 1288834974657n)).toISOString() : stamp(d.published);
};
export type Picture = { src: string; width: number; height: number; alt: string; caption?: string };
export type Excerpt = { file: string; lang: "python" | "ts"; path: string; lines: string; note: string };

// A closer look at one thing a project does. The first point starts open. `html` may hold links.
export type Closer = { id: string; title: string; intro: string; points: [name: string, html: string][]; read?: string }; // `read` is an article in articles.ts

export type Project = {
  slug: string;
  name: string;
  meaning?: string;
  kind: string;
  made: string;
  where?: string;
  line: string;
  what: string;
  group: string[]; // the stack heading it sits under
  also: string[]; // other tools shown in its row
  tools: string[]; // every tool: feeds the filter and the tool index
  find?: string; // extra words the filter should match
  steps: string[];
  limits: string[];
  picture?: Picture;
  demo?: Demo;
  code?: string;
  apk?: string; // direct link to the Android file, once it is public
  excerpt?: Excerpt;
  closer?: Closer;
};

const gh = "https://github.com/byanujpatel/";
const youtube = (id: string, start = 0) => ({
  source: "https://www.youtube.com/watch?v=" + id,
  embed: `https://www.youtube.com/embed/${id}?playsinline=1&rel=0${start ? "&start=" + start : ""}`,
});
const loom = (id: string) => ({
  source: "https://www.loom.com/share/" + id,
  embed: `https://www.loom.com/embed/${id}?hide_owner=true&hide_share=true&hideEmbedTopBar=true`,
});
const post = (id: string) => ({
  source: "https://x.com/byanujpatel/status/" + id,
  embed: "https://platform.twitter.com/embed/Tweet.html?dnt=true&hideCard=false&hideThread=true&id=" + id,
});

export const projects: Project[] = [
  {
    slug: "vani",
    name: "Vani",
    meaning: "वाणी · speech",
    kind: "Voice agent",
    made: "August 2026",
    line: "A voice tutor that understands Hindi and English.",
    what: "I built Vani so you can practise English and switch to Hindi mid-sentence. It speaks back and saves useful words as notes and flashcards.",
    group: ["LiveKit", "Sarvam"],
    also: ["Silero VAD", "Python", "React"],
    tools: ["LiveKit", "Sarvam", "Silero VAD", "Python", "React", "TypeScript"],
    find: "voice ai agent real-time speech to text stt text to speech tts saaras bulbul hinglish tutor",
    steps: [
      "**LiveKit** carries your voice from the browser to the agent.",
      "**Silero VAD** listens for a pause. After 0.6 seconds of silence, it’s Vani’s turn.",
      "**Saaras**, Sarvam’s speech model, turns what you said into text and works out the language.",
      "**Sarvam 105B** writes the reply. It can also save a word, make a flashcard or change your level.",
      "**Bulbul**, Sarvam’s voice, says the reply out loud.",
    ],
    limits: [
      "The 0.6-second pause is a trade-off. Stop to think mid-sentence and Vani can cut in.",
      "The voices, speech recognition and language model run on Sarvam’s service, so it needs a connection.",
    ],
    picture: {
      src: "/shots/vani.webp",
      width: 1600,
      height: 901,
      alt: "Vani in a live lesson: vocabulary notes on the left, a flashcard that reads “I can speak a little English”, and a transcript in Hindi and English on the right.",
      caption: "A live lesson. The notes and flashcard appeared while we were talking.",
    },
    demo: {
      ...post("2089730103928598667"),
      published: "2026-08-18",
      length: "PT2M35S",
      summary:
        "A learner speaks in Hindi and English. Vani transcribes the conversation, answers aloud and saves useful words as notes and flashcards.",
    },
    code: gh + "Sarvam-AI/tree/main/VANI-Project",
    excerpt: {
      file: "vani.py",
      lang: "python",
      path: "Sarvam-AI/blob/main/VANI-Project/agent/main.py",
      lines: "L132-L148",
      note: "The whole voice setup in one place: what listens, what thinks and what speaks.",
    },
    closer: {
      id: "lesson",
      title: "Inside a lesson",
      intro: "What a call has to handle: two languages, interruptions, words worth keeping and pauses.",
      points: [
        ["Switching between Hindi and English", `Vani isn’t told which language comes next. Saaras works it out each time you speak, and the instructions ask for short replies in an easy mix of both. The label on the screen looks at the letters in the text: Devanagari, Latin or a mix. <a href="${gh}Sarvam-AI/blob/main/VANI-Project/agent/main.py#L132-L148">Voice setup</a>`],
        ["Talking over it", `Start speaking and Vani stops. LiveKit does that <a href="https://docs.livekit.io/agents/build/turns/">by default</a> and keeps only the part you heard in the conversation. The greeting is the exception. It always plays to the end. <a href="${gh}Sarvam-AI/blob/main/VANI-Project/agent/main.py#L217">Greeting</a>`],
        ["Saving a word", `The model can add a note, make a flashcard or change your level. A second check reads Vani’s own reply and adds words the model didn’t save. Both show up while you talk. Vani’s code keeps none of it after the lesson. <a href="${gh}Sarvam-AI/blob/main/VANI-Project/agent/main.py#L66-L123">The three tools</a>`],
        ["How long it waits", '0.6 seconds of silence end your turn. The time until you hear the first word comes on top, and I haven’t measured it yet. <a href="/guides/voice-agent-turn-detection/">How turn detection works</a>'],
        ["What a phone line would need", 'Vani runs in a browser and books nothing. A phone line for a business needs a number, a calendar, an answer for when no slot is free, and a person to hand over to. <a href="/voice-ai-agents/">Voice AI agents</a>'],
        ["Where to find it", `Vani is a folder in my Sarvam-AI repository. Start with the <a href="${gh}Sarvam-AI/tree/main/VANI-Project/agent">agent</a>, its <a href="${gh}Sarvam-AI/blob/main/VANI-Project/agent/prompts.py">instructions</a> and the <a href="${gh}Sarvam-AI/tree/main/VANI-Project/frontend/src">screen</a>.`],
      ],
    },
  },
  {
    slug: "awaaz",
    name: "Awaaz",
    meaning: "आवाज़ · voice",
    kind: "Android app",
    made: "October 2026",
    line: "Report a problem by voice, without giving your name.",
    what: "Android phones connect to a Mac on the same Wi-Fi. The Mac runs the speech and privacy models. The others only see text, with names and details taken out. It works without internet, accounts or a company server.",
    group: ["React Native"],
    also: ["Parakeet", "Qwen", "Logos"],
    tools: ["React Native", "Expo", "TypeScript", "Parakeet", "Qwen", "MLX", "Logos", "FastAPI", "Python"],
    find: "voice android apk mobile offline speech to text privacy anonymous encrypted waku",
    steps: [
      "You speak. The recording is deleted once it’s text.",
      "**Parakeet** turns the speech into text.",
      "**Qwen** strips out names and personal details.",
      "**Logos** carries the post, encrypted, from phone to phone.",
      "Others tap “Me too” to back it up.",
    ],
    limits: [
      "The app can miss a detail that identifies you. It asks you to read the final text before anything is posted.",
      "A Mac on the same network has to run the hub, which does the speech and privacy work.",
      "Android only. There’s no iPhone version.",
    ],
    picture: {
      src: "/shots/awaaz-phone.webp",
      width: 400,
      height: 828,
      alt: "An Awaaz room on a phone, with reports from people on the same network and Me too buttons.",
    },
    demo: {
      ...youtube("tnFQhlZLNxo", 265),
      published: "2026-11-29",
      length: "PT8M36S",
      summary:
        "Two phones share a local network. I speak a report on one. The hub turns it into text and takes out identifying details, and the second phone receives the encrypted post.",
    },
    code: gh + "Awaaz",
    excerpt: {
      file: "awaaz.py",
      lang: "python",
      path: "Awaaz/blob/main/hub/server.py",
      lines: "L246-L253",
      note: "After Qwen has rewritten the text, these fixed rules catch what it missed.",
    },
    closer: {
      id: "setup",
      title: "Where everything runs",
      intro: "One Mac does the heavy work, and every phone on the same Wi-Fi can join.",
      points: [
        ["On the phone", "It records you, shows the text and encrypts the post. No AI model runs here. If the Mac can’t be reached, typed posts wait, and fixed rules take out phone numbers and emails."],
        ["On the Mac", `A small server with two models: Parakeet for speech and Qwen for names. Two message nodes run in Docker and keep the encrypted posts for seven days. Model names are settings, so another model can take over. <a href="${gh}Awaaz/blob/main/hub/server.py">Server code</a>`],
        ["How fast it is", `On an ${awaazTimes.computer.replace(/, macOS.*/, "").replace(", ", " with ")}, going from the recording to a text without names took ${awaazTimes.total.median.toFixed(1)} seconds for a typical report and ${awaazTimes.total.p95.toFixed(1)} seconds for a slow one (median and p95 of ${awaazTimes.runs} runs). The phone and the Wi-Fi come on top. <a href="/examples/awaaz/results.txt">All times and texts</a>`],
        ["What it got wrong", `I tried ${awaazTimes.reports} invented reports. All ${awaazTimes.details.in} details that could identify someone were gone, but in ${awaazTimes.meaning_changed.length} reports the meaning had changed as well. That’s why you read the text before it’s posted.`],
        ["What isn’t protected", `The Mac hears your voice before it deletes the recording, and the recording crosses the Wi-Fi without its own encryption. There’s no sign-in. So only use a Mac run by someone you trust. The app has <a href="${gh}Awaaz/blob/main/awaaz/src/app/safety.tsx">a page that says so</a>.`],
        ["Using this in a company", 'It needs a sign-in, an encrypted connection and someone who looks after the Mac. <a href="/private-ai-deployment/#setup">What else it would take</a>'],
      ],
    },
  },
  {
    slug: "alphaaudit",
    name: "AlphaAudit",
    kind: "Research agent",
    made: "May 2026",
    where: "Hackathon, finance track",
    line: "Checks claims in SEC filings against live web data.",
    what: "Type a ticker or a company’s web address. AlphaAudit searches for what its filings claim, then looks at the company’s open jobs, store prices and shipping news to see if they agree.",
    group: ["LangGraph"],
    also: ["Gemini", "FastAPI", "React"],
    tools: ["LangGraph", "Gemini", "FastAPI", "React", "Bright Data", "MCP", "Python"],
    find: "ai agent agents finance stocks research scraping sse streaming",
    steps: [
      "**LangGraph** runs the whole check as a graph of small steps.",
      "Four steps run side by side: claims from the filings, open jobs, store prices and shipping news. **Bright Data** fetches the pages.",
      "If a site blocks a page, a repair step switches region and tries again, twice at most.",
      "**Gemini** scores each claim from 0 to 100 by how far the evidence is from it.",
      "**FastAPI** streams every step to a **React** dashboard as it happens.",
    ],
    limits: [
      "This is a hackathon build. When a model or a site doesn’t answer, it falls back to sample data.",
      "It reads search results about a filing, not the filing itself. When they contain no claim, the model may write a typical one.",
      "The screenshots it shows as evidence are saved samples. Don’t trade on its scores.",
    ],
    code: gh + "AlphaAudit",
    excerpt: {
      file: "alphaaudit.py",
      lang: "python",
      path: "AlphaAudit/blob/main/backend/graph.py",
      lines: "L859-L899",
      note: "The wiring of the graph. Blocked pages go to the repair step, which sends them round again.",
    },
    closer: {
      id: "steps",
      title: "Who does what",
      intro: "One fixed workflow. Every step has one job, and the code sets the order.",
      points: [
        ["The steps", "The first step finds the company’s pages. Then four run side by side: one looks for claims from the filings, the others check open jobs, store prices and shipping news. The last step puts each claim next to what was found and scores the difference."],
        ["When a page is blocked", `Say the store blocks the price check. The repair step moves the request from the US to Germany and all three web checks run again. If the page is blocked again, it tries from Britain. After that, it goes on without the page. <a href="${gh}AlphaAudit/blob/main/backend/graph.py#L531-L597">Repair step</a>`],
        ["Steps or agents", 'These are steps. None of them decides what happens next, and none checks another one’s work. With several agents, each would choose its own searches, and a reviewer would compare every claim with its source. <a href="/rag-development/#multi-agent">When that helps</a>'],
        ["Where a claim comes from", `The step reads search results about the filings. When they contain no clear claim, its instructions let the model write one that sounds typical for the company. So compare every claim with the filing before you use it. <a href="${gh}AlphaAudit/blob/main/backend/graph.py#L363-L390">Instructions</a>`],
        ["When the model’s answer can’t be read", "AlphaAudit then shows a prepared sample report, and only the log says so. A product should say that it has no result."],
      ],
    },
  },
  {
    slug: "smriti",
    name: "Smriti",
    meaning: "स्मृति · memory",
    kind: "Health memory",
    made: "August 2026",
    line: "Ask about past doctor visits, get answers with dates.",
    what: "Speak a note in Hindi or English, or photograph a prescription. Months later, ask what the doctor said, and Smriti answers from your own records with the date.",
    group: ["Groq"],
    also: ["FastAPI", "Whisper", "Supermemory"],
    tools: ["Groq", "FastAPI", "Whisper", "Llama 3.3", "Supermemory", "RAG", "Python"],
    find: "voice retrieval memory citations health telegram hindi",
    steps: [
      "**Whisper** turns a spoken note into text. A vision model reads prescription photos. Both run on **Groq**.",
      "**Llama 3.3** splits the note into dated facts. You confirm them before anything is saved.",
      "**Supermemory** stores the facts.",
      "A question is searched in Hindi and English, and only close matches are kept.",
      "**Llama 3.3** answers from those notes and gives the date. With no match, it says it has no record.",
    ],
    limits: [
      "It repeats what’s in your records and is told never to diagnose.",
      "Use made-up examples when you try the code, and keep real health records out of it.",
    ],
    picture: {
      src: "/shots/smriti.webp",
      width: 630,
      height: 720,
      alt: "Smriti’s family view: a care flag for high blood pressure, and recent notes in English and Hindi, each with its date.",
      caption: "The family view, with sample records.",
    },
    demo: {
      ...loom("f6fe1c9af4114ef2beac02f61ad1bc37"),
      published: "2026-08-10",
      length: "PT4M30S",
      summary:
        "A senior speaks a note or uploads a record. Ask about a past visit and Smriti finds the dated note, so the answer can be checked.",
    },
    code: gh + "Smriti-Health-Companion",
    excerpt: {
      file: "smriti.py",
      lang: "python",
      path: "Smriti-Health-Companion/blob/main/smriti/clients/llm.py",
      lines: "L107-L112",
      note: "The rule every answer has to follow: cite the date, or say there’s no record.",
    },
    closer: {
      id: "memory",
      title: "How it remembers",
      intro: "Smriti no longer runs as a live app. The demo and the code still show how it kept a note and found it again.",
      points: [
        ["What it saved", `One fact per note, with its date, the person it’s about and the original words. You confirmed every note first, and exact repeats were skipped. <a href="${gh}Smriti-Health-Companion/blob/main/smriti/clients/memory.py#L49-L84">Storage code</a>`],
        ["How it found a note again", `It added related Hindi and English words to the question, searched, and put the latest notes next to the results. Only close matches went to the language model. <a href="${gh}Smriti-Health-Companion/blob/main/smriti/services/retrieval_service.py#L10-L60">Search code</a>`],
        ["Where the dates came from", `The instructions to the model: put the note’s date on every fact, prefer the later note when two disagree, and say “I don’t have a record of that” when the notes don’t answer the question. <a href="${gh}Smriti-Health-Companion/blob/main/smriti/clients/llm.py#L107-L112">Instructions</a>`],
        ["What Supermemory did", "It stored the notes and searched them, in its cloud or on a local server. Smriti’s own code and prompts split a note into facts, set the date and kept people apart."],
        ["What it couldn’t do", 'There was no login. You could delete a note on the screen, but changing one only worked through the API. An assistant for customers needs sign-in, a separate space for each customer and a deletion that reaches every copy. <a href="/ai-memory/#example">See that in an example</a>'],
      ],
      read: "S02",
    },
  },
  {
    slug: "content-repurposing-engine",
    name: "Content Repurposing Engine",
    kind: "Content tool",
    made: "December 2025",
    where: "Build-A-Thon 2025",
    line: "One article, PDF or link in. Posts for each platform out.",
    what: "Paste text, record a voice note, add a link or upload a file. You get drafts for LinkedIn, X, Reddit, Substack, a short blog post or an email series, checked against each platform’s limits.",
    group: ["Groq"],
    also: ["Gemini", "Whisper", "Streamlit"],
    tools: ["Groq", "Gemini", "Whisper", "Streamlit", "Python"],
    find: "gpt-oss marketing social media linkedin writing jina llm pipeline",
    steps: [
      "**Whisper** handles voice notes, **Jina Reader** handles links and **Gemini** reads PDFs and slides.",
      "**gpt-oss-120b**, running on **Groq**, pulls out the topic, the main point and the key insights.",
      "It writes for each platform at the same time. Paste in your best posts and it follows their style.",
      "A clean-up pass takes out stock AI phrases.",
      "Every draft is checked for length, hashtags, an opening hook and a call to action.",
    ],
    limits: ["You can pick two platforms per run. Pick one and it writes three versions to compare."],
    picture: {
      src: "/shots/content-repurposing-engine.webp",
      width: 900,
      height: 560,
      alt: "Drafts for X and Reddit in the app, with character, word and hashtag counts and a check that the post fits the platform.",
      caption: "Drafts from one source, with each platform’s limits checked.",
    },
    demo: {
      ...loom("79e195215777475b9149d401b4eaa80f"),
      published: "2025-12-07",
      length: "PT7M26S",
      summary:
        "I give the app one source and it writes a separate draft for each platform, then checks the length, hashtags and hook.",
    },
    code: gh + "content-repurposing-engine",
    excerpt: {
      file: "content-repurposing-engine.py",
      lang: "python",
      path: "content-repurposing-engine/blob/main/workflow.py",
      lines: "L172-L187",
      note: "Each platform’s draft runs at the same time, and shows up as soon as it’s ready.",
    },
  },
  {
    slug: "avsar",
    name: "Avsar",
    kind: "Job finder",
    made: "October 2026",
    where: "SerpApi India Hackathon 2026",
    line: "Finds local jobs and scholarships, and flags fake ones.",
    what: "Pick a district and say what you’re looking for. Avsar searches job boards, local news and government sites, keeps the best five and tells you how to apply.",
    group: ["Groq"],
    also: ["FastAPI", "SerpApi", "Whisper"],
    tools: ["Groq", "FastAPI", "SerpApi", "Qwen", "Whisper", "SQLite", "Python"],
    find: "search jobs scholarships scam detection hinglish agent",
    steps: [
      "**SerpApi** searches Google Jobs, News, Maps and government websites for your district.",
      "**Qwen**, running on **Groq**, ranks the results for you and keeps the best five.",
      "A second pass pulls out the deadline, who can apply and which documents you need.",
      "Fixed rules flag jobs that ask for money upfront, or use a free email address for a government post.",
      "You get a checklist, a one-page bio-data PDF and a practice interview you answer by voice.",
    ],
    limits: [
      "The scam check follows fixed rules, so a job it doesn’t flag can still be fake. Check the employer yourself.",
    ],
    picture: {
      src: "/shots/avsar.webp",
      width: 822,
      height: 446,
      alt: "Two job cards in Avsar, both marked “Looks safe, real workplace found”, with the last date and a match score out of ten.",
      caption: "Sample jobs from the demo.",
    },
    demo: {
      ...youtube("8c72uTqvWl4"),
      published: "2026-10-08",
      length: "PT2M55S",
      summary:
        "I pick a district and a profile. Avsar searches four Google sources, ranks the results, checks the employers and prepares the application.",
    },
    code: gh + "avsar-ai",
    excerpt: {
      file: "avsar.py",
      lang: "python",
      path: "avsar-ai/blob/main/app/groq_layer.py",
      lines: "L252-L263",
      note: "The scam check is plain rules, so you can read exactly why a job was flagged.",
    },
  },
  {
    slug: "healthlabel",
    name: "HealthLabel",
    kind: "Food label scanner",
    made: "September 2025",
    line: "Scan a food label or barcode, get a health rating.",
    what: "Scan a barcode, photograph the label or type in the numbers. HealthLabel gives the food a Nutri-Score from A to E and explains why.",
    group: ["OCR"],
    also: ["LangGraph", "OpenAI"],
    tools: ["OCR", "LangGraph", "OpenAI", "Open Food Facts", "Plotly Dash", "Python"],
    find: "vision gpt-4o nutrition nutri-score barcode food image",
    steps: [
      "A barcode is looked up in **Open Food Facts**. A photo is sharpened, then **GPT-4o** reads the label.",
      "**LangGraph** pulls out the nutrition values, then lists what’s missing so you know what to look for on the pack.",
      "Plain **Python** works out the Nutri-Score from the 2024 rules. The model never picks the grade.",
      "The app explains the rating and keeps your past scans.",
    ],
    limits: ["A blurry photo can be misread, so compare the numbers with the pack."],
    picture: {
      src: "/shots/healthlabel.webp",
      width: 1132,
      height: 382,
      alt: "A nutrition table in HealthLabel, with the points and rating each value earned.",
      caption: "Every value shows the points it added, so the grade can be checked.",
    },
    demo: {
      ...youtube("z4iy_71MrHE"),
      published: "2025-09-07",
      length: "PT5M7S",
      summary: "I scan a product and HealthLabel reads the nutrition values, works out the grade and explains it.",
    },
    code: gh + "HealthLabel",
    excerpt: {
      file: "healthlabel.py",
      lang: "python",
      path: "HealthLabel/blob/main/src/backend/nutri_score.py",
      lines: "L232-L246",
      note: "The grade is arithmetic: bad points minus good points, then a lookup.",
    },
  },
  {
    slug: "ingredient-analyser",
    name: "Ingredient Analyser",
    kind: "Product label reader",
    made: "May 2025",
    line: "Photograph a product label, see what’s inside.",
    what: "Take a photo of a food or skincare label. You get a rating out of five, the ingredients to watch and better options to look for.",
    group: ["OCR"],
    also: ["Agno", "OpenAI", "Streamlit"],
    tools: ["OCR", "Agno", "OpenAI", "Tavily", "Streamlit", "Python"],
    find: "vision ai agent o4-mini cosmetics food image web search",
    steps: [
      "You upload a photo of the label.",
      "An **Agno** agent sends it to **OpenAI** o4-mini, which reads the label.",
      "The agent can search the web with **Tavily** when it needs to look up an ingredient.",
      "**Streamlit** shows the rating and groups the ingredients by risk.",
    ],
    limits: ["The ratings are the model’s own judgement, so use them as a starting point."],
    code: gh + "ai-ingredient-analyser",
    excerpt: {
      file: "ingredient-analyser.py",
      lang: "python",
      path: "ai-ingredient-analyser/blob/main/app.py",
      lines: "L28-L36",
      note: "The whole agent: one model, one search tool and a set of instructions.",
    },
  },
  {
    slug: "jan-aushadhi-sugam",
    name: "Jan Aushadhi Sugam",
    kind: "Medicine price finder",
    made: "June 2026",
    line: "Scan a prescription, find cheaper generics.",
    what: "Photograph a prescription or type a brand name. The app finds the active ingredient, the matching low-cost generic at a Jan Aushadhi store and roughly what you’d save.",
    group: ["OCR"],
    also: ["Gemini", "React", "Express"],
    tools: ["OCR", "Gemini", "Google Search", "React", "Express", "TypeScript"],
    find: "vision medicine prescription health grounding node",
    steps: [
      "**Gemini** reads the prescription photo and lists each medicine, its strength and dose.",
      "For each one, **Gemini** uses **Google Search** to find the active ingredient, the generic and both prices.",
      "The app adds up what you could save and links to its sources.",
      "If the search fails, a built-in list covers eight common medicines.",
    ],
    limits: [
      "Prices are estimates. Ask a doctor or pharmacist before you switch a medicine.",
      "Check the scanned list against your prescription. When a scan fails, the app can show sample medicines.",
      "This is my own project. It isn’t run by the government scheme it’s named after.",
    ],
    picture: {
      src: "/shots/jan-aushadhi-sugam.webp",
      width: 948,
      height: 434,
      alt: "A result for Dolo 650: the active ingredient is paracetamol, with an estimated price for the brand and for the generic.",
      caption: "A result from the app’s built-in list. Prices are estimates.",
    },
    code: gh + "Jan-Aushadhi-Sugam",
    excerpt: {
      file: "jan-aushadhi-sugam.ts",
      lang: "ts",
      path: "Jan-Aushadhi-Sugam/blob/main/server.ts",
      lines: "L452-L458",
      note: "Gemini gets Google Search as a tool and has to answer in a fixed format.",
    },
  },
  {
    slug: "trendchain-ai",
    name: "TrendChain AI",
    kind: "Trend research tool",
    made: "June 2026",
    line: "Turns live crypto trends into content ideas.",
    what: "Give it a topic. It collects what people are posting right now and suggests Reels, YouTube videos and threads, each with links to the posts behind it.",
    group: ["Claude"],
    also: ["Python", "Streamlit"],
    tools: ["Claude", "Streamlit", "Python"],
    find: "anthropic structured output json schema youtube hacker news coingecko content marketing",
    steps: [
      "It collects from YouTube, Hacker News, CoinGecko and crypto news at the same time.",
      "**Python** scores each item on engagement, speed and freshness.",
      "The top 18 go to **Claude**, which has to answer in a fixed format and copy its links exactly.",
      "**Streamlit** shows five Reels, three YouTube videos and three threads, each with its sources.",
    ],
    limits: ["Demo Data mode uses saved examples. Switch to Live Research for current posts."],
    picture: {
      src: "/shots/trendchain-ai.webp",
      width: 1170,
      height: 526,
      alt: "One content idea in TrendChain AI, with an outline and a link to the post it came from.",
      caption: "One idea, with its outline and the post it came from.",
    },
    demo: {
      ...loom("1c0a4155fa2d4c1ba26f8e51da6dd7f0"),
      published: "2026-06-20",
      length: "PT3M16S",
      summary: "I pick a topic, the app collects live posts, and Claude turns the strongest ones into content ideas with sources.",
    },
    code: gh + "TrendChain-AI",
    excerpt: {
      file: "trendchain-ai.py",
      lang: "python",
      path: "TrendChain-AI/blob/main/crypto_pulse/llm.py",
      lines: "L119-L130",
      note: "A fixed format means the app never has to guess what Claude meant.",
    },
  },
];

// A side project on its own subdomain. It has a page, and sits outside the stack list.
export const dailyYou = {
  slug: "the-daily-you",
  name: "The Daily You",
  url: "https://2027.byanujpatel.online/",
  kind: "Personalised newspaper",
  made: "December 2026",
  line: "A newspaper about your year, dated 2027.",
  what: "Enter a name, a win and a goal, and print a vintage front page for yourself or a friend. It’s free, and you can edit it before you share it.",
  cta: "Print your front page",
  tools: ["TanStack Start", "Gemini", "Lovable"],
  steps: [
    "You answer three short questions: a name, a win and a goal.",
    "**Gemini** writes the edition as if the goal had already happened.",
    "If the model is slow, templates filled with your answers keep the press running.",
    "You edit the page, then print or share it.",
  ],
  picture: {
    src: "/shots/the-daily-you.webp",
    width: 1160,
    height: 1150,
    caption: "The front page maker at 2027.byanujpatel.online.",
    alt: "The Daily You’s home page, set like an old newspaper, with a box for your name and a button to print your front page.",
  } as Picture,
  demo: {
    ...post("2128488423837053115"),
    published: "2026-12-03",
    length: "PT29S",
    summary:
      "Enter a name, a win and a goal. The Daily You writes a newspaper for 1 January 2027 that you can edit and share.",
  } as Demo,
};

export const trailer = {
  slug: "trailer",
  name: "The Daily You trailer",
  ...post("2137284887967056272"),
  summary: "A short trailer puts a friend on the front page of a made-up 2027 newspaper.",
};

export const projectPath = (slug: string) => `/projects/${slug}/`;
export const findProject = (slug: string) => projects.find((p) => p.slug === slug)!;

// Projects under their stack heading, in the order above.
export const groups = projects.reduce<{ tools: string[]; projects: Project[] }[]>((all, p) => {
  const last = all.at(-1);
  if (last && last.tools.join() === p.group.join()) last.projects.push(p);
  else all.push({ tools: p.group, projects: [p] });
  return all;
}, []);

// Every tool with the projects that use it, most used first.
export const toolId = (tool: string) => "tool-" + tool.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const toolIndex = [...new Set(projects.flatMap((p) => p.tools))]
  .map((tool) => ({ tool, projects: projects.filter((p) => p.tools.includes(tool)) }))
  .sort((a, b) => b.projects.length - a.projects.length || a.tool.localeCompare(b.tool));

// Tools too common to say two projects are alike.
const common = ["Python", "TypeScript", "React", "Streamlit"];
export const related = (p: Project, count = 2) =>
  projects
    .filter((o) => o !== p)
    .map((o) => {
      const shared = o.tools.filter((t) => p.tools.includes(t));
      return { project: o, shared, score: shared.reduce((n, t) => n + (common.includes(t) ? 0.2 : p.group.includes(t) ? 3 : 1), 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const rich = (s: string) => escape(s).replace(/\*\*(.+?)\*\*/g, '<b class="mono">$1</b>');
export const plain = (s: string) => s.replace(/\*\*/g, "");
export const minutes = (iso: string) => {
  const [, m = "0", s = "0"] = iso.match(/^PT(?:(\d+)M)?(?:(\d+)S)?$/) ?? [];
  return `${m}:${s.padStart(2, "0")}`;
};
