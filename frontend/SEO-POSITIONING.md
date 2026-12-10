# Current SEO positioning and implementation

Update prepared 10 December 2026: investor calls to action now lead to the Professional Investor Pilot PDF request at `/professional-investors/pilot`. A three-field form replaces the former investor enquiry screen, and the old `/professional-investors/enquire` URL redirects to it. The new form route stays `noindex, follow` and outside the sitemap. Both guide links and generated HTML point to the PDF request. The backend sends the supplied PDF with a welcome email and stores request/delivery records. This replaces the earlier enquiry CTA and form journey described in the historical sections below. Deployment requires the companion backend change, its new database migration and existing Resend configuration; local checks do not establish publication or inbox delivery.

Documentation consolidated on 16 November 2026. Audience/content work was prepared on 2 November and analytics work on 3 November. This guide consolidates the earlier October stage reports. Use it with [deployment instructions](SEO-DEPLOYMENT.md) and [measurement configuration](ANALYTICS.md).

## Working copy and publication status

Use this frontend for current SEO work in the workspace: `seo-review/gtt-website-redesign/frontend/`. Its checked-out commit before this documentation cleanup was `cfb742d` (3 November). The workspace-level `gtt-website-redesign/` is an older checkout; its FAQ still contains an obsolete fee schedule. `seo-review/GTT-Landing-Page/` is a separate legacy frontend, not the source of the redesign's audience pages.

On 16 November, public reads of the investor page showed the newer strategy-assessment wording and supporting guide links. A browser check of the FAQ's expanded fee answer confirmed that it directs readers to the investor page instead of quoting the old fees. The live investor fee table and default calculator agreed with the newer shared fee terms. These observations establish the wording checked, not the production repository, branch, commit, complete deployment status or Google indexing status.

The owner authorised direct pushes of the reviewed changes to GitHub `main` on 16 November 2026, superseding the earlier local-only hold. Production deployment, hosting redirects and account-side measurement still require the checks in [the deployment handover](SEO-DEPLOYMENT.md).

## Company message

Green Turtle Trades is an Edinburgh company developing an alternative investment platform for UK professional clients and copy trading technology for independent traders. The proposed service connects reviewed trading strategies with investor allocations through the designated broker. Trader onboarding and prospective professional-client discussions are open; the investment platform is not yet available. Confirm any change to that status before changing the public description.

GTT provides trader verification, trade filters, allocation calculations and reporting technology. Client capital and execution sit with the designated broker; investment management and client assessment are intended to sit with the regulated host. Final responsibilities depend on the actual agreements. Verification, applications and enquiries do not establish suitability, selection, funding or future returns. Analytics and the virtual competition remain separate supporting products.

## Page responsibilities

| URL | Audience and purpose |
| --- | --- |
| `/` | Edinburgh company identity and entry points for professional investors and independent traders. |
| `/professional-investors` | Proposed alternative investment platform for UK professional clients: evidence, mandate journey, parties, risks, fees and enquiries. |
| `/alternative-investment-platform` | Explain the proposed alternative investment management process: strategy evidence, capacity, allocations, broker execution and host responsibilities. |
| `/traders` | Copy trading for independent MT4/MT5 traders: record review, approved source accounts, remuneration and applications. |
| `/copy-trading-platform` | Explain source connections, trade filters, allocation calculations, execution and trader approval. |
| `/professional-clients` | Explain client categories and assessment, referencing FCA Handbook COBS 3.5. |
| `/trader-verification-guide` | Professional-investor strategy due diligence: provenance, risk, execution, operations, mandate questions, proposed monitoring and an original checklist. The URL also supports traders preparing records. |
| `/methodology` | Technical definitions, data labels and separate virtual-competition calculations supporting the diligence guide. |

The proposed investment service is for UK professional clients only. Trader onboarding is a separate process from investor categorisation. The platform is not yet available; trader onboarding and prospective professional client discussions are open.

GTT provides technology and trader review. Client capital and execution sit with the designated broker; investment management is intended to sit with the regulated host. Do not infer an account count, separate execution accounts for each investor, live investment availability or guaranteed allocations from the marketing descriptions.

## Shared sources

