# Raguram Sundaravadivel — portfolio v3 — human copy and SEO

This is a static, dependency-free portfolio built with HTML, CSS and JavaScript. No Node.js server, CDN, npm installation, paid animation library or build step is required.

## Preview locally

Extract this ZIP, open the `site` folder, and open `index.html` in Chrome or Edge. For a local HTTP preview, use:

```bash
python -m http.server 8080
```

Run the command inside the `site` folder, then open http://localhost:8080.

The 4 aura themes (Ember, Storm, Void, Verdant) are stored locally in the visitor's browser. Motion can be paused and automatically respects the device’s reduced-motion setting. The original hero artwork is optimized as WebP, with native Canvas 3-D perspective particles and pointer-responsive motion layered over it. Project card visuals are illustrative, not production screenshots.

## 1. Connect the client enquiry form (required for submissions)

The original download did not have an Apps Script endpoint configured. This version also starts with a blank endpoint, so it won't falsely show a successful submission. Until connected, the form points visitors to Upwork.

1. Create a Google Sheet in the Google account that should receive enquiry emails, e.g. "Client enquiries".
2. Open **Extensions > Apps Script** in that sheet.
3. Paste the complete code from `apps-script/Code.gs` into the editor and save.
4. Choose and run the `setup` function. Approve the requested permissions. The sheet creates an "Enquiries" tab with headers and status dropdowns.
5. Select **Deploy > New deployment > Web app**. Execute as **Me**; access **Anyone**, so external website visitors can send an enquiry. Review the deployment and permissions.
6. Copy the web app URL ending in `/exec`.
7. Open **settings.js** and paste the URL into `FORM_ENDPOINT`. Add your verified LinkedIn URL to `LINKEDIN_URL` if you wish.
8. Test using a fresh browser window: submit a test enquiry and verify both the sheet entry and email notification. If the browser reports a connection problem, check the deployment access, URL, and Apps Script executions.

When changing the script, deploy a new version through **Deploy > Manage deployments > Edit > New version**. Test again.

## 2. Deploy to your personal domain

You can use Hostinger or another static hosting provider.

- In Hostinger, attach your domain to the hosting plan. In File Manager, open `public_html`.
- Upload the **contents** of the `site` folder (not the folder itself): `index.html`, `styles.css`, `app.js`, `settings.js`, `robots.txt`, `sitemap.xml`, and the entire `assets/` directory. Keep the paths unchanged. `apps-script/` and `SETUP.md` are setup resources, not required on the web server.
- Enable HTTPS and verify both the homepage and the enquiry flow.
- For GitHub Pages, upload the same deployable files to your repository root, enable Pages on the appropriate branch, set your custom domain and configure its DNS records according to the Pages screen.
- If you use a different domain, update the canonical URL, Open Graph, Twitter metadata, JSON-LD URLs, `robots.txt` sitemap URL and `sitemap.xml` URL to the final HTTPS domain.

## 3. Manage enquiries

New > Replied > Call booked > Proposal sent > Proposal approved > Agreement sent > Agreement signed > In build > Delivered

Use Lost or Not a fit to close an enquiry. Three other columns track agreement type, agreement status and the current client approval. Do not begin work until both sides have signed the appropriate agreement. The website doesn't collect signatures.

## 4. Before you go live

- Verify the exact registered company name (this version uses **Velthar Services Private Limited**, consistent with your previously stated name; check your incorporation documents).
- Confirm the three starting prices and estimated timelines, your availability, and the business claims. All prices are USD.
- Verify your current employer's outside-work and intellectual property rules, and don't use employer-owned code, data or equipment in side projects.
- Confirm that you have permission to mention the private client project.
- Validate your public GitHub and Upwork links, and add LinkedIn in `settings.js`.
- Replace the existing portrait with a current face-visible professional photo if desired, at `assets/portrait.jpg`. Actual portrait retained, not AI-edited.
- Real client testimonials can be added in `settings.js` with permission; none are fabricated.
- Review your own privacy notice, data retention and relevant terms before collecting live client data. Apps Script has a basic honeypot but isn't a hardened high-traffic spam-protection system.

The site is designed as your own brand using original energy artwork and broad anime/superhero-inspired effects, without franchise logos or character art.


## 5. Google Search launch checklist

This release includes natural client-facing copy, descriptive page title/description, a single H1, meaningful service headings, visible FAQs, canonical URL, Open Graph/Twitter metadata, Person/WebSite/WebPage/Service structured data, robots.txt and sitemap.xml. These provide an on-page and technical SEO foundation, not a ranking guarantee.

After the real domain is live:

1. Confirm the site is public, HTTPS returns 200, and both `/robots.txt` and `/sitemap.xml` are accessible at the domain root.
2. Add and verify the domain property in Google Search Console, following its verification instructions.
3. Submit the sitemap URL (`https://raguramsundaravadivel.in/sitemap.xml`) and use URL Inspection on the homepage to confirm crawlability and request indexing.
4. Test mobile experience and loading with PageSpeed Insights; review the rendered page with URL Inspection.
5. Monitor Search Console impressions, clicks, queries and indexing over time. Use actual query data to refine content rather than adding repeated keywords.
6. Link to the site from your verified LinkedIn, GitHub and Upwork profiles, and publish useful, original project case studies (with client permission) or engineering articles. Over time, dedicated service pages for AI workflow automation, document/RAG chatbots and SaaS development can target specific search intent.
7. Test your enquiry form on the production URL before promoting the site.

Google may choose its own search title/snippet, and indexing and rankings depend on Google, the competition, site quality, relevance and other factors. The offline HTML preview is not a hosted website and cannot be indexed. No keyword-volume or ranking claim is made without real Search Console data.

Official resources:
- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Sitemap submission: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
