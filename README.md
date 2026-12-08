# Deshan Bhasura — Jyotiṣa consultations

A static, serverless consultation website. Open `dist/index.html` locally to review it. The booking form prepares a WhatsApp message for the visitor to send; it does not store submitted details on a server.

## Publishing

GitHub Pages publishes the `docs/` directory from the `main` branch. Keep `docs/` and `dist/` in sync when editing the website. In the repository's **Settings → Pages**, select **Deploy from a branch**, then `main` and `/docs`.

The `.openai/hosting.json` file belongs to the separately registered ChatGPT Site. GitHub Pages uses the `dist/` directory through the workflow.