FinTech Scotland update, 18 November 2026: the company's [community profile](https://www.fintechscotland.com/fintech/green-turtle-trades/) links back to the canonical GTT website. Its URL is included in Organization `sameAs` in initial and runtime structured data. `companyProfile.community` supplies the footer image link, descriptive image alt text, generated HTML profile link and supplementary company summary. The footer uses FinTech Scotland's unmodified [official white logo](https://www.fintechscotland.com/wp-content/themes/UD-Fintech/images/logo/fts-logo--white.svg), stored locally. The production build, 34-route SEO/HTTP checks and desktop/mobile footer checks passed. Production deployment and Google indexing remain unverified. The profile is a community listing, with no ranking or investment-service endorsement claim.

- `seo.config.json`: titles, descriptions, company schema, audiences, availability, indexable URLs and AI-summary inputs.
- `page-copy.json`: primary-page introductions and audience resource sections. React and generated route HTML read the same new resource content.
- `seo-content.json`: guide articles and FAQs, shared by React, generated HTML and FAQ schema.
- `src/components/marketing/AudienceResources.tsx`: existing-style guide cards with native internal links.
- `fee-terms.json`: management fee, marginal performance-fee bands, trader shares and calculator assumptions. Both fee tables and calculators read this file.

Guide content can include semantic `checklist` items, a publisher link and a real `updatedAt` date. The guide renderer and HTML generator consume these same values, and initial/runtime WebPage schema uses the same modification date. Dates reflect an actual content update, not an automatic freshness claim.

The initial homepage, route HTML, sitemap and `llms.txt` are generated or aligned with these sources. Keep the complete build output when deploying. Include the new component as well as modified files in any future commit.

## Current fee model and the old FAQ

The shared fee configuration and the live investor page checked on 16 November show a proposed 0.75% annual management fee on the investor's total platform capital. Marginal performance rates are 10% above the hurdle up to 5% return, 12.5% on the 5%–10% slice, 15% on the 10%–15% slice, and 20% above 15%. These are rates before VAT. Eligibility also depends on the individual high-water mark.

The old workspace checkout's general FAQ states 1.25% annual management and a flat 20% performance fee. That is obsolete copy, not a second current commercial model. The newer and live FAQ instead refers to the Professional Investors page for the proposed fees, bands, hurdle, high-water mark and minimum allocation. Keep that reference approach to avoid another separately maintained numerical schedule.

These remain proposed commercial terms subject to the host agreement. The website's VAT statement is not an independently verified tax determination. The 3.7% illustration hurdle is an editable assumption, not a confirmed current risk-free rate or final contractual benchmark. Confirm the benchmark, calculation period, fixing/reset method and applicable VAT treatment for the final arrangement.

## Implementation retained from the October work

- Initial homepage and generated route metadata, runtime metadata and company schema use aligned sources. Runtime schema replaces the initial graph through `gtt-structured-data`; the unsupported site-search action was removed.
- Legacy company/commercial articles, About copy and relevant previews were aligned with the professional-client proposition and development status. The earlier restriction against visible-copy changes was superseded by the authorised copy work. Shared article content now feeds visible pages, generated content and matching FAQ schema.
- Marketing navigation uses native links. The investor and trader journeys have audience-specific guide links. Private/application/enquiry routes are excluded from public sitemap discovery and carry their configured indexing rules.
- `scripts/serve-seo.cjs` provides generated route responses, permanent alias/trailing-slash redirects, query preservation, genuine missing-page status codes, private-route indexing headers and a preview opt-out. Production must actually use that server or equivalent host rules; `_redirects` alone is not proof.
- Admin, analytics, settings and EA code was deferred to reduce the initial bundle. Historical build-size measurements in the URL audit are not measured production Core Web Vitals.
- Organization identity uses the company name, canonical domain and verified profile links. The Edinburgh Reporter competition article is coverage, not investment-service endorsement. Supplementary `llms.txt` content is generated from company facts; it does not control external AI answers.

Keep `https://greenturtletraders.co.uk` as the canonical domain unless a separately planned migration is justified. Maintain the established audience URLs. Overlapping local repositories are not themselves public duplicate content. Verify actual public origins, redirects and preview indexing before concluding there is a duplicate-site problem.

For Google's AI Overviews and AI Mode, normal SEO fundamentals apply; no special AI text file or schema is required. Prioritise crawlable useful text, internal links and structured data consistent with visible content. See [Google's AI search guidance](https://developers.google.com/search/docs/appearance/ai-features). Do not treat search appearances in the supplied audit as verified demand, a ranking baseline or proof of indexing.

## Validation

The 2 November production build and existing SEO/HTTP checks passed for 34 configured routes. Browser checks covered direct visits, initial/runtime metadata, a single schema graph, investor-to-guide navigation, trader-to-guide navigation, footer links and 1440px/390px layouts. Primary-page evidence summaries and resource links were also checked in generated HTML. The absent local backend prevented authenticated account-flow verification. Earlier October reports counted 59 routes across two repositories; that is a historical combined count, not this frontend's current route count.

The existing fee-calculator suite passed again on 16 November. The public calculator's default £250,000/10%/3.7%/no-prior-loss example showed £1,875 management, £1,887.50 performance fees and £21,237.50 investor gain after both fees, before VAT and tax. This checks the simplified illustration, not billing, quarterly settlement or final contract approval.

Later on 16 November, Search Console investigations found missing browser redirect mappings for `/traders-leaderboard` and `/about-us`. Those mappings were corrected locally. A fresh production build and the full SEO/HTTP suite then passed, including 34-route metadata checks and new checks that browser aliases agree with server targets and canonicals. The existing large-chunk build warning remains. The analytics suite was not rerun for this routing change. Production server redirects remain a separate pending hosting action; see [the deployment handover](SEO-DEPLOYMENT.md#remaining-account-and-hosting-work). The earlier local-only hold was superseded by the owner’s explicit GitHub push instruction.

The subsequent “Crawled — currently not indexed” review improved six existing guides, added contextual links and trader resource cards, and aligned Contact's initial/visible company information and audience routes through `page-copy.json`. A new production build and SEO/HTTP run passed, including generated-text/link and FAQ-schema checks. Browser checks covered all eight affected pages at desktop/mobile widths and the Contact → Traders → guide journey. No horizontal overflow or page execution error was observed. The missing local backend prevented submission/authentication verification; no forms were submitted. These updates improve the content and navigation but do not establish why Google excluded a page or guarantee indexing. The old company alias still awaits the prepared server redirect, and the XML sitemap is retained for discovery.

## Investor visibility improvements prepared on 16 November

The investor page now leads with independent trading strategies for UK professional investors and explains evidence, mandate decisions and intended monitoring. Shared content supplies the assessment cards in the page and generated HTML. The service journey uses proposed wording, and enquiry calls to action are native links to the existing noindex form. Final investment decisions remain with the intended manager; no separate-account, instant-change, live-catalogue or diversification promise has been added.

The existing `/trader-verification-guide` URL now contains the substantive trading-strategy due-diligence guide: 13 sections, 16 original checklist prompts, eight matching FAQs, a clearly hypothetical assessment example, publisher information and the genuine 16 November content date. It distinguishes present application/discussion availability from the proposed framework and makes no claim that a named manager or strategy has passed every check. It retains links and instructions for traders preparing records. The investor page, structure guide, footer and generated company summary point to it. It is not a reproduced AIMA questionnaire or an external audit certificate.

The final local production build and full SEO/HTTP suite passed for all 34 configured routes, including checklist/assessment text, links, metadata, FAQ parity and schema dates. Calculator and Analytics suites also passed. Browser checks at 1440px and 390px confirmed investor → guide → investor → enquiry navigation, the guide's 16 checklist entries, one schema graph, canonical URLs, dateModified, no horizontal overflow, the unchanged default fee illustration and the enquiry form's noindex setting. Guide navigation settled at the top after the existing smooth-scroll behavior. No page execution error or form submission occurred; config/account-state requests still failed against the absent local backend. The existing large-bundle build warning remains.

Following the user's USP discussion, the three assessment cards were replaced by six proposed-benefit cards directly below the hero and before the evidence guides: one coordinated route, evidence before selection, one platform management fee, defined allocation choices, oversight against the strategy, and a clearer portfolio view. The fee card explicitly states that performance fees, trading costs and applicable VAT are separate. Rates and calculation logic are unchanged. The wording remains proposed and does not promise one legal contract, seamless bespoke PAMM weights or live continuous monitoring.

The USP section uses the existing three-column/two-row desktop grid and a single column on mobile, with a subtle highlight for the fee card. Its shared note is included in generated HTML and checked by the SEO suite. A new build, complete SEO/HTTP suite and calculator suite passed. Browser checks confirmed all six cards, their placement, no overflow at 1440px/390px and the unchanged default fee result. Section previews are saved in `output/playwright/investor-usps-desktop.png` and `investor-usps-mobile.png` at workspace level. These previews record the local review before the owner authorised the GitHub push.

The twenty-phrase map, competitor research, unsent outreach drafts and supplied Analytics snapshots are maintained in separate working notes rather than this public source repository. They do not establish measured keyword demand, rankings, qualified enquiries or earned coverage. Production checks and account-side measurement remain outstanding; see [deployment](SEO-DEPLOYMENT.md) and [measurement](ANALYTICS.md).

The trader resource cards and investor benefit cards share `useCardReveal.ts`: each card reveals once as it enters view, icons animate briefly and hover adds a small lift. Text is present and readable by default, reduced-motion preferences disable movement, and informational investor cards do not gain artificial keyboard stops. Desktop/mobile browser checks verified six one-time reveals per section, preserved wording and fee notes, no overflow, reduced-motion behavior and existing trader keyboard navigation. The broader page-shortening experiment was reverted; this release retains the original detailed layout.

```sh
npm run build
npm run check:seo
npm run check:calculator
npm run check:analytics
```

After publication, inspect the audience and guide URLs in Search Console and measure relevant non-brand impressions, visits and enquiries. This change establishes content targets; it does not establish rankings or measured search demand.

## Audience review and future publishing

The 2 November review checked the investor and trader journeys against the original goal of clearer non-brand search positioning. The homepage introduces the Edinburgh company and both audiences; the investor page and alternative investment guide cover the proposed investment process; the trader page and copying guide cover source accounts, review and remuneration. Supporting verification guides link directly into those journeys, while analytics and the virtual competition remain separate products. This is a specialist trading-strategy proposition, not a claim to offer every category of alternative asset or to act as the investment manager.

The homepage search description now specifies trader onboarding rather than general onboarding. Its two explainer links retain the original stacked text-link styling at the user’s preference. The main audience calls to action use native links, and commercial guide calls to action use local paths so previews stay within the same version of the site. The general FAQ describes the intended host arrangement without presenting it as an established live service. No public ranking improvement has been measured by this local review.

## Trader fee-share illustration

Both fee sections include calculators as a third accordion row beneath the hurdle and high-water-mark explanations. The trader version has allocation and return inputs, one main fee-share result, and visible fixed hurdle/loss assumptions. The investor version retains all four controls and a full fee/return breakdown. Deep links open the relevant accordion; closing it preserves the current scenario. `fee-terms.json` supplies its management fee, marginal performance bands and trader shares, as well as both public fee tables. The 3.7% default hurdle is an editable planning example, not a live reference rate or final contractual benchmark.

Following the user’s fee clarification on 2 November 2026, management fees apply separately to total investor capital on the platform. Performance fees use eligible trading gains before the management fee, above the greater of the assumed hurdle and prior-loss recovery threshold. Only the final investor result deducts both charges, once each. The investor UI assumes the entered overall return applies across the full example platform balance. The calculation also supports different total platform capital and strategy allocations; tests verify that changing total platform capital changes only the management charge and final investor result, not the strategy’s performance fee or trader share. It assumes constant capital, one year-end calculation and returns after trading costs but before either charge. It excludes VAT, tax, intra-year return paths, quarterly provisional payments, retention and later reconciliation. It is not billing software or a payment forecast. Numerical checks cover boundaries and loss recovery, and final remuneration remains subject to agreement.

## Remaining priorities

Establish Search Console and enquiry baselines, identify the exact deployed source and host configuration, and pursue relevant independent coverage. Recheck the historical DNS/TLS and redirect observations before treating them as current faults. Search rankings, keyword demand, selected canonicals, production performance and account-side Analytics configuration have not been established by this documentation review. Follow the [deployment handover](SEO-DEPLOYMENT.md) and [measurement configuration](ANALYTICS.md).

Public pages checked on 16 November: [investors](https://greenturtletraders.co.uk/professional-investors), [FAQ](https://greenturtletraders.co.uk/faqs), [methodology](https://greenturtletraders.co.uk/methodology), and [traders](https://greenturtletraders.co.uk/traders).
