# SEO deployment handover

10 December 2026 update: deploy the investor pilot PDF backend change and run its Prisma generate/migrate steps before releasing the new frontend. See [backend setup](../backend/README.md). The PDF-request route is `/professional-investors/pilot`; `/professional-investors/enquire` redirects to it. Confirm the three-field form, the original PDF attachment and the welcome email on a controlled real submission after deployment. Earlier enquiry-form checks below are historical.

Updated 16 November 2026. Use with [current SEO positioning](SEO-POSITIONING.md) and [website measurement](ANALYTICS.md). This is the current redesign handover; the separate landing-page handover is a legacy reference.

Release authorisation: on 16 November 2026, the owner authorised pushing the reviewed updates directly to the respective GitHub repositories’ `main` branches. This supersedes the earlier local-only hold. A GitHub push does not by itself verify the production deployment, hosting redirects or Search Console results.

These changes are intended for this repository's frontend. Keep the separate landing-page repository separate; do not deploy it over the newer redesign merely because both use the same canonical domain.

## Known public status

Checks on 16 November found the newer investor wording, the corrected FAQ fee reference and the shared-model fee illustration publicly accessible. Publication was outside the original October/November local work, but the old statement that everything remains unpublished is no longer a current status claim. The exact production repository, branch, commit and start command still require confirmation from hosting settings. Verify that source before preparing a release; do not select the older workspace checkout because it has the same repository name.

Those public checks preceded this release’s investor headline, proposed benefits, expanded diligence guide and card animations. Verify the public response after deployment rather than treating the earlier public baseline as evidence that this release is live.

## Verify the commit

Include all required new files as well as modified tracked files. In particular, `seo.config.json`, `seo-content.json`, `page-copy.json`, `fee-terms.json`, `src/seo/NavigationLink.tsx`, `src/components/marketing/AudienceResources.tsx`, `src/components/marketing/useCardReveal.ts`, the fee-calculation implementation and files under `scripts/` are runtime/build inputs. Include the existing analytics implementation when preparing a release from the current branch. A commit using only `git commit -am` can omit required new files.

Generated `build/` output and `node_modules/` are ignored and should not be committed. The hosting build generates the production files.

## Reproduce the checks

From `frontend/`:

```sh
npm ci
npm run build
npm run check:seo
npm run check:calculator
npm run check:analytics
```

The original checks used Node 20.20.0 and fresh installs from the checked-in lockfile. After the local browser-alias fix on 16 November, a fresh production build and the full SEO/HTTP suite passed for the 34 configured routes, including browser/server alias and canonical consistency. The fee-calculator checks also passed on 16 November. The analytics suite was not rerun for the routing change. Run relevant checks for the final combined release being prepared.

Latest verification after the investor/guide improvements: production build, the complete 34-route SEO/HTTP suite, calculator suite and Analytics suite all passed. Desktop/mobile browser checks passed for the investor → guide → enquiry journey, matching canonicals and a single schema graph, guide checklist/date, preserved fee illustration and form noindex. The local backend was absent, so no authenticated or submission flow was verified and no form was submitted. The existing large-bundle warning remains.

The SEO checks compare initial and runtime schema in full, verify visible article/FAQ parity, and check generated AI summaries. HTTP tests start a temporary local server and exercise redirects, query preservation, route HTML, indexing headers, malformed paths and missing pages. No external service credentials are needed for these local checks. Follow [ANALYTICS.md](ANALYTICS.md) for browser verification that prevents test submissions and Google collection events.

## Railway frontend settings

Use the intended repository/branch and the `frontend` working directory. The build command is `npm ci && npm run build`. To adopt the included redirect-aware server, set the frontend start command explicitly to:

```sh
npm run start:seo
```

The server listens on Railway's `PORT`; `/health` returns 200. It serves the generated `build/` directory. It does not proxy or replace the backend API. Keep the production `VITE_API_BASE` and any existing competition/payment configuration. The API helper otherwise defaults to localhost, which is for local development.

