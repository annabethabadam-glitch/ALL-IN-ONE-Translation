# Product Requirements Document — ALL IN ONE Translation

**Version:** 2.4
**Status:** Five-page website and backend editor implemented in code; production credentials and Vercel deployment pending
**Date:** 2026-11-30

## 1. Product overview

ALL IN ONE Translation is a five-page public portfolio website for translation scouting and language services across fields and global language pairs, **excluding Nigerian languages**. A separate password-protected admin area lets the owner edit services, portfolio entries, example language pairs, fields, projects, reviews, and About copy without editing HTML. The public website remains honest about illustrative examples and does not invent client work or feedback.

## 2. Goals

- Explain the services and breadth of fields in a clear, premium iPhone-inspired glassmorphism design.
- Give portfolio examples and project stories their own space without presenting examples as completed client work.
- Publish only genuine client reviews shared with permission.
- Let the owner manage content through a private editor backed by a GitHub content file.
- Avoid displaying the owner's contact address or implying that a local project brief is submitted.

## 3. Information architecture

Exactly **five public pages** (the Services page is the entry page; no separate Home page):

| Page | Path | Purpose |
| --- | --- | --- |
| Services | `/` (`index.html`) | Brand introduction, editable services, process, local brief builder. |
| Portfolio | `/portfolio` | Editable portfolio entries and language-pair samples; illustrative examples labeled clearly and pair availability confirmed per brief. |
| Fields | `/fields` | Editable subject areas and specialist-work qualification. |
| Projects & Reviews | `/projects` | Editable projects and permissioned client reviews. Empty reviews state until genuine feedback is added. |
| About | `/about` | Editable brand story and static FAQs clarifying scope and availability. |

The separate `/admin` editor is an operational tool, **not** counted as a public portfolio page.

## 4. Content model

`content/site.json` provides the initial public content and a static fallback. The public website fetches `/api/content` for the latest GitHub-backed data when available. All user-authored strings are rendered as text, not HTML.

- `services`: title, description.
- `portfolio`: category, title, description, label (for example, “Illustrative example”). Six seeded examples describe possible scopes across digital, documents, brand, finance, education, and health; none claim completed client work.
- `languagePairs`: source, target, context. Six seeded sample routes are examples, not guaranteed availability; both languages must be checked against the Nigerian-language exclusion before publication.
- `fields`: title, description.
- `projects`: title, description, label (for example, “Example brief”).
- `reviews`: name, role, quote. Initially empty; never seed fake reviews.
- `about`: heading and body.

Each list item has a stable ID. API validation limits field lengths, list sizes, duplicate IDs, and malformed content. Common Nigerian-language names are rejected in example routes, but the list is not exhaustive, so editors must check the exclusion manually as well. Older content files and tab-local drafts without `languagePairs` stay readable; restoring a legacy draft keeps newer published pairs. The editor can add, update, and remove entries in each list and edit About copy.

## 5. Admin and backend requirements

| ID | Requirement | Status |
| --- | --- | --- |
| B-01 | Password-gated editor for services, portfolio, language pairs, fields, projects, reviews, and About. | Built in `/admin.html` and `admin.js`. |
| B-02 | Server-side verification of a privately configured sign-in email and salted PBKDF2/scrypt password hash; generic invalid-credentials response. Never embed credentials in website source. | Built; requires private environment variables. |
| B-03 | Signed, HttpOnly, SameSite=Strict session cookie with expiry; same-origin check on mutations. | Built. |
| B-04 | Read current content from GitHub and write validated updates to `content/site.json` on `main`. | Built; requires a repository-scoped token with Contents read/write. |
| B-05 | Public pages read fresh content from the backend and fall back to bundled JSON when backend is unavailable. | Built. |
| B-06 | No secret values in the repository, public JavaScript, or chat. | Built with environment-variable configuration. |
| B-07 | No owner email address in current public website files. | Built. Older Git history may still contain previously published content. |
| B-08 | Setup status guides an unconfigured owner without exposing secrets. | Built with `/api/admin/status`; password/hash and signing secret can be generated locally in the browser, and the sign-in email is set privately in Vercel. |
| B-09 | Unpublished edits are autosaved in this browser tab, with explicit restore/discard and publish actions. | Built. Drafts are not sent to the server until Publish is selected. |

