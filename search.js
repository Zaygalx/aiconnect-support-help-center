import { ARTICLES } from "./articles.js";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "can", "do", "for", "how", "i", "in", "is",
  "me", "my", "of", "on", "or", "the", "to", "what", "when", "where",
  "with", "you", "your",
]);

export function terms(query) {
  return String(query ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function score(article, queryTerms, phrase) {
  const title = article.title.toLowerCase();
  const keywords = article.keywords.join(" ").toLowerCase();
  const body = article.body.toLowerCase();
  const category = article.category.toLowerCase();
  let value = 0;
  let matched = 0;
  if (phrase && title.includes(phrase)) value += 12;
  if (phrase && keywords.includes(phrase)) value += 10;
  for (const term of queryTerms) {
    let hit = false;
    if (title.includes(term)) { value += 5; hit = true; }
    if (keywords.includes(term)) { value += 4; hit = true; }
    if (category.includes(term)) { value += 2; hit = true; }
    if (body.includes(term)) { value += 1; hit = true; }
    if (hit) matched += 1;
  }
  // A generic word alone must not invent coverage. "Account selling"
  // matches account articles on one of two words, but no article covers
  // selling, so it must show the empty state, not account articles.
  const needed = queryTerms.length <= 2 ? queryTerms.length : Math.ceil(queryTerms.length / 2);
  return matched >= needed ? value : 0;
}

export function searchArticles(query, limit = 3) {
  const queryTerms = terms(query);
  if (queryTerms.length === 0) return [];
  const phrase = queryTerms.join(" ");
  return ARTICLES
    .map((article) => ({ article, score: score(article, queryTerms, phrase) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.article.title.localeCompare(b.article.title))
    .slice(0, Math.max(1, Math.min(limit, 5)))
    .map(({ article, score: value }) => ({ ...article, score: value }));
}

export const helpTools = {
  async listTools() {
    return [
      {
        name: "search_help_articles",
        description:
          "Search this site's public help articles. Use it before answering any support question. It reads public articles only and never account, order, or personal data.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "The visitor's support question, in plain words.",
            },
          },
          required: ["query"],
          additionalProperties: false,
        },
      },
    ];
  },
  async callTool(name, args) {
    if (name !== "search_help_articles") {
      throw new Error(`Unknown tool ${name}`);
    }
    const query = String(args?.query ?? "").trim();
    if (!query) throw new Error("A search query is required.");
    const results = searchArticles(query);
    return JSON.stringify({
      query,
      found: results.length,
      articles: results.map(({ id, category, title, body }) => ({
        id,
        category,
        title,
        body,
      })),
      instruction:
        results.length === 0
          ? "No article covers this. Say so plainly and give the human contact route. Do not invent a policy."
          : "Answer only from these articles and name the article you used.",
    });
  },
};
