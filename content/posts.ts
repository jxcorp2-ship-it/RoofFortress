import type { FAQ } from "./types";

export type PostBlock =
  | { type: "p"; html: string }
  | { type: "h2"; text: string; id?: string }
  | { type: "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "callout"; html: string };

export type Post = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  tag: string;
  excerpt: string;
  readMins: number;
  published: string;
  updated: string;
  /** Filled in by content/postBodies.ts. Inline html is limited to <a>, <strong>, <em>. */
  body: PostBlock[];
  faqs: FAQ[];
};

export { posts } from "./postBodies";