**Security and operations:** Login attempt limiting is in-memory and is not a durable global rate limit across serverless instances. Enable Vercel WAF/rate limiting for `/api/admin/*` before broad public launch. The editor is marked `noindex`, but indexing controls are not authentication. Keep the GitHub token scoped to this one repository and rotate it if exposed. The runtime writes commits directly to `main`; branch protection must permit the token to update the content file.

## 6. Public experience requirements

- Five-page navigation works on desktop and mobile; active page is identified.
- Large editorial type, translucent glass layers, ambient violet/lilac gradients, rounded surfaces, and subtle depth evoke modern iPhone glassmorphism without copying Apple UI.
- Responsive layouts stack gracefully on smaller screens; visible focus outlines, labels, skip link, semantic landmarks, and reduced-motion support remain in place.
- A header toggle switches between light and dark glass palettes across all five pages and the admin editor. The initial setting follows the device preference; manual selection persists locally across pages and updates the browser theme color.
- The admin editor uses subtle entrance, item, and ambient animations. Animations are disabled for reduced-motion users. Login has a show/hide password control and a Caps Lock hint.
- Specialist, regulated, or certified requirements are confirmed for each specific project; no blanket guarantee is made.
- The brief builder produces a local copy and selectable preview. It **does not send or store** visitor submissions. A private contact/delivery service is a separate future feature.

## 7. Deployment and launch dependencies

1. An empty Vercel project named `all-in-one-translation` exists. Vercel's GitHub integration was not installed/authorized for this repository when deployment was attempted. Connect the repository in the existing Vercel project's **Settings → Git**, then deploy the latest `main` revision. Do not create a duplicate project.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, and `GITHUB_CONTENT_TOKEN` privately in Vercel for production. Use a new, unique admin password of at least 12 characters; never reuse one shared in chat. The editor returns a configuration error until all are present. See README for setup; never paste credentials into chat.
3. Verify the deployed five pages, fresh `/api/content`, login/logout, authorized saves, and changes appearing on the public site. Verify direct GitHub commits are allowed by branch protection.
4. Confirm final scope wording and any additional language restrictions. Confirm real client work and permission before replacing illustrative entries or adding reviews.
5. For actual inquiries, add a private server-side contact mechanism, spam protection, consent/privacy disclosures, and delivery tests. The current brief builder is not an inquiry form.
6. Consider custom domain, original social image, analytics, and durable admin rate limiting before promotion.

## 8. Acceptance criteria

- [x] Exactly five public pages and a separate admin page.
- [x] Services, portfolio, language pairs, fields, projects, reviews, and About have editable content models.
- [x] Portfolio and language-pair samples are clearly illustrative, with pair availability per brief and no Nigerian-language offering.
- [x] No fabricated reviews or completed-client claims.
- [x] Backend routes require authentication for writes and validate content.
- [x] Current site source contains no owner email address.
- [x] Node tests and local preview routes pass.
- [x] Light/dark theme toggle follows system preference, persists a manual choice, and is available on public and admin pages.
- [x] Admin setup guide, email-and-password sign-in, private browser-side password hash generation, and unpublished draft autosave/restore are implemented.
- [ ] Production environment variables configured privately.
- [ ] Vercel Git integration connected and deployment verified.
- [ ] Owner tests editing and publishing from the admin dashboard.

## 9. Technical notes

The site is dependency-free HTML/CSS/JavaScript with Node API functions under `api/`, shared validation/authentication under `lib/`, and a local preview server (`node server.js`). Vercel serves the static pages and API functions. Run `node --test tests/*.test.js` for automated checks. `vercel.json` contains clean URL and basic response-header settings.
