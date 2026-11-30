# ALL IN ONE Translation

A responsive, iPhone-inspired glassmorphism portfolio website for translation scouting and language services. Built with plain HTML, CSS, and JavaScript; no build step or dependencies.

## Preview

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000` locally or use the live preview. The product requirements and launch checklist are in [PRD.md](PRD.md).

## Project brief and before launch

The brief builder collects the language pair, service, field, and project details, with optional word count and deadline. It prepares a copyable brief locally in the browser. **It does not send an inquiry or store any submission.** The owner's contact address has been removed from the page and published source code. A private contact method or server-side form delivery service must be configured before the site can receive inquiries. See [PRD.md](PRD.md#9-launch-dependencies-and-open-decisions) for launch decisions.

## Tests

```sh
node --test tests/*.test.js
```

These run with Node's built-in test runner; no packages need installing.

## Deploy to Vercel

This is a static website: there is no framework or build step. The repository includes `vercel.json` for clean URLs and basic response headers.

1. In Vercel, choose **Add New → Project** and import `annabethabadam-glitch/ALL-IN-ONE-Translation` from GitHub. Connect/authorize the GitHub repository in Vercel if prompted.
2. Use **Other** as the framework preset, root directory `./`, and leave the build command and output directory at their default/empty values. Deploy.
3. Make sure approved changes are merged into the project's production branch (`main`). A linked Vercel project should redeploy from `main`; branch builds may appear as Preview deployments if Git integration is enabled.
4. Open the Vercel URL and test navigation, mobile layout, and the brief builder's copy and manual-select states. For a custom domain, add it in Vercel project settings.

Deploying to Vercel does not make the brief builder a submission form. Server-side delivery needs a separate configured service and privacy review.
