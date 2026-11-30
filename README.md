# ALL IN ONE Translation

A five-page translation portfolio website with an editable content backend and iPhone-inspired glassmorphism. No frontend build step or npm packages are required.

## Public pages

- `/` — Services (entry page)
- `/portfolio` — Portfolio
- `/fields` — Fields
- `/projects` — Projects & Reviews
- `/about` — About

The separate `/admin` page is a password-protected content editor, not a sixth public portfolio page. Initial content lives in `content/site.json`. Illustrative entries are labeled; reviews are empty until real, permissioned feedback is added.

## Light and dark mode

A theme button in the header switches between light and dark glass palettes on all five pages and the admin editor. The first visit follows the device's color-scheme preference; a manual choice is saved in browser local storage and carries across pages. The chosen theme also updates the browser theme color. No account or backend storage is involved.

## Local preview

```sh
node server.js
```

Open `http://localhost:8000`. The public API uses the bundled JSON when no GitHub token is configured. The admin editor is unavailable until the private environment variables below are set.

## Configure the backend privately

Set these **server-side** variables in Vercel Project Settings → Environment Variables for production. Do not commit their values or paste them into chat:

- `ADMIN_PASSWORD_HASH` — salted scrypt hash of your admin password.
- `SESSION_SECRET` — random string of at least 32 characters for signed login cookies.
- `GITHUB_CONTENT_TOKEN` — fine-grained GitHub token limited to `annabethabadam-glitch/ALL-IN-ONE-Translation` with **Contents: Read and write**. The backend uses it to read/write `content/site.json` on `main`.

Generate a password hash locally without putting your password in shell history:

```sh
read -srp 'Choose an admin password: ' ADMIN_PASS; echo
printf '%s' "$ADMIN_PASS" | node scripts/hash-password.js
unset ADMIN_PASS
```

Generate a session secret with `openssl rand -hex 32`. Put the hash, secret, and GitHub token into Vercel's encrypted environment settings; redeploy after adding them. To test the editor locally, export these variables in your terminal before running `node server.js`. Do **not** put real values in `.env.example`.

The editor uses a signed HttpOnly cookie and server-side validation. Login attempt limiting in serverless memory is not durable; add Vercel WAF/rate limiting to `/api/admin/*` for production. The GitHub token must be allowed to commit to `main` (check branch protection). Updates to the content file are committed by the backend and read on the next public page load. Keep the token private and rotate it if exposed.

## Vercel deployment

An empty Vercel project called **all-in-one-translation** has been created. In its **Settings → Git**, install/authorize Vercel's GitHub integration for this repository and connect the existing project. The previous Git-linked deployment attempt was rejected because that integration was missing. Use the **Other** framework preset, root `./`, no build command, and deploy `main`. Do not create a duplicate project. `vercel.json` provides clean URLs and basic headers.

Then add the three private environment variables above and redeploy. Check all five pages, `/api/content`, login/logout, and publishing a harmless edit in the admin dashboard. The backend will return a configuration error until those variables are set.

## Project briefs and privacy

The brief builder on Services prepares and copies text **locally**; it does not send or store an inquiry. No owner email address appears in the current website source. Older public Git commits may still contain previously published content. A private contact backend is a separate future feature.

## Tests

```sh
node --test tests/*.test.js
```

See [PRD.md](PRD.md) for product requirements and launch criteria.
