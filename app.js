import { ARTICLES } from "./articles.js";
import { helpTools, searchArticles } from "./search.js";
import { SITE_KEY } from "./config.js";

const chat = document.querySelector("aiconnect-chat");

// Set tools before the AI Connect script loads, as the Web Components guide shows.
chat.tools = helpTools;

const list = document.querySelector("#articles");
const searchInput = document.querySelector("#article-search");
const searchbox = document.querySelector("#searchbox");
const clearButton = document.querySelector("#search-clear");
const status = document.querySelector("#search-status");

const CHEVRON =
  '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

function articleItem(article) {
  const item = document.createElement("details");
  item.id = `faq-${article.id}`;
  const summary = document.createElement("summary");
  const category = document.createElement("span");
  category.className = "faq-category";
  category.textContent = article.category;
  const title = document.createElement("span");
  title.textContent = article.title;
  summary.append(category, title);
  summary.insertAdjacentHTML("beforeend", CHEVRON);
  const body = document.createElement("div");
  body.className = "faq-body";
  body.textContent = article.body;
  item.append(summary, body);
  return item;
}

function render(articles, message, query = "") {
  if (!articles.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    strong.textContent = query
      ? `No article matches "${query}"`
      : "No article matches that search";
    const hint = document.createElement("span");
    hint.textContent =
      "Try different words, ask the assistant below, or email support@example.com.";
    empty.append(strong, hint);
    list.replaceChildren(empty);
  } else {
    list.replaceChildren(...articles.map(articleItem));
  }
  status.textContent = message;
}

function showAll() {
  render(ARTICLES, `${ARTICLES.length} public help articles.`);
}

function runSearch(query) {
  const trimmed = query.trim();
  searchbox.classList.toggle("has-value", Boolean(trimmed));
  if (!trimmed) {
    showAll();
    return;
  }
  const results = searchArticles(trimmed, 10);
  render(
    results,
    results.length
      ? `${results.length} matching article${results.length === 1 ? "" : "s"} for "${trimmed}".`
      : `No matches for "${trimmed}".`,
    trimmed,
  );
}

function setSearch(query, { scroll = true } = {}) {
  searchInput.value = query;
  runSearch(query);
  if (scroll) {
    document.querySelector("#faq").scrollIntoView({ behavior: "smooth" });
  }
}

function openArticle(id) {
  searchInput.value = "";
  searchbox.classList.remove("has-value");
  showAll();
  const item = document.querySelector(`#faq-${id}`);
  if (!item) return;
  item.open = true;
  item.scrollIntoView({ behavior: "smooth", block: "center" });
}

showAll();

searchInput.addEventListener("input", () => runSearch(searchInput.value));
function submitSearch(event) {
  event.preventDefault();
  runSearch(searchInput.value);
  searchInput.blur();
  document.querySelector("#faq").scrollIntoView({ behavior: "smooth" });
}
searchbox.addEventListener("submit", submitSearch);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitSearch(event);
});

clearButton.addEventListener("click", () => {
  searchInput.value = "";
  runSearch("");
  searchInput.focus();
});

document.querySelector("#header-search").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  searchInput.focus({ preventScroll: true });
});

document.querySelector("#all-articles").addEventListener("click", () => {
  searchInput.value = "";
  runSearch("");
});

for (const button of document.querySelectorAll("[data-query]")) {
  button.addEventListener("click", () => setSearch(button.dataset.query));
}

for (const button of document.querySelectorAll("[data-category]")) {
  button.addEventListener("click", () => {
    const category = button.dataset.category;
    const articles = ARTICLES.filter((a) => a.category === category);
    searchInput.value = "";
    searchbox.classList.remove("has-value");
    render(
      articles,
      `${articles.length} article${articles.length === 1 ? "" : "s"} in ${category}.`,
    );
    document.querySelector("#faq").scrollIntoView({ behavior: "smooth" });
  });
}

for (const button of document.querySelectorAll("[data-scroll]")) {
  button.addEventListener("click", () => {
    document
      .querySelector(button.dataset.scroll)
      .scrollIntoView({ behavior: "smooth" });
  });
}

for (const button of document.querySelectorAll("[data-article]")) {
  button.addEventListener("click", () => openArticle(button.dataset.article));
}

for (const link of document.querySelectorAll("[data-article-link]")) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openArticle(link.dataset.articleLink);
  });
}

// Load AI Connect last. Add SITE_KEY in config.js for free answers,
// Sign in with TensorPass, Explore listing, and the connector.
const script = document.createElement("script");
script.src =
  "https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-elements.js";
script.defer = true;
if (SITE_KEY) script.dataset.siteKey = SITE_KEY;
script.addEventListener("load", () => {
  // Once the element upgrades and renders, drop the honest placeholder.
  const placeholder = document.querySelector("#chat-placeholder");
  const check = () => {
    if (chat.shadowRoot && chat.shadowRoot.childElementCount > 0) {
      placeholder.remove();
    } else {
      setTimeout(check, 600);
    }
  };
  setTimeout(check, 600);
  setTimeout(() => placeholder.remove(), 8000);
});
document.head.append(script);
