import type { Article } from "./types";

const EVENT_LABEL = /^(webinar|event|summit|conference)s?$/i;

/** Articles that belong in the public Events & Webinars resource hub. */
export function isEventArticle(article: Pick<Article, "tag" | "tags">) {
  return [article.tag, ...(article.tags ?? [])].some((label) => EVENT_LABEL.test(label.trim()));
}
