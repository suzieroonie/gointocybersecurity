# Go Into Cybersecurity

Website for gointocybersecurity.com. It helps people who are new to cybersecurity get into the field.

Stack: Astro (static output), TypeScript, Tailwind CSS 4, Astro Content Collections.

## Commands

- `npm run dev`: local preview
- `npm run check`: type and template check (`astro check`)
- `npm run build`: production build
- `PUBLIC_PREVIEW=true npm run build`: private preview build with sample school listings

Run `check` and `build` before every commit. Both must pass with no errors.

## Project structure

- `src/styles/tokens.css`: the only place design values are defined
- `src/styles/global.css`: Tailwind import, token import, base styles
- `src/content.config.ts`: every collection and its schema
- `src/content/<collection>/`: page content
- `src/content/schools.json`, `states.json`, `cities.json`: government records, rebuilt from source each year
- `src/components/`, `src/layouts/`, `src/pages/`: templates only, no long-form copy
- `src/assets/`: every image that appears on a page

## TypeScript

- Extend `astro/tsconfigs/strictest`. Never loosen it to make an error go away.
- No `any`, no `@ts-ignore`, no non-null `!`. Use `unknown` and narrow it, or fix the type.
- Give every component a `Props` type.
- Keep `typescript` on version 6. `@astrojs/check` does not support version 7 yet.

## HTML