The professional investor page is visible by default in the redesign. Check that a production environment variable is not setting `VITE_INVESTOR_PAGE_LIVE=false` if you intend to publish it. Preserve the intended product feature settings rather than enabling unfinished products for SEO.

For the primary public deployment, leave `SEO_NOINDEX` unset or set it to `false`. Set `SEO_NOINDEX=true` only when intentionally preventing a preview deployment from being indexed. This flag controls HTTP indexing headers in the included server; it does not change an unrelated hosting server.

If retaining a different production static server, implement equivalent alias/direct-index/trailing-slash redirects and genuine 404 responses there. A `_redirects` file alone does not establish that Railway's chosen server applies those rules.

## Verify after deployment

- Check `/`, `/traders`, `/professional-investors`, `/about` and `/green-turtle-trades` for the revised wording and matching initial metadata.
- Check the investor headline, six proposed-benefit cards directly below it and native enquiry links. Check the trader resources and investor benefits for one-time scroll reveals, working links and a static reduced-motion presentation. Confirm the management-fee card visibly states that performance fees, trading costs and applicable VAT are separate. Verify `/trader-verification-guide` has the expanded diligence content, 16 checklist prompts, publisher/update information, matching FAQ/schema and internal links from investor/structure/footer content. Confirm the `dateModified` reflects the actual prepared update and no unsupported completed-review claim has appeared.
- Check `/trader-marketplace`, `/investor-capital-for-traders`, `/prop-firm-alternative`, `/trading-analytics`, `/verified-traders` and `/trading-risk-management` for the revised distinct guide content and contextual links. Confirm Traders links into the application/evaluation guides and that Contact shows current company details, development status and audience links in both initial and rendered content.
- Expand `/faqs` → “What are the fees?” and confirm it refers to the current investor fee page. It must not restore the old 1.25% management / flat 20% performance schedule. Check the visible investor/trader tables and calculators against `fee-terms.json`, including the hurdle and high-water-mark explanations.
- Check `/investors`, `/for-traders`, `/traders/` and `/traders/index.html`: permanent redirects should reach the intended canonical route and preserve query parameters.
- Include `/what-is-green-turtle-trades`, `/green-turtle-traders`, `/traders-leaderboard` and the three old competition slugs in the alias checks. Their source URLs are intentionally consolidated and should not be made separate indexable pages.
- Check a missing URL returns 404; verify `/llms.txt`, `/sitemap.xml`, styles and JavaScript still return the correct content types.
- Verify the public homepage has no `noindex` directive. Confirm that private/enquiry/application routes retain their intended indexing rules.
- Submit the sitemap and inspect the main audience URLs in Search Console after publication. External search/AI summaries need recrawling; local passing checks are not proof that external systems have updated.
- Verify consent-controlled Analytics and the intended enquiry key events separately from Search Console. Account-side configuration is not proved by shipping the website code.

The 28 October URL audit recorded a non-resolving `www` hostname and a `turtletrades.co.uk` apex TLS error. Recheck before diagnosing current DNS/TLS faults; they are separate hosting tasks, not frontend SEO changes. Preserve the competition subdomain.

## Remaining account and hosting work

The earlier public checks found three competition aliases, `/traders-leaderboard`, `/green-turtle-traders` and `/what-is-green-turtle-trades` returning homepage HTML rather than the intended HTTP redirects. The existing `public/_redirects` rules and `start:seo` server pass local checks; confirm the actual frontend service applies them. The HTTP homepage already redirects to HTTPS.

Keep `/traders/apply` and `/professional-investors/pilot` intentionally noindex. Inspect the canonical destinations and updated guides in Search Console, check sitemap processing and capture a dated UK/non-brand baseline. Verify the existing enquiry/application events and key-event settings against actual successful submissions. Working research notes, outreach drafts and supplied Analytics snapshots are maintained separately from this public source repository.
