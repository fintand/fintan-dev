# AGENTS.md

## Copy and punctuation

- Do not use em dashes (`—`), en dashes (`–`), or spaced hyphens (` - `) anywhere in site copy, page titles, meta descriptions, or CSS generated content.
- Use periods, commas, colons, or middots (`·`) instead.

## Commands

- Typecheck: `npm run typecheck`
- Tests: `npm test`
- Production build (prerenders static pages into `.output/public`, then checks that none are broken): `npm run build`
- Copy check of the built pages (punctuation and the `/now` activity line; CI runs it, the build does not): `node scripts/check-build.mjs --copy`