- Choose the element by meaning: `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `table`, `dl`. Use `div` and `span` only when nothing else fits.
- One `h1` per page. Never skip a heading level or pick one for its size.
- Links to other websites open in a new tab. `new-tab.mjs` adds this to every page at build time, so don't add `target` by hand. ESYOH widgets need their own `new_window: 'y'` setting.
- Links go somewhere; buttons do something. Never put a click handler on a `div`.
- Every form field has a visible `label`. Placeholder text is not a label.
- Data tables have a `caption` and `th` cells with `scope`.

## JavaScript

- Ship zero client JavaScript by default. Build it as an `.astro` component first.
- Try HTML and CSS before any script: `details` for accordions, `dialog` and `popover` for overlays, links and forms for navigation and filtering.
- Add an island only when the feature cannot work without one, such as a calculator or quiz. Put a comment beside it saying why.
- Use `client:visible` or `client:idle`. Use `client:load` only if it must work the moment the page opens. Avoid `client:only`.
- Content must still be readable with JavaScript turned off.
- Ask before adding a UI framework or any client-side dependency.
- `Base.astro` loads Clicky visitor stats on every page (Jill asked for this). Every page must use that layout. If tracking changes, update the privacy page too.

## Design tokens

- Define tokens **before** building any component. If `tokens.css` is missing or incomplete, finish it first.
- `src/styles/tokens.css` is the single source, written as a Tailwind `@theme` block. Do not add a `tailwind.config` file.
- It must cover:
  - **Colors**, named by role (`--color-surface`, `--color-ink`, `--color-accent`, `--color-focus`), not by hue
  - **Type scale**, fluid, using `clamp()` with a `rem` part so text still grows with browser zoom
  - **Spacing**, **radii** and **font families**
- Clear Tailwind's default colors, text sizes and radii (`--color-*: initial;` and so on) so only our tokens exist.
- No raw hex values, one-off pixel sizes or arbitrary values like `p-[13px]` in components. If a value is missing, add a token.
- When the same group of classes repeats, make a component. Avoid `@apply`.

## Content

- All page content lives in a collection defined in `src/content.config.ts`, using a `loader` (`glob` or `file`) and a Zod schema. Import `z` from `astro/zod`.
- Be strict: use `z.enum` for fixed choices, `z.coerce.date()` for dates, `reference()` for links between entries, and `image()` for images.
- Mark a field optional only when a page truly works without it.
- Get types from `CollectionEntry<'name'>`. Never hand-write a duplicate.
- If content fails the schema, fix the content. Do not weaken the schema.

## Accessibility (WCAG 2.2 AA minimum)

- Contrast: 4.5:1 for text, 3:1 for large text, icons, control borders and focus rings. Check hover, focus and error states too.
- Beside each text color token, note the surfaces it passes on and the measured ratio.
- Every interactive element has an obvious `:focus-visible` style using `--color-focus`. Never remove an outline without replacing it.
- Everything works by keyboard, in a sensible order, with a skip link as the first stop.
- Tap targets are at least 24 by 24 px; aim for 44.
- Never use color alone to carry meaning.
- Respect `prefers-reduced-motion`.

## Images

- Use `<Image />` or `<Picture />` from `astro:assets` with files in `src/assets/`. No plain `<img>` for page images.
- `public/` is only for files that need a fixed address, such as the favicon and share images.
- Every image has `alt`. Use `alt=""` only if it is purely decorative.
- Set `widths` and `sizes` on anything that changes size across screens.
- Images lazy-load by default. The main image at the top of a page gets `priority` instead.

## Visual style

Unless Jill explicitly asks for them, never use:

- **Generic SaaS looks**: purple gradients, gradient text, glowing blobs, glass cards, rows of identical rounded cards
- **Overused fonts**: Inter, Roboto, Arial, Space Grotesk, Orbitron, or monospace used for a "hacker" look
- **Stock cybersecurity imagery**: hooded figures, padlocks, shields, green code rain, circuit boards

The idea is an office tower at 2 am with a few lights still on. Each lit window is something to investigate. It should feel like a film still: calm, grown-up and realistic.

- **One picture per page**, used well. The tower is a realistic render, with each light on its own layer in `src/assets/tower/`. No cartoon drawings, flat illustrations, figures or icons as decoration.
- **Restraint**: large type, plain color and empty space do the work. If a section looks busy, remove something.
- **Color**: blues, blacks and grays, with deep orange for calls to action and the one thing to look at. Orange never decorates.
- **Type**: Big Shoulders for headings. Sofia Sans for text, because Jill found wide text fonts hard to like.
- **Motion**: one orchestrated moment per page at most, plus small responses to what someone does. CSS first.
- **Interactive features** say what they are, what to do and how long they take before someone clicks.

Ask Jill before changing that direction. Self-host fonts and load only the weights in use.

## School listings (ESYOH) and launch

This site earns money from ESYOH school listings. ESYOH reviews a finished site first and only then provides its code.

- `src/config.ts` holds both switches. Change them only when Jill says so.
- Launched December 17, 2026. If `launched` is set back to `false`, every page carries `noindex, nofollow`.
- Until ESYOH approves the site, no listings appear on the public site. The made-up sample shows only in a private preview: `PUBLIC_PREVIEW=true npm run build`.
- Exception: `Programs.astro` is a real ESYOH widget on `/training/`, a test Jill asked for. It stays there only until she says otherwise.
- ESYOH widgets won't show on a page whose title, main heading or address contains the word "free".
- Never change the addresses in ESYOH's links. They carry the tracking that pays. Don't click them to test; that can count as a false click.
- Mark every paid listing "Sponsored" and keep the disclosure in the footer. Listings never change the advice, pay figures or order of schools.

## Pages

- Careers, training, exams, guides and the site's own pages are Markdown files in `src/content/`. Add a file and the page, its menu entries and its links appear.
- `/schools/` covers every state from one template. School lists are sorted by recent graduates and are never ranked.
- A page's `related` links must exist. The build stops if one doesn't.

## Search engines and AI tools

- `Base.astro` writes one connected schema block on every page. Add new types there or through a layout's `schema` prop, and only describe what the page shows.
- `src/dates.json` feeds the sitemap. Change `home` when the home page changes and `records` when the school or pay data is rebuilt. Written pages use their own `updated` date.
- `/llms.txt` builds itself from the content. `robots.txt` allows every crawler, AI tools included.

## Security

- `public/_headers` sets the browser security headers. The Content-Security-Policy leaves scripts unrestricted on purpose, because Clicky and ESYOH load their own code. Test the ESYOH widget after any change there.
- `workers_dev` and `preview_urls` stay off in `wrangler.jsonc`, so the site has no address that skips Cloudflare's security rules.

## Contact form

- `worker/index.ts` sends the messages. The address they go to is the `CONTACT_TO` secret in Cloudflare.
- This repo is public. Never put that address in code, content, comments or commits, and never show it on the site.

## Facts and originality

- Every pay figure, job outlook, exam detail and program claim names its source and date. If it can't be sourced, leave it out.
- Never invent schools, reviews, quotes, reviewers or results. Practice cases are fiction and say so.
- onlinecybersecurityprograms.com is a reference for what to cover. Never copy its wording, layout, scores or images.
- Write for someone who knows no computer terms. Explain a term the first time it appears.

## Before calling work done

1. `npm run check` and `npm run build` pass.
2. The page works by keyboard alone, with visible focus throughout.
3. Contrast is measured, not judged by eye.
4. The page has been looked at on a phone width (360 px) and a desktop width.
5. No new client JavaScript, or the reason is written beside it.
