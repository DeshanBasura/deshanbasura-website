# Deshan Bhasura · Jyotiṣa consultations

A static, serverless website. GitHub Pages and the preview site both serve **`docs/` on `main`**. The booking form prepares a WhatsApp message and does not store requests on a server. There is one site tree to edit.

## Local preview with immediate updates

With Node.js 22 or newer installed, run:

```sh
npm run dev
```

Open **http://localhost:5173** (or `/index.html`). No `npm install`, framework, bundler or build is required. Save a file in `docs/` to update the open preview:

- JSON and Markdown edits refresh the displayed content, preserving the selected language, session and entered booking details.
- CSS edits refresh the styles without reloading the page.
- HTML, JavaScript and image edits reload the page.

Use this HTTP preview instead of double-clicking `index.html`; browsers restrict modules and content requests on `file://` URLs. The index's `data-i18n` attributes identify text supplied by `content/site.en.json` and `content/site.si.json`; edit those files for translated copy. Edit `index.html` for layout. Content edits update the rendered index, not the literal HTML file on disk.

Run `npm run check` for content, translation, link and syntax validation, and `npm test` for content-loading and preview-server regression tests. These commands use only Node's built-in modules.

GitHub Actions runs both commands on pushes to `main` and on pull requests. Check the **Validate website** result after editing content on GitHub. GitHub Pages publishes separately from this check, so fix a failed check before sharing the updated page.

## Structure

| File | Responsibility |
| --- | --- |
| `docs/app.js` | One entry point for every page; startup, retry and preview content refresh |
| `docs/content.js` | Shared fresh-content requests and validation; commits valid updates together |
| `docs/language.js` | Language preference and translation rendering |
| `docs/script.js` | Package cards, referral verification, booking review and WhatsApp handoff |
| `docs/editorial.js` | About page, article index and safe Markdown rendering |
| `docs/styles.css` | Design tokens (colours, fonts, spacing) and shared header, buttons and footer |
| `docs/index.css` / `editorial.css` | Home page sections and booking steps / About, article list and article pages |
| `docs/theme.css` | Sinhala script sizing and line heights; loaded last on every page |
| `docs/peacock-feather-emblem.webp` | Small transparent header image; the original PNG remains for favicons |
| `scripts/dev.mjs` | Local server and live updates; never deployed with `docs/` |

The application uses native JavaScript modules with explicit imports. Prices, package descriptions and payment details have one source in `content/`; there is no duplicate package catalog or embedded translation dictionary in JavaScript. Google Fonts is the only external styling service, with system-font fallbacks.

## Edit the website on GitHub

| What to update | File on `main` |
| --- | --- |
| English page text, headings, menu and descriptions | `docs/content/site.en.json` |
| Sinhala page text | `docs/content/site.si.json` |
| Package prices, referral price, feature lists and both languages | `docs/content/packages.json` |
| WhatsApp number and final-stage bank details | `docs/content/details.json` |
| Client reviews shown before the sessions, in both languages | `docs/content/reviews.json` |
| FAQ questions and answers, in both languages | `docs/content/faq.json` |
| About page in English / Sinhala | `docs/content/about.en.md` / `about.si.md` |
| Blog posts in English / Sinhala | `docs/content/articles/<slug>.en.md` / `<slug>.si.md` |
| Blog post titles, summaries, dates and order | `docs/content/articles/index.json` |

Click the file inside **`docs/`** in GitHub, choose **Edit**, then **Commit changes** to `main`. Wait for the **pages build and deployment** action to finish successfully, then refresh the site. Content requests bypass browser caching. Local live updates do not publish changes: GitHub Pages still requires a deployment and page refresh. HTML supplies an initial readable shell; unavailable or invalid content shows a retry message and prevents booking with stale prices or payment details. Both translation files must contain the same keys; package prices must be positive numbers, with the referral price no higher than the regular price.

Each review in `reviews.json` needs `name` and `text` in English and Sinhala; `place` and `session` (`"30"`, `"60"` or `"90"`) are optional. Entries marked `"sample": true` show only on the local preview, so delete them once real reviews are added; with no real reviews the section stays hidden on the live site. Only publish reviews clients have agreed to share.

Each FAQ entry in `faq.json` has a question (`q`) and answer (`a`) in both `en` and `si`; the page shows them in file order.

When adding an article, create two Markdown files named `<slug>.en.md` and `<slug>.si.md`, then add one object with the same `slug` to `index.json`. Slugs use lowercase letters, numbers and hyphens. The list uses `index.json`, so a post without a matching entry does not appear. Markdown supports headings, paragraphs, lists, quotes, links, bold, italics and inline code. `docs/.nojekyll` keeps the Markdown files available as source text.

The language switch starts in English for a new visitor. A visitor's manual choice persists in that browser. Editing a translation never triggers automatic language detection. If you edit locally, commit changes to `docs/` and push `main` to GitHub.

## Local Git workflow

Clone `https://github.com/DeshanBasura/deshanbasura-website.git` once. Then edit files in `docs/`, run `git add docs`, `git commit -m "Update website"`, and `git push origin main`. For each later session, run `git pull origin main` before editing, especially if you also edit files on GitHub. Do not publish a stale local branch over newer GitHub edits.

## Referral invitations

Referral links are shared privately, not listed here. Only SHA-256 digests of issued codes live in `docs/script.js`. The discount is applied after a valid `?ref=` code is verified. GitHub Pages has no private redemption database, so links can be reused or forwarded; it cannot enforce one use per person.
