# Product Requirements Document — ALL IN ONE Translation

**Version:** 1.0  
**Status:** Portfolio and local brief builder implemented; direct inquiries pending a private contact channel
**Date:** 2026-11-30

## 1. Product overview

ALL IN ONE Translation is a responsive portfolio website for a translation-scouting and language-services offering. It presents one approachable place to explore the service, communicates the breadth of supported work, and helps visitors prepare a useful project brief. Direct inquiries are not active until a private contact channel is configured.

The stated service scope is **language pairs worldwide except Nigerian languages** and **translation-related work across every field**. The site should communicate this clearly without implying that every individual language pair, specialist, certification, or deadline is guaranteed before a brief is reviewed.

## 2. Goals and success measures

| Goal | Measure |
| --- | --- |
| Explain the offering quickly | A visitor can identify translation scouting, translation, localization, and review from the first screen and services section. |
| Set accurate expectations | The Nigerian-language exception is visible in the hero and FAQ; specialist/certified work is qualified. |
| Prepare useful project briefs | Visitors can organize their language pair, service, field, project details, and optional size/deadline, then copy the brief locally. No inquiry is sent. |
| Build trust without invented proof | No unverified client logos, testimonials, metrics, completed case studies, or certification claims. Example project types are labeled as examples. |
| Feel premium on modern phones | Layout, controls, and glass layers remain legible and usable on narrow mobile screens. |

## 3. Audience

- Businesses entering new markets with product, web, or marketing content.
- Individuals or organizations with documents in legal, health, finance, education, technical, creative, and other fields.
- Teams looking for help scouting suitable language professionals for a particular brief.

**Primary visitor task:** Understand whether the offering fits, then prepare a project brief to keep.
**Secondary visitor task:** Explore services, fields, example project types, process, and common questions.

## 4. Positioning and messaging

- **Brand:** ALL IN ONE Translation
- **Hero message:** “Your words, everywhere.”
- **Supporting promise:** Translation scouting and language support shaped around the brief, field, audience, and goals.
- **Scope language:** “Global language pairs*” with an adjacent “*Excluding Nigerian languages” note. FAQ repeats the restriction plainly.
- **Tone:** Clear, warm, thoughtful, confident but not overclaiming.
- **Avoid:** “Guaranteed,” “certified” as a blanket promise, fabricated client history, unsupported turnaround times, and vague claims of professional accreditations.

## 5. Information architecture

Single-page site with anchor navigation:

1. **Hero:** Positioning, primary CTA, immediate scope clarification, decorative translation-inspired glass composition.
2. **Services:** Translation scouting, translation, localization, review and refinement.
3. **Fields:** Representative industries; note that specialist and regulated requirements are assessed per project.
4. **Example project types:** Digital/product, documents/detail, and brand/story. Explicitly not presented as completed client work.
5. **Process:** Share a brief → assess fit → agree scope and proceed.
6. **About:** Brand philosophy and approach, not a fictional founder biography.
7. **FAQ:** Coverage, specialist work, certified work, and getting started.
8. **Project brief:** Source/target languages, service, field, optional word count and deadline, and project details. A local copy action reveals the prepared text for manual selection if clipboard access fails.
9. **Footer:** Navigation, brand, copyright.

## 6. Functional requirements

| ID | Requirement | Priority | Implementation |
| --- | --- | --- | --- |
| F-01 | Navigation anchors move to the relevant section. | Must | Implemented. |
| F-02 | Mobile menu opens, closes, and closes on selection, outside click, or Escape. | Must | Implemented with `aria-expanded`. |
| F-03 | Brief builder validates required language, service, and project-detail fields. | Must | Native HTML validation implemented. |
| F-04 | Builder creates a readable brief including language pair, service, field, optional size/deadline, and details. | Must | Implemented. |
| F-05 | The site must not imply it sends an inquiry. | Must | Form and copy explicitly say nothing is submitted or stored. |
| F-06 | Owner's contact address must not appear in current published page or JavaScript. | Must | Removed; direct contact is intentionally unavailable until a private channel exists. |
| F-07 | FAQ answers can expand/collapse without JavaScript. | Should | Implemented with native `details`. |
| F-08 | Site runs without third-party scripts, fonts, APIs, or a build step. | Should | Implemented as static HTML/CSS/JS. |
| F-09 | Visitors can copy the brief; if clipboard access is denied, they can manually select it. | Must | Generated brief stays visible in a read-only text area. |

