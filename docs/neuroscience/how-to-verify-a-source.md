---
title: "How to verify a source"
description: "How we check that a sentence on OpenLucid really says what its source says: find the original, read the full text, find the exact place, check the numbers, check we didn't make it stronger, check for retractions, and record what you did."
weight: 100
tldr:
  - "You check one sentence against one source at a time. The question is never \"is this page right?\" but \"does this source really say this sentence?\""
  - "Six steps: find the original, read the full text, find the exact place, check every number, check our wording isn't stronger than the source, check for retractions. Then record what you found, in the console."
  - "\"I couldn't get the full text\" is a valid result. It's recorded as such and never counts as verified."
---

> This page is how reviewers check the sources on OpenLucid. It goes through the same review as every other page: its label above says whether that has happened yet.

## Why we do this

A cited source is a promise to the reader: *if you look this up, you'll find it says what we say.* That promise breaks more easily than you'd think. A number gets rounded twice. "Associated with" becomes "causes". A summary of a summary gets cited as the original. And AI tools, which help write some of the text here, can produce sources that look perfect and don't exist, or exist but say something else.

So nothing on this site counts as verified because it *looks* well-sourced. It counts as verified when someone has opened the source and checked it, and has signed their name under what they checked.

## What you check: one claim at a time

A **claim** is one exact sentence from our page, plus the source that should back it. For example:

> Our page says: *"[a sentence from the page, copied word for word]"*
> Source: *Author et al. (year), Journal, with its DOI*

You judge only that pair. Not whether the whole page is good, not whether the topic is important, just: **does this source support this sentence, as written?**

There are four possible answers:

| Verdict | Use it when |
|---|---|
| **Supported** | The source says this, at least as strongly as we do, and you found where. |
| **Partly supported** | Part of the sentence is in the source and part isn't, or the source says something close but weaker or narrower. |
| **Not supported** | The source doesn't say this, says the opposite, or doesn't exist. |
| **Could not verify** | You couldn't get to the full text, or you can't judge it (for example, it needs expertise you don't have). This is an honest result, not a failure, and it never counts as verified. |

## The six steps

### 1. Find the original publication

Go to the source itself, not to a page *about* it. A news article, a blog, a review paper or a Wikipedia entry that mentions the study is not the study.

- If there's a **DOI** (it looks like `10.1093/...`), open `https://doi.org/` followed by the DOI. That always leads to the publisher's page for exactly that publication.
- No DOI? Search for the exact title in Google Scholar or the publisher's site, and check that the authors, year and journal match the citation.
- If the source can't be found at all, that's a result too: **Not supported**, with a note that the source couldn't be found.

### 2. Read the full text, not just the abstract

Abstracts simplify. The limitations, the exact numbers and the "but only in…" are usually in the full text.

Ways to get the full text legally:

- The publisher's page often has a free PDF ("Open access", "Free full text").
- [Unpaywall](https://unpaywall.org/) and Google Scholar's "All versions" find free copies the authors put online.
- A library (a school, university or public library) can often get it for you.
- You can email the author and ask; most researchers are happy to send their paper.

If you only got the abstract, say so: choose **Could not verify**, or note in your review that you only read the abstract. Never mark a claim supported from the abstract alone.

### 3. Find the exact place

Find the page, section, table or figure where the source says what our sentence says, and write it down (for example *"p. 1194, Table 2"* or *"Results, second paragraph"*). If you can't point to a place, you haven't found support yet.

Watch out for claims that the source itself only *cites* ("as shown by earlier work [12]"). Then the real source is reference 12, and that's what we should cite.

### 4. Check every number exactly

Compare each number in our sentence with the source: the value, the unit, what it was measured in (how many people, which group) and whether it's a mean, a median or a single case. "Most participants" in our text needs to match what the source counts as most; "about 20%" should round the source honestly.

### 5. Check that our wording isn't stronger than the source

This is the most common problem. Compare the strength of the words:

- *"is associated with"* or *"was linked to"* in the source doesn't support *"causes"* in our text;
- a result in **one small study** doesn't support *"research shows"*;
- a finding in **some** participants, **in a lab**, doesn't support a claim about everyone at home;
- *"may"* or *"suggests"* in the source doesn't support *"does"* or *"proves"*.

If our sentence is stronger, the verdict is **Partly supported** (or **Not supported**), and the note says how to fix the wording.

### 6. Check for retractions and corrections

Papers get corrected, and sometimes retracted.

- On the publisher's page, look for a notice: "Retracted", "Correction", "Erratum", "Expression of concern".
- Search the title in the [Retraction Watch database](https://retractiondatabase.org/).
- [PubPeer](https://pubpeer.com/) shows public discussion of a paper, including serious doubts raised after publication.

A retracted paper never supports a claim. A corrected one may, as long as you check the corrected version.

## Recording what you found

Reviews are recorded in the console at [user.openlucid.nl](https://user.openlucid.nl/). You need the **reviewer** role; an admin gives it to you and sets the name that appears on your reviews.

1. Go to **Documents**. Working documents are at the top; website pages (the course, research, the proposal) are under **Website pages**. Click **Review**.
2. Under **Claims and sources** you see every claim. If a cited sentence is missing, add it: copy the sentence **word for word** from the page, add the DOI (or a link) and the citation. The console warns you when the sentence isn't exactly in the text. The suggestions list offers sentences that already contain a link or DOI.
3. Check the claims, using the six steps above.
4. Under **Your review**:
   - write **what you checked**, for example *"claims 1–6 against their sources"*. This is shown on the label;
   - tick the steps you actually did;
   - for each claim you checked, choose the verdict, and fill in **where in the source** (page or section) and a short note when something needs fixing. Leave claims you didn't check on *Not checked*;
   - click **Sign off**.
5. Your review is saved with your name, the date, and the exact version of the text and of each claim you checked. It can't be edited afterwards; a newer review replaces it on the label.

What happens next:

- When every claim on a page is **supported** and a reviewer has signed off this version of the text, a reviewer can set the page to **Published**. Its label turns green with the next deploy of the website.
- If you found problems, the page stays amber or red, and your notes say what to fix. After the text is fixed, it needs a new review: a verdict is about one exact sentence, so when the sentence changes, the old verdict stops counting.
- When anything on the page changes later, the label goes back to "Not yet verified" by itself until someone checks it again. That's on purpose.

## Good habits

- **Check, don't trust.** Not the author, not an AI tool, not an earlier reviewer, and not yourself last month.
- **Write down where.** "p. 4, Figure 2" lets the next person check your check in a minute.
- **Say what you didn't do.** "Only read the abstract" or "couldn't judge the statistics" is useful information. A label that claims more than was checked is worse than no label.
- **Fix the sentence, not the verdict.** If the source is weaker than our text, the text should change.
