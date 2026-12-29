// A link's third value is the day it was posted. The first dated link is the one the home page uses.
type Note = { id: string; category: string; title: string; copy: string; clip?: string; links: [label: string, url: string, posted?: string][] };
export const notes: Note[] = [
  {
    id: "awaaz",
    category: "Build stories",
    title: "How I built Awaaz",
    copy: "Two phones, no internet and a room full of people. I demonstrated how a voice report moves across a local network and where personal details could still slip through.",
    clip: "awaaz",
    links: [
      ["Project", "/projects/awaaz/"],
      ["LinkedIn", "https://www.linkedin.com/feed/update/urn:li:activity:7532739012243902464/", "2026-11-29"],
    ],
  },
  {
    id: "midnight",
    category: "Build stories",
    title: "An idea at 7 PM. A newspaper by midnight.",
    copy: "I wanted to see my New Year’s resolution written as if it had already happened. I built The Daily You so friends could do the same for each other.",
    clip: "the-daily-you",
    links: [
      ["The project", "/projects/the-daily-you/"],
      [
        "Build story on Medium",
        "https://byanujpatel.medium.com/i-got-sick-of-spotify-wrapped-so-i-built-a-1920s-newspaper-that-roasts-your-2026-in-45-seconds-f729e22f0fdf",
      ],
      ["X", "https://x.com/byanujpatel/status/2128488423837053115", "2026-12-03"],
    ],
  },
  {
    id: "first-coffee",
    category: "Results",
    title: "107 visits, 10 countries and my first coffee",
    copy: "Five days after launching The Daily You, someone sent me a coffee. On December 27 I shared another milestone, 200 page views across more than 10 countries. Seeing Brazil on the list made me smile.",
    links: [
      ["First coffee on X", "https://x.com/byanujpatel/status/2129576061575004276", "2026-12-06"],
      ["LinkedIn update", "https://www.linkedin.com/feed/update/urn:li:ugcPost:7542993255597023233/", "2026-12-27"],
    ],
  },
  {
    id: "trailer",
    category: "Build stories",
    title: "How I made a launch video",
    copy: "I used kaomei’s Stickman Video Director to turn a story into a product walkthrough. For a second take, I used Astra to make a 15-second cinematic trailer.",
    clip: "trailer",
    links: [
      [
        "Tutorial on LinkedIn",
        "https://www.linkedin.com/feed/update/urn:li:activity:7535039810223198208/", "2026-12-05",
      ],
      ["Trailer on X", "https://x.com/byanujpatel/status/2137284887967056272", "2026-12-27"],
    ],
  },
  {
    id: "frame",
    category: "Experiments",
    title: "A world inside a finger frame",
    copy: "Sophia Yang built a live AI video experiment that puts a generated world between your fingers. I showed how the effect follows each movement on two platforms.",
    links: [
      ["LinkedIn", "https://www.linkedin.com/feed/update/urn:li:activity:7491192850466955265/", "2026-08-06"],
      ["X", "https://x.com/byanujpatel/status/2085427781165613092", "2026-08-06"],
    ],
  },
  {
    id: "pencil",
    category: "Experiments",
    title: "What if you had a magic pencil?",
    copy: "A childhood idea made a good prompt-writing exercise. Draw an object, then make it feel real. I shared the prompt so readers could try it.",
    links: [
      [
        "Tutorial on LinkedIn",
        "https://www.linkedin.com/feed/update/urn:li:activity:7510858570922373120/", "2026-09-30",
      ],
    ],
  },
  {
    id: "harness",
    category: "Experiments",
    title: "Reading up on harness engineering",
    copy: "A reading pick from LangChain on the tools and context around an agent.",
    links: [["My reading note on X", "https://x.com/byanujpatel/status/2060967710008508607", "2026-05-31"]],
  },
];

export const month = (n: Note) => {
  const posted = n.links.find((l) => l[2])?.[2];
  return posted && new Date(posted).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};
