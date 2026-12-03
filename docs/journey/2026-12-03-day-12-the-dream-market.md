---
title: "Day 12: The Dream Market, and researchers who can check our work"
date: 2026-12-03T13:00:00+01:00
description: "A card quiz about lucid-dream techniques became a 3D night market where studies land on the counter as books. Then the harder part: a way for the researchers behind those studies to sign in with ORCID and tell us whether we got it right."
weight: 19
outcome: "Built: The Dream Market (3D), research cards for 15 techniques, ORCID sign-in, a review page and an approval screen. Changed: \"doesn't work\" became \"not yet confirmed\""
tldr:
  - "The first version was a card quiz. It was boring, so it became a 3D night market: each stall is a lucid-dream technique, and its studies land on the counter as books."
  - "One study that found no effect doesn't prove a technique can't work. So red now means \"not yet confirmed\", not \"doesn't work\"."
  - "Every stall has a research card and its own link, so I can send it to the people who did the research."
  - "Researchers can now sign in with ORCID and mark each sentence correct, needs a change, or can't judge. Nothing shows until I approve it."
---

## From a quiz to a market

After reading the 2012 review of 35 lucid-dream studies by [Stumbrys, Erlacher, Schädlich and Schredl](https://doi.org/10.1016/j.concog.2012.07.003), I made a card game: read the clues about a technique, then guess the traffic-light colour the review gave it. It worked, but it was a quiz with a lot of reading. I wanted to play it, not read it.

So it became [The Dream Market](/games/dream-market/): a low-poly night market with fifteen stalls, one for each technique in the review. You walk up to a stall and say "Show me the studies", and the evidence lands on the counter as books:
- **one book is one study;**
- **the colour is the research group:** nine books in one colour look impressive until you notice they all come from the same lab;
- **a thin book** is a small or weakly reported study;
- **the mark on the spine:** ✓ found an effect, ○ found no effect, ? unclear.

Then you decide how strong the evidence is so far. The difference I wanted people to *see* is the one between MILD and Tholey's technique: MILD has the tallest tower, nine studies, all from one group; Tholey's has two books, from two independent groups.

## "Doesn't work" was the wrong word

My first version had a red light that said "tested, and it didn't work", and stall keepers who sounded like they were selling tricks. That was unfair. In science, failing to find an effect in one small study doesn't prove there is none: the study may have been too small, or the technique may work only for some people. The review itself says that hypnosis may depend on how easily someone can be hypnotised (p. 1470). Many of these researchers built a device and tested it themselves, which is how research often starts.

So the lights now say:
- **green:** supported in several studies;
- **yellow:** promising, needs more studies;
- **red:** not yet confirmed. *That doesn't mean it can't work.*

The ending isn't "nothing works" any more. It's a list of open questions, and one more question for the player: *which stall would you test next?* That's what citizen science and OpenLucid are for.

## A research card for every stall

Each stall has a short card: what they tried, what they found, and what we still don't know, with the pages in the review, the original studies, and newer studies since 2012 that are also in the [Hall of Fame](/halloffame/). Every card says honestly: *based on the summary in the review; we haven't read the original studies yet.* Some of those originals are journal articles; others are 1980s newsletters and theses that are very hard to find.

Every stall also has its own link, like `/games/dream-market/#stall-tholey-combined-technique`, which opens the game straight at that stall.

## Letting the researchers check it

This was the part I cared about most. A label that says "Not yet verified" is honest, but it only becomes useful if someone *can* verify. And the best people to check a summary of a study are the people who did it.

So researchers can now review a stall at [openlucid.nl/review](/review/):
- they see every sentence we wrote about their study, with its source and a picture of the stall;
- for each sentence they choose **correct**, **needs a change** or **I can't judge this**, and can say what it should say;
- to send it, they sign in with **ORCID**, the free iD most researchers already have, so a review can't come from someone pretending to be a professor; their name and iD come from ORCID, not from what they type;
- their name is shown only if they tick a box for that.

Every review arrives as pending. I read it in the console, fix what's wrong, and only then approve it.

Testing it found a real mistake in my own rule. My test review said "I can't judge this" for every sentence, and the stall still turned green: "Reviewed by an expert". Someone saying they can't judge hasn't confirmed anything. Now green needs at least one sentence marked correct and none marked as needing a change; any change request turns the label amber until the text is fixed.

## On using AI

The decisions here were mine: that the quiz had to become a 3D game, that we shouldn't call anyone's technique a failure, that every stall needs a reading and a link, and that the researchers themselves should be able to verify it with ORCID. The market as the setting came out of a conversation with Claude. Claude wrote the code for the game, the sign-in, the review page and the console screen, and checked every number on the stalls against the review page by page.

## What's next

- Asking the people behind the research to look at it, one at a time.
- A researcher who signs in should see every item that mentions their own work.
- Reading the original studies, so the cards stop saying "we haven't read the originals yet".
- Work on the PhD proposal continues alongside this.

## Where things stand

- `website/static/games/dream-market/`: the game, its claims (`claims.json`) and a picture of every stall.
- `website/functions/orcid.js`: ORCID sign-in and the public `/api/verified` label.
- `website/static/review/`: the review page. `website/console/src/views/ExpertReviews.vue`: approving reviews.
- `docs/plans/expert-verification.md`: the plan and what's built.
