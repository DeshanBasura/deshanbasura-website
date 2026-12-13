# Deshan Bhasura · Jyotiṣa consultations

A static, serverless website. GitHub Pages and the preview site both serve **`docs/` on `main`**. The booking form prepares a WhatsApp message and does not store requests on a server. There is one site tree to edit.

## Edit the website on GitHub

| What to update | File on `main` |
| --- | --- |
| English page text, headings, menu and descriptions | `docs/content/site.en.json` |
| Sinhala page text | `docs/content/site.si.json` |
| Package prices, referral price, feature lists and both languages | `docs/content/packages.json` |
| WhatsApp number and final-stage bank details | `docs/content/details.json` |
| About page in English / Sinhala | `docs/content/about.en.md` / `about.si.md` |
| Article posts in English / Sinhala | `docs/content/articles/<slug>.en.md` / `<slug>.si.md` |
| Article titles, summaries, dates and order | `docs/content/articles/index.json` |

Click the file inside **`docs/`** in GitHub, choose **Edit**, then **Commit changes** to `main`. Wait for the **pages build and deployment** action to finish successfully, then refresh the site. The website fetches each editable content file with a fresh URL, so visitors see the new version after the Pages deployment without changing script version numbers. The HTML and JavaScript contain fallback copy for an unavailable content request; edit the JSON and Markdown files above for routine updates.

When adding an article, create two Markdown files named `<slug>.en.md` and `<slug>.si.md`, then add one object with the same `slug` to `index.json`. Slugs use lowercase letters, numbers and hyphens. The list uses `index.json`, so a post without a matching entry does not appear. Markdown supports headings, paragraphs, lists, quotes, links, bold, italics and inline code. `docs/.nojekyll` keeps the Markdown files available as source text.

The language switch starts in English for a new visitor. A visitor's manual choice persists in that browser. Editing a translation never triggers automatic language detection. If you edit locally, commit changes to `docs/` and push `main` to GitHub.

## Local Git workflow

Clone `https://github.com/DeshanBasura/deshanbasura-website.git` once. Then edit files in `docs/`, run `git add docs`, `git commit -m "Update website"`, and `git push origin main`. For each later session, run `git pull origin main` before editing, especially if you also edit files on GitHub. Do not publish a stale local branch over newer GitHub edits.

## Referral invitations

Referral links are shared privately, not listed here. Only SHA-256 digests of issued codes live in `docs/script.js`. The discount is applied after a valid `?ref=` code is verified. GitHub Pages has no private redemption database, so links can be reused or forwarded; it cannot enforce one use per person.
