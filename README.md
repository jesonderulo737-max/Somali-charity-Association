# Somali Charity Organization (SCO)

Somali website with a focused home page and dedicated content pages, using SCO’s logo, navy/blue/orange palette and Arial system typography. Includes a ten-photo hero with synchronized copy, animated photo swaps, decorative motion graphics and ten-second automatic rotation, seven program videos, 28 original school/Eid photos, a source-linked activity summary, photo viewer, program filters, a Zakat estimate, and amount-filled mobile-money donation instructions.

## Local development

Requires Node.js 22+ and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm preview --host 127.0.0.1 --port 4173
```

The build emits static files in `dist/client` and the preserved Sites worker/hosting configuration in `dist/server` and `dist/.openai`. GitHub Actions builds, runs tests and audits dependencies.

## Content

Real photos and posters are stored locally. All seven supplied videos were downloaded through FDown’s public results and are hosted locally under public/videos, with native controls and original-update links. Contact links point to SCO’s listed email/telephone and public social accounts.

The complete interface is in Somali, with original caption excerpts and source links in the activity table. Internal program/category keys are separate from Somali display labels. Small school-post amounts are donations that enabled the work. Ramadan’s 75,600+ figure counts portions and is supplied by SCO. The review covers accessible posts, not the full Facebook archive. See [content evidence](docs/content-evidence.md).

## Before public launch

- Connect an approved payment provider, server-side payment verification and receipts. Current donation flow prepares mobile-money dial codes and WhatsApp verification requests. Transfers happen on the donor’s phone. No gateway callback, automatic receipt email, recurring debit, or automated mailing list is connected yet.
- Confirm organization legal details, current contacts, beneficiary-photo publication approvals, and publish organization-approved privacy/donation terms.
- Choose hosting and a domain, configure HTTPS and host security headers, and verify media delivery on the chosen host. The included `public/_headers` applies only on hosts that support that format.

No secret keys, browser-session files, raw retrieval evidence, or generated project imagery belong in the repository.

## Somali interface audit

The feature/somali-interface branch contains the localization audit and regression fixes for PR #1. See [the audit report](docs/localization-audit.md) for the reviewed files, browser results and remaining launch limitations. Keep main unchanged until SCO approves the PR.

## Updating the news section

News content lives in `src/news.json`. Each item contains a unique `id`, Somali `category`, `title`, `summary`, local `image`, Somali `alt`, `context`, full `body` paragraphs and a `sourceNote`. An optional `link` and `linkLabel` can point to a verified HTTPS source or an existing page such as `/ardayda`. Categories appear automatically in the news filters. Copy an existing item to add a story, use confirmed SCO facts and original media, and omit publication dates unless confirmed. Run the build/tests before committing the content update.

The website displays news cards and full article pages. This is repository-managed content, not a connected staff CMS. A future authenticated editor can use the same fields when SCO chooses a backend. Mission and vision copy in `src/About.jsx` is a new draft grounded in SCO's existing work, for SCO to refine.

## Website pages

The homepage is a short overview. Full projects, news, photos, graduates, mission/vision, activity evidence, Zakat and contact content each have their own URL. Stories use /wararka/:id and support direct loading and browser Back/Forward. See [the page map and verification](docs/site-structure.md). The existing worker serves index.html for app routes; other hosting must provide the same app fallback. Original section bookmarks redirect to the corresponding new paths.

### Navigation and appearance
Desktop navigation remains visible; mobile uses an icon-labelled menu. The shared header hides during scrolling and returns after 350ms idle, with focus/open-menu safeguards. The sun/moon control switches light/dark mode, persists locally, and initially follows system appearance. Theme tokens cover content, fields, menus and dialogs. The root URL opens Home; page links, refresh and browser history keep their normal route behavior.
