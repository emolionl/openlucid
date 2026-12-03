# Ideas for later

Things we want to build or teach, but not yet. Add yours.

## Course and learning

- **Contact Detective (three.js game).** A 3D head with a headband. The player moves sensors, adds moisture, tightens the strap, and watches the live signal change: floating sensors catch the mains hum, two floating sensors look identical, a sensor that just touched skin drifts slowly, a good sensor shows alpha when the character closes its eyes. Teaches the lesson from [Day 1, part 2](journey/2026-11-01-day-01b-what-bad-contact-looks-like.md) by playing instead of reading.
- **A lesson on reading raw EEG data** built around `tools/analyze_raw_muse.py`: is it my code, or is it the skin?
- **TODO: a "Devices" page: which sleep EEG device can I buy?** Built on Table 1 of [Jafarzadeh Esfahani et al. (2024)](https://doi.org/10.1111/ejn.16227), pp. 953–956: about 30 devices in four groups (modular boards, headbands, ear EEG, patches), with channels, features, open source yes/no, sale status and price range in dollars. Show the paper's price ranges with the page, not our own guesses, and mark the date (prices and availability change; the table is from 2023/2024). Add what we know first-hand (Muse S, Traumschreiber TS2607) separately, clearly marked as our own experience. Link it from the menu and from course chapter 7b (choosing a device). Ties in with the "Pick the device" game idea below.
- **Game ideas from the reading (December 2026):**
  - *Is This a Dream?* piece 2 onward: a morning dream journal that feeds your own dream signs into the night scenes; MILD in the morning; the "traffic light" card game on the evidence for each technique (Stumbrys et al. 2012, Table 3, p. 1471). Leave drugs out.
  - *Good signal or bad?*: label 30-second epochs as usable or not, with the eegFloss/eegUsability classes; doubles as volunteer education.
  - *Spindle hunter*: mark sleep spindles on open data (MODA, Lacourse et al. 2020) and compare with experts, as in Warby et al. 2014.
  - *Pick the device*: scenarios built on the Devices page.
  - Later, with the Traumschreiber: "Can the device see your signal?" (left-right-left-right on the real EOG), and light or sound cues from its LED and speaker.

## App

- **Settling phase** before a night: wait for good contact and say which sensor is still settling.
- **Contact quality recorded all night**, shown in the morning report.
- **"Identical channels" warning** in the contact check.
- **Use the best sensors available.** The forehead sensors (AF7, AF8) carry what OpenLucid needs most (eye movements, the left-right signal); if the ear sensors stay poor during the night, carry on with the forehead and say so in the report.
- **Other headbands:** OpenBCI, ZMax, BrainBit, and the Muse S Athena (MS-03, different protocol).

## Review and verification

Steps 1 and 3 are built: claims, human reviews and labels for `/d/` documents (`website/assets/js/verification.js`, `reviews/` in `website/firestore.rules`), and for website pages, whose labels the build writes into the HTML (`website/scripts/build-site.mjs`; see `website/README.md`). Still to do:

- **TODO: the three Claude checks per claim (step 2).** A Cloud Function that runs three independent checks per claim (each gets only the claim and the source), records verdict, access, location, quoted passage, model and date, and verifies the quoted passage really occurs in the fetched text. Plus the Crossref retraction check, and a PDF upload for paywalled sources (Wiley and KNAW return 403). **Needs an Anthropic API key first:** create one in the Anthropic Console with a monthly spending cap, then `firebase functions:secrets:set ANTHROPIC_API_KEY --project openlucid`. Rough cost: about $0.15 per check, $0.45 per claim, so roughly $10–20 for the NWO draft. Each check the server writes must carry `claimKey` (from `claimKey()` in `verification.js`, the same function, not a copy), the document's `contentHash`, a `runId`, `checkedAt`, and a fixed agent number 1, 2 or 3; otherwise the logic rightly refuses to count it.
- **TODO: tutorial page "How to verify a source" (step 4):** find the original via the DOI, read the full text rather than the abstract, find the exact page, check numbers exactly, check the claim isn't stronger than the source, check for retractions, record the result. Verified with this same workflow.
- **TODO: verification appendix in PDF/Word export (step 5)**, as a fourth export toggle on `/d/`.

## Related work to read and cite

- An open-source watchOS app for targeted lucidity reactivation, *International Journal of Dream Research* (2024).
