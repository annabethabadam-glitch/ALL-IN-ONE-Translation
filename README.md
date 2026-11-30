# ALL IN ONE Translation

A responsive, iPhone-inspired glassmorphism portfolio website for translation scouting and language services. Built with plain HTML, CSS, and JavaScript; no build step or dependencies.

## Preview

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000` locally or use the live preview. The product requirements and launch checklist are in [PRD.md](PRD.md).

## Contact flow and before launch

The project brief collects the language pair, service, field, and project details, with optional word count and deadline. It opens a prefilled draft addressed to `annabethabadam@gmail.com` in the visitor's email app. **It does not send automatically**; the visitor must review and send it. Visitors without a configured email app can use **Copy brief** to paste the details into webmail, or use the direct email link beside the form. No backend stores or receives submissions. Test the draft on a real device before launch, and see [PRD.md](PRD.md#9-launch-dependencies-and-open-decisions) for other launch decisions.

## Tests

```sh
node --test tests/*.test.js
```

These run with Node's built-in test runner; no packages need installing.

## Deploy to Vercel

This is a static website: there is no framework or build step. The repository includes `vercel.json` for clean URLs and basic response headers.

1. In Vercel, choose **Add New → Project** and import `annabethabadam-glitch/ALL-IN-ONE-Translation` from GitHub. Connect/authorize the GitHub repository in Vercel if prompted.
2. Use **Other** as the framework preset, root directory `./`, and leave the build command and output directory at their default/empty values. Deploy.
3. The work is on branch `arena/9410257a-all-in-one-translation`. To make it the production version with Vercel's default `main` production branch, merge the GitHub pull request first. A linked Vercel project should then redeploy from `main`. Branch builds may appear as Vercel Preview deployments if Git integration is enabled.
4. Open the Vercel URL and test navigation, mobile layout, the form's email draft and Copy brief fallback. For a custom domain, add it in Vercel project settings.

A `mailto:` draft needs the visitor's email app; deploying to Vercel does not turn the form into a server-side submission.
