// The videos the player can show. Sources live with each project in ./projects.ts.
import { projects, dailyYou, trailer, projectPath } from "./projects";
import { proof } from "./hire";

export type Clip = { slug: string; title: string; embed: string; source: string; summary: string; page: string };

export const media: Clip[] = [
  ...[...projects, dailyYou].flatMap((p) =>
    p.demo
      ? [
          {
            slug: p.slug,
            title: p.name,
            embed: p.demo.embed,
            source: p.demo.source,
            // The launch post mentions a giveaway that has ended.
            summary: p.demo.summary + (p === dailyYou ? " The giveaway in this post is closed." : ""),
            page: projectPath(p.slug),
          },
        ]
      : [],
  ),
  {
    slug: trailer.slug,
    title: trailer.name,
    embed: trailer.embed,
    source: trailer.source,
    summary: trailer.summary,
    page: projectPath(dailyYou.slug),
  },
  {
    slug: "field-station",
    title: "Field Station, the ZuGrama and Logos residency",
    embed: "https://platform.twitter.com/embed/Tweet.html?dnt=true&hideCard=false&hideThread=true&id=2116102260287824090",
    source: proof.residency,
    summary: "A video from the residency in October 2026, posted by the Logos team. Awaaz is on screen from 0:25 to 0:35.",
    page: projectPath("awaaz"),
  },
];
