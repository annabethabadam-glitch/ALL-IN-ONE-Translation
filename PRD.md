# Product Requirements Document — ALL IN ONE Translation

**Version:** 1.0  
**Status:** Initial portfolio website implemented; public contact address configured (email-app flow requires device testing)  
**Date:** 2026-11-30

## 1. Product overview

ALL IN ONE Translation is a responsive portfolio and lead-generation website for a translation-scouting and language-services offering. It presents one approachable place to start a translation project, communicates the breadth of supported work, and helps visitors prepare a useful project brief.

The stated service scope is **language pairs worldwide except Nigerian languages** and **translation-related work across every field**. The site should communicate this clearly without implying that every individual language pair, specialist, certification, or deadline is guaranteed before a brief is reviewed.

## 2. Goals and success measures

| Goal | Measure |
| --- | --- |
| Explain the offering quickly | A visitor can identify translation scouting, translation, localization, and review from the first screen and services section. |
| Set accurate expectations | The Nigerian-language exception is visible in the hero and FAQ; specialist/certified work is qualified. |
| Generate relevant inquiries | Visitors provide their language pair, service, field, project details, and optional size/deadline. The email draft includes these fields, with a copy-to-webmail fallback. |
| Build trust without invented proof | No unverified client logos, testimonials, metrics, completed case studies, or certification claims. Example project types are labeled as examples. |
| Feel premium on modern phones | Layout, controls, and glass layers remain legible and usable on narrow mobile screens. |

## 3. Audience

- Businesses entering new markets with product, web, or marketing content.
- Individuals or organizations with documents in legal, health, finance, education, technical, creative, and other fields.
- Teams looking for help scouting suitable language professionals for a particular brief.

**Primary visitor task:** Understand whether the offering fits, then describe a project.  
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
8. **Project brief:** Name, email, source/target languages, service, field, optional word count and deadline, and project details. Email-draft and copy actions.
9. **Footer:** Navigation, brand, copyright.

## 6. Functional requirements

| ID | Requirement | Priority | Implementation |
| --- | --- | --- | --- |
| F-01 | Navigation anchors move to the relevant section. | Must | Implemented. |
| F-02 | Mobile menu opens, closes, and closes on selection, outside click, or Escape. | Must | Implemented with `aria-expanded`. |
| F-03 | Form validates required fields and email format. | Must | Native HTML validation implemented. |
| F-04 | Form builds a readable project brief including language pair, service, field, optional size/deadline, and details. | Must | Implemented. |
| F-05 | Inquiry mechanism must not claim to send data automatically. | Must | Form states it opens an email draft, which the visitor must send; direct email links provide a fallback. |
| F-06 | Form opens an email draft addressed to the owner's public inbox with prefilled subject and body. | Must for launch | `CONTACT_EMAIL` is set to `annabethabadam@gmail.com` in `script.js`. Mailto depends on the visitor's email app. |
| F-07 | FAQ answers can expand/collapse without JavaScript. | Should | Implemented with native `details`. |
| F-08 | Site runs without third-party scripts, fonts, APIs, or a build step. | Should | Implemented as static HTML/CSS/JS. |
| F-09 | Visitors without a configured email app can copy the completed brief for webmail. | Must | Copy action uses the Clipboard API with a fallback and the same required-field validation. |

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
- The site does not transmit form data to a server or store submissions. Submitting the brief opens a draft in the visitor's configured email app; the visitor must send it. If their device has no configured email app, they can copy the completed brief for webmail or use the visible email link. Clipboard access may be blocked by browser permissions.

## 9. Launch dependencies and open decisions

1. **Public inquiry email — configured.** The owner supplied `annabethabadam@gmail.com`. Test the project brief on a real device with an email app configured, and confirm that the recipient, subject, and body populate correctly. Email is not sent automatically.
2. Confirm the final wording for the Nigerian-language exclusion and whether any other language restrictions apply.
3. Confirm real business contact details, location, social links, and any required legal/privacy pages before adding them.
4. Confirm whether certified/sworn translation is actually available and where; keep the current conditional FAQ until verified.
5. Replace illustrative example project types with permissioned case studies only if genuine work and outcomes can be shared.
6. Decide whether to add a production form service/backend instead of `mailto:` for reliable delivery and spam protection. If so, add privacy disclosures and data-handling requirements.
7. Import the GitHub repository into Vercel, merge the site branch to the production branch (`main`) when approved, and verify the resulting deployment URL. A custom domain, analytics (if desired), and an original social-share image can follow.

## 10. Acceptance criteria

- [x] Website name appears as ALL IN ONE Translation.
- [x] Translation scouting and related services are easy to find.
- [x] Broad field coverage and Nigerian-language exclusion are explicit.
- [x] Desktop, tablet, and phone layouts are accounted for.
- [x] Glass layers are readable, with browser blur fallback via translucent backgrounds.
- [x] Mobile navigation and form interactions work without a framework.
- [x] No fabricated credentials or completed-client case studies are presented.
- [x] Public contact address configured in the email-draft flow and visible as a direct link.
- [x] Project brief includes service, optional word count and deadline, and a copy-to-webmail fallback.
- [ ] Email-draft flow tested on a real device with an email app configured before announcing the site as ready to receive inquiries.

## 11. Technical notes

The deliverable consists of `index.html`, `styles.css`, `script.js`, `favicon.svg`, `vercel.json`, and the Node tests in `tests/`. Run a static web server from the repository root (for example, `python3 -m http.server 8000 --bind 0.0.0.0`). No installation is required. Run checks with `node --test tests/*.test.js`. Vercel can import the GitHub repository as an **Other** static project without a build step. Browser support targets current Safari, Chrome, Firefox, and Edge; `backdrop-filter` is enhanced progressively.
