# Plan: researchers verify our pages and games

Status: plan, 3 December 2026. Nothing below is built yet.

## Goal

Every claim on OpenLucid that rests on research carries a label: "Not yet verified" until a person checks it, and "Verified by …" once the researcher behind the study, or another expert, has confirmed it. A researcher gets a link, signs in with ORCID, sees only the claims about their work, and says "correct", "needs a change" or "I can't judge this", with a comment. Davor approves before anything shows publicly.

## What already exists

- **Console** (Vue, `website/console`, user.openlucid.nl): sign-in with Google or an email link; roles `admin`, `researcher`, `reviewer`, `client`, `respondent`, set only by an admin.
- **Review data** (`website/firestore.rules`, `assets/js/verification.js`):
  - `reviews/{contentId}` holds one item under review: a `/d/` document or a website page;
  - `.../claims/{claimId}` holds one exact sentence on our page plus its source (DOI, citation);
  - `.../humanReviews/{id}` holds one person's verdicts per claim, append-only, signed with a display name that only an admin can set (no self-chosen names).
- **Labels:** red "Not yet verified", amber "Reviewed, with open points", green "Verified". For Hugo pages they are computed at build time (`scripts/build-site.mjs`). A label falls back to red when the text changes.

## What's missing

1. **Games are not in the system.** The review system knows `/d/` documents and Hugo pages with `verify: true`, not static games such as the Dream Market stalls.
2. **Outside researchers can't take part.** Signing off needs the `reviewer` role in the console, which is a staff tool.
3. **No ORCID sign-in.** Firebase Auth has no built-in ORCID provider.
4. **Labels on static pages only change on redeploy.** Games should read the current state at runtime.

## Design

**Items.** Add a third kind, `item`, for parts of games and other static pages:
- each Dream Market stall is `item:dream-market:stall-tholey-combined-technique`;
- its claims are the sentences of the research card, each with its source (Stumbrys et al. 2012 with page, or the original study's DOI);
- the same item id is used in the stall's share link (`#stall-…`).

**Experts.** Add a role `expert`:
- an expert can only add an `expertReview` to the items they were invited for;
- an expert review starts as `pending`, and only an admin can set it to `approved`;
- only approved reviews count towards a label and show a name.

**ORCID sign-in.** Two options:
- (a) Firebase Identity Platform with ORCID as an OpenID Connect provider. ORCID supports OIDC. This needs the project upgraded to Identity Platform (free tier is far above our use).
- (b) A Cloud Function doing ORCID's OAuth flow and minting a Firebase custom token with the ORCID iD as a claim.
- Either way the shown name and ORCID iD come from ORCID, not typed by the person. Google and email links stay as a fallback for experts without ORCID; those reviews need admin approval of the name too.
- Needs: an ORCID developer client (free, registered by Davor at orcid.org/developer-tools with his own ORCID iD).

**Invites.** `invites/{token}` (admin-only) lists the item ids and, optionally, the expected ORCID iD:
- the link `openlucid.nl/review/?invite=<token>` opens a simple public review page;
- after sign-in it shows each claim, the source and three buttons plus a comment box;
- the token expires after use or after 60 days.

**Contacts.** Kept private:
- an admin-only collection `contacts`, or a local file outside git;
- only professional contact details published in the papers (corresponding-author email), plus where the person agreed to be listed;
- never shown on the site.

**Public display:**
- the stall's research card and the game page read `reviews/item:…` at runtime: "Not yet verified", or "Verified by T. Stumbrys (ORCID 0000-…), 12 Jan 2027", only for approved reviews and only with the expert's consent to show their name;
- the Hall of Fame entry for the same study shows the same badge.

**Feedback that says something is wrong:** goes to the console as an open point, and the label turns amber until the text is fixed and checked again.

## Phases

1. **Labels now (small).** "Not yet verified" on every stall card and game intro; register the stall claims as `item` reviews. No sign-in yet.
2. **Review page and expert role (medium).** Public `/review/` page, the `expert` role, `expertReviews` with `pending` and `approved`, Firestore rules, admin approval in the console. Sign-in with Google or an email link first.
3. **ORCID (medium).** ORCID developer client, then option (a) or (b), with the name and iD taken from ORCID.
4. **Invites and contacts (small).** Invite links from the console; a private contact list.
5. **Outreach (Davor).** First show Martin Dresler; then one researcher, Tadas Stumbrys (author of the review, which covers every stall); then the authors of the original studies, one at a time. Messages are written and sent by Davor.

## Decisions (3 December 2026)

- ORCID sign-in through a Cloud Function (option b): no Identity Platform upgrade.
- Davor creates his own ORCID iD and registers a free ORCID developer client.
- An expert's name is shown publicly only after an explicit yes for that review.

## Status (3 December 2026)

- Built and live: ORCID sign-in (`functions/orcid.js`, `/api/orcid/*`), `/api/verified`, `/review/` with a picture of each stall, Firestore rules for `expertReviews` (pending until an admin approves), and "Review this stall" links in the Dream Market.
- The function's service account needed the role Service Account Token Creator (granted on that service account only) to mint sign-in tokens.
- Tested end to end with Davor's own ORCID iD: one test review is saved as pending on the Tholey stall.
- Next: an approve/reject screen in the console.

## Ideas for later (Davor, 3 December 2026)

- **A researcher's own list.** When a researcher signs in, match their ORCID iD with the authors of our sources and show "Items that mention your work" (stalls, Hall of Fame entries, pages), plus everything else they want to review. This needs the authors' ORCID iDs stored with each source (from Crossref where available).
- **Several confirmations per claim.** Count every approved review ("Confirmed by 3 researchers"); any "needs a change" turns the label amber until the text is fixed and checked again.
- **The Hall of Fame as stories.** Each study is also a story of how the researchers did it, which could become a mini-game and later a short film, verified the same way.
- **Public proof, maybe much later.** Reviews are already append-only and signed with ORCID; if a public, tamper-evident record is ever needed, publish a hash of each approved review rather than building on a blockchain.
