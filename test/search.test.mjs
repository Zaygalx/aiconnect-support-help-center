import assert from "node:assert/strict";
import test from "node:test";
import { ARTICLES } from "../articles.js";
import { helpTools, searchArticles } from "../search.js";

test("the FAQ has ten public articles with unique ids", () => {
  assert.equal(ARTICLES.length, 10);
  assert.equal(new Set(ARTICLES.map((a) => a.id)).size, 10);
});

test("a password question finds the reset article first", () => {
  const [first] = searchArticles("I forgot my password and cannot sign in");
  assert.equal(first.id, "reset-password");
});

test("a duplicate charge finds the refund article first", () => {
  const [first] = searchArticles("I was charged twice for the same invoice");
  assert.equal(first.id, "refunds");
});

test("an uncovered question returns no invented article", () => {
  assert.deepEqual(searchArticles("quantum submarine warranty"), []);
  assert.deepEqual(searchArticles("Account selling"), []);
});

test("the AI Connect tool is read only and returns grounded JSON", async () => {
  const tools = await helpTools.listTools();
  assert.equal(tools.length, 1);
  assert.equal(tools[0].name, "search_help_articles");
  const result = JSON.parse(
    await helpTools.callTool("search_help_articles", { query: "cancel my plan" }),
  );
  assert.equal(result.articles[0].id, "cancel-plan");
  assert.match(result.instruction, /only from these articles/);
});

test("unknown tools and empty queries fail plainly", async () => {
  await assert.rejects(() => helpTools.callTool("delete_account", {}), /Unknown tool/);
  await assert.rejects(
    () => helpTools.callTool("search_help_articles", { query: " " }),
    /query is required/,
  );
});
