# SCO page organization — 15 November 2026

The former single long page is now divided into dedicated pages. Header and footer navigation use page URLs rather than scrolling through every section. The site retains its Somali language, blue/navy/orange branding, typography, original media and existing financial behavior.

| Page | URL | Contents |
| --- | --- | --- |
| Bogga hore | / | Ten-photo hero, direct donation chooser, short introductions and one featured story |
| Mashaariicda | /mashaariicda | All seven program videos, category filters, Ramadan context and support actions |
| Wararka | /wararka | All news cards and category filters |
| Individual news story | /wararka/:id | Complete article, context, photograph and related/source links |
| Nagu saabsan | /nagu-saabsan | Mission and vision |
| Sawirrada | /sawirrada | School/Eid gallery, filters and photo viewer |
| Ardayda qalinjabisay | /ardayda | Both 20-student cohorts |
| Hawlaha | /hawlaha | Activity summary and original evidence links |
| Sakada | /sakada | Existing calculator and explanatory text |
| Nala soo xiriir | /xiriir | Existing organization contact details |

## Behavior

The shared donation dialog remains available from the header on every page. Home selection and project support buttons open it immediately. No transfer code, recipient, minimum policy or calculation was changed. The hero is mounted only on the home page, and its timer is cleaned up when leaving it. Full galleries, videos, student lists, tables and the calculator are not rendered on the home page.

Navigation uses browser history, updates the document title/description, marks the active page, focuses the new page heading and restores saved scroll positions when navigating Back/Forward. Breadcrumbs and the grouped footer provide return paths. Old root bookmarks such as /#graduates redirect to /ardayda. Unknown pages/articles display a Somali not-found page. Direct page/article refreshes use the existing app-shell fallback; worker/build/hosting files remain untouched.

News source fields now use page paths for internal links. The news publishing mechanism remains the editable content file, not an authenticated CMS.

## Verification

- Production build passed; 32 tests passed, 0 failed.
- Added regression coverage for the nine route definitions, legacy links, three article routes, missing/malformed paths and a home overview without the full archives/calculator.
- Every page was navigated at 320, 390, 768 and 1440px. All had one main h1 and no horizontal page/header overflow. The mobile menu closes after choosing a page, and mobile breadcrumbs remain visible.
- Contact and article deep-page refreshes loaded the correct content. Article-to-news Back returned to the list. The old /#graduates bookmark was observed at the final /ardayda URL with an empty hash and 20 students.
- The home page rendered only four sections (hero, giving shortcut, overview and featured news), with no full gallery, cohorts or calculator; at 1440px the complete home document was about 1,900px high.
- Project category filtering returned three Eid items; a video played without a media error. Project support selected Eid support, and home Ramadan giving retained *712*616666744*0.5#.
- The dedicated photo page filtered to two Eid photos and opened/closed the viewer. The 2026 cohort displayed 20 students; all names remain protected by the original hash test.
- Dedicated Zakat input 10000 assets / 1000 debt / 5000 threshold returned USD 225. Calculation source is unchanged.
- No console errors were observed. No calls, payments or WhatsApp sends were executed. Physical-device USSD and screen-reader certification remain outside browser QA.

Fresh local screenshots: pages-home-desktop.png, pages-news-desktop.png, pages-graduates-desktop.png and mobile page captures. The homepage preview is the primary handoff. Work stays on the review branch; no merge/deployment was requested.
