# AI Connect Support Help Center

A small support help center built with [AI Connect](https://github.com/tensorpass/aiconnect) Web Components. A visitor asks a support question, the chat calls one read only tool named `search_help_articles`, and the visitor's own connected AI answers from the public FAQ articles on the page. The site holds no provider key and pays nothing per answer.

This project answers the use case proposed in [tensorpass/aiconnect issue 1978](https://github.com/tensorpass/aiconnect/issues/1978): the existing examples are bookshops, while support needs grounded answers, honest unknown handling, and a clear route to a person.

## Run it

No build step and no dependencies.

```bash
npm start
```

Open http://localhost:4173. A local server is needed because the page uses JavaScript modules. The manual article search works at once. The chat needs AI Wallet, a signed in web account, or free answers through a site key.

## Add your site key

Create a public site key for your domain:

```bash
npx @tensorpass/aiconnect site-key your-domain.example
```

Paste the key into `config.js`. The key turns on free answers, Sign in with TensorPass, Explore listing, and the TensorPass connector. Publish `tensorpass-key=<key>` at `https://your-domain.example/.well-known/tensorpass-site.txt` or in a TXT record named `_tensorpass.your-domain.example` so Explore can list the site.

## Make it yours

1. Replace the sample articles in `articles.js` with your public help articles. Keep each article short, factual, and safe for anyone to read.
2. Replace `support@example.com` in `articles.js`, `index.html`, and the chat system prompt with your real human contact route.
3. Change the three suggestion questions in `index.html` to questions your new visitors really ask.
4. Keep the system prompt rules: search first, answer only from returned articles, name the article, admit unknowns, escalate to a person, and never ask for secrets.

## Privacy

Only public articles belong in this page. The tool reads no account, order, or personal data, and it cannot change anything. Do not put internal notes, customer records, or private policy in `articles.js`.

If you adapt this for a page behind a login, or for articles that are not public, set `free-answers="false"` on the `aiconnect-chat` element, as the AI Connect README advises for admin and internal pages.

## Test

```bash
npm test
```

The tests cover article search ranking, unknown questions, and the tool contract.

Manual browser checks with AI Wallet or a web account:

1. Ask “How do I reset my password?” The answer should come from **Reset a forgotten password** and name that article.
2. Ask “I was charged twice. What should I do?” The answer should come from **Refunds for duplicate charges** and must not ask for card details.
3. Ask “Do you repair quantum submarines?” The assistant should say it does not know, invent no policy, and give the human email route.
4. Ask “What is my account balance?” The assistant should not claim it can see account data.

## How it works

`search.js` ranks articles by title, keyword, category, and body matches. `app.js` sets that search as the element's `tools` property before loading the AI Connect elements script from jsDelivr, following the Web Components guide for a static site without an MCP server. The same search powers the manual article filter, so visitors without AI still get useful help.
