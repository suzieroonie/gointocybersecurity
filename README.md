# gointocybersecurity

Website for gointocybersecurity.com, built with Astro. See `CLAUDE.md` for the project rules.

- `npm run dev`: preview on your computer
- `npm run build`: build the site into `dist`

## Contact form

`worker/index.ts` emails each message using Cloudflare Email Service. The address it goes to is a secret named `CONTACT_TO`, set in the Cloudflare dashboard under the Worker's settings. It isn't in this repo because the repo is public. The address must be verified in Cloudflare, under Email Routing, Destination Addresses.

## Publish

Cloudflare publishes every push to `main` with the deploy command `npx wrangler deploy`, which builds the site first. A build command in Cloudflare is optional.
