# Deshan Basura - Jyoti?a consultations

A static, serverless consultation website. Open `dist/index.html` locally to review it. The booking form prepares a WhatsApp message for the visitor to send; it does not store submitted details on a server.

## Publishing

The GitHub Actions workflow publishes the contents of `dist/` to GitHub Pages on a push to `main`. In the repository's **Settings  Pages**, select **GitHub Actions** as the build and deployment source.

The `.openai/hosting.json` file belongs to the separately registered ChatGPT Site. GitHub Pages uses the `dist/` directory through the workflow.

