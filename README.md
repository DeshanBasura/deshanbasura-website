# Deshan Bhasura — Jyotiṣa consultations

A static, serverless consultation website. Open `dist/index.html` locally to review it. The booking form prepares a WhatsApp message for the visitor to send; it does not store submitted details on a server.

## Publishing

GitHub Pages publishes the `docs/` directory from the `main` branch. Keep `docs/` and `dist/` in sync when editing the website. In the repository's **Settings → Pages**, select **Deploy from a branch**, then `main` and `/docs`.

The `.openai/hosting.json` file belongs to the separately registered ChatGPT Site. GitHub Pages uses the `dist/` directory through the workflow.

## Referral invitations

The 90-minute session is LKR 6,000 normally and LKR 5,000 through one of these distinct invitation links (LKR 1,000 off). The 30- and 60-minute rates are unchanged. Share a different link with each person who will refer clients, and keep a private record of who received which link:

- https://deshanbasura.com/?ref=DB-A0F75568E1CA#packages
- https://deshanbasura.com/?ref=DB-12AE8D4F786E#packages
- https://deshanbasura.com/?ref=DB-3B10A18586F8#packages
- https://deshanbasura.com/?ref=DB-D9E5B624FF09#packages
- https://deshanbasura.com/?ref=DB-6E840B0AF1A5#packages
- https://deshanbasura.com/?ref=DB-86A766B925F8#packages

The site checks issued codes in `docs/script.js` (mirrored in `dist/script.js`). The discount applies only while a valid `ref` link is in the page URL; the code and discounted price are included in the WhatsApp request for manual attribution. GitHub Pages has no private database, so codes are not single-use and cannot enforce identity or redemption limits. To issue more links, generate random codes, add them to `issuedReferrals`, mirror and publish both script files, and share the matching URLs.
