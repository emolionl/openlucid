# Website (Hugo)

The project website, a plain static Hugo site with no external theme. Live at <https://openlucid.nl> (also reachable at <https://openlucid.web.app>).

The journey (`../docs/journey`) and the video scripts (`../promotion/video-scripts`) are mounted into the site by `hugo.toml`, so they are written once and read well both on GitHub and on the website. Links between Markdown files are turned into website links by `layouts/_default/_markup/render-link.html`.

## Preview

```bash
hugo server
```

Then open <http://localhost:1313>.

## Publish

Hosting is the Firebase project `openlucid`:

```bash
firebase deploy --only hosting:website
```

The deploy builds the site first with `node scripts/build-site.mjs` (the `predeploy` in `firebase.json`): Hugo, then the verification labels, then Hugo again.

### Verification labels on pages

Pages in the course and research sections, and pages with `verify: true` in their front matter, carry a label: red "Not yet verified", amber "Reviewed, with open points", green "Verified". They are reviewed in the console (user.openlucid.nl → Documents → Website pages → Review), which reads each page's text from `/review-pages.json`. At build time `scripts/build-site.mjs` reads the reviews from Firestore and computes each label with `assets/js/verification.js` against the text being built, into `data/verification.json` (not in git). So:

- a label only changes when the website is deployed again;
- when a reviewed page's text changes, its label goes back to red until someone reviews it again;
- a plain `hugo` build shows every page as "Not yet verified".

`review: draft` in a page's front matter hides it while it's being written or reviewed: the page stays reachable by its link, but gets `noindex` and is left out of the automatic lists, the course overview and the sitemap. Links written by hand in other pages still point to it.
