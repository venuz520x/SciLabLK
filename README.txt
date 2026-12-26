SciLab LK - Cloudflare Workers static-assets deployment bundle

Contents:
- dist/: production build output from the supplied ZIP
- wrangler.jsonc: explicit Cloudflare static-assets configuration

Deploy:
1. Extract this ZIP.
2. Open a terminal in the extracted folder (the folder containing wrangler.jsonc).
3. Run: npx wrangler deploy
4. Follow Cloudflare authentication prompts if required.

For the original Git-connected repository, put this same wrangler.jsonc
in the repository root (next to package.json), and keep the Cloudflare
build command as: npm run build
Set the deploy command to: npx wrangler deploy
The Vite build must output to ./dist.

This is a deployment bundle containing the built site only. It is not the
full React/Vite source repository.