## 7. Visual and interaction requirements

- **Direction:** Contemporary iPhone-inspired *Liquid Glass / glassmorphism* rather than a literal Apple UI copy. Use translucent surfaces, background blur, delicate inner highlights, soft borders, layered depth, luminous violet/lilac ambient gradients, and restrained rounded geometry.
- **Palette:** Pale off-white canvas, dark ink text, violet accents, and a darker contrast section for the fields and contact areas.
- **Typography:** System UI stack for a crisp native-device feel, large editorial headings, small uppercase section labels, generous spacing.
- **Hero visual:** A decorative sample translation interface. It must not be mistaken for a working translator.
- **Motion:** Gentle hover lift only; respect `prefers-reduced-motion`.
- **Responsive:** Desktop split layouts; stacked layouts on tablets/mobile; form fields stack on narrow screens; no horizontal overflow.
- **Accessibility:** Semantic landmarks, descriptive headings, visible focus indicators, skip link, labeled form controls, screen-reader status feedback, sufficient contrast, meaningful controls, and hidden decorative art.

## 8. Content and policy constraints

- Exclude Nigerian languages from service scope as requested. Do not imply a particular Nigerian language is supported.
- “Every field” describes the breadth of inquiries welcomed, not automatic authorization for regulated or certified work. Specific specialist or certified requirements are confirmed before accepting a project.
- Do not invent clients, portfolio outcomes, reviews, prices, guarantees, credentials, or team details.
- Do not include real customer documents or sensitive project examples without permission.
- The site does not transmit form data to a server or store submissions. Preparing a brief displays it locally and attempts to copy it; if clipboard access is blocked, the visitor can select and copy the displayed text. This is **not** a contact form.

## 9. Launch dependencies and open decisions

1. **Private contact channel — not configured.** The owner requested removal of their address from published website code. To receive inquiries without exposing it, choose a server-side form provider and configure its credentials and destination privately in the hosting environment. Add spam protection, validation, consent/privacy copy, and delivery tests before claiming inquiries work.
2. Confirm the final wording for the Nigerian-language exclusion and whether any other language restrictions apply.
3. Confirm real business contact details, location, social links, and any required legal/privacy pages before adding them.
4. Confirm whether certified/sworn translation is actually available and where; keep the current conditional FAQ until verified.
5. Replace illustrative example project types with permissioned case studies only if genuine work and outcomes can be shared.
6. If direct inquiries are wanted, implement a server-side form delivery service with a private destination and spam protection; update privacy disclosures and data-handling requirements.
7. An empty Vercel project exists for this site, but deployment is blocked until Vercel's GitHub integration is installed/authorized for the repository and connected to that project. Then deploy `main` and verify the resulting URL. A custom domain, analytics (if desired), and an original social-share image can follow. Do not claim the brief builder receives inquiries.

## 10. Acceptance criteria

- [x] Website name appears as ALL IN ONE Translation.
- [x] Translation scouting and related services are easy to find.
- [x] Broad field coverage and Nigerian-language exclusion are explicit.
- [x] Desktop, tablet, and phone layouts are accounted for.
- [x] Glass layers are readable, with browser blur fallback via translucent backgrounds.
- [x] Mobile navigation and form interactions work without a framework.
- [x] No fabricated credentials or completed-client case studies are presented.
- [x] Owner's contact address removed from current page, JavaScript, documentation, and tests.
- [x] Project brief includes service, optional word count and deadline, with a copy and manual-select fallback.
- [ ] Private contact channel implemented and tested before announcing that inquiries can be received.

## 11. Technical notes

The deliverable consists of `index.html`, `styles.css`, `script.js`, `favicon.svg`, `vercel.json`, and the Node tests in `tests/`. Run a static web server from the repository root (for example, `python3 -m http.server 8000 --bind 0.0.0.0`). No installation is required. Run checks with `node --test tests/*.test.js`. Vercel can import the GitHub repository as an **Other** static project without a build step. Browser support targets current Safari, Chrome, Firefox, and Edge; `backdrop-filter` is enhanced progressively.
