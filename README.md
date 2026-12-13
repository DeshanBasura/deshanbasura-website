# Deshan Bhasura — Jyotiṣa consultations

A static, serverless consultation website. Open `dist/index.html` locally to review it. The booking form prepares a WhatsApp message for the visitor to send; it does not store submitted details on a server.

## Publishing

GitHub Pages publishes the `docs/` directory from the `main` branch. Keep `docs/` and `dist/` in sync when editing the website. In the repository's **Settings → Pages**, select **Deploy from a branch**, then `main` and `/docs`.

The `.openai/hosting.json` file belongs to the separately registered ChatGPT Site. GitHub Pages uses the `dist/` directory through the workflow.

## Editing packages

Edit `docs/packages.js` on GitHub to change session prices, introductions, and feature lists in English and Sinhala. GitHub Pages publishes that file from `main` and `/docs`; changes go live after the Pages deployment. Keep `dist/packages.js` in sync if the separate preview site is used. The 90-minute package has a `price` of 5800 and a `referralPrice` of 4500, approximately 22% off.

## Referral invitations

Referral links are sent privately, not listed in this public repository. The site stores only SHA-256 digests of currently issued random codes in `docs/script.js`. The old published codes have been revoked. A valid `?ref=` link unlocks the 90-minute referral price; the code appears in the WhatsApp request for manual attribution. GitHub Pages has no private redemption database, so links can be reused or forwarded and cannot enforce identity or usage limits. To issue new links, generate random 24-hex-digit codes prefixed `DB-`, add their SHA-256 digests to `issuedReferralHashes`, mirror the script in `dist/`, and share the full links only through private channels.
