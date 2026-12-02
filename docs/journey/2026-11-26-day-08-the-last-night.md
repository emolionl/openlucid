---
title: "Day 8: The Last Night, a game about one night in a sleep lab"
date: 2026-11-26T20:00:00+01:00
description: "A 3D prototype game in five acts: walk around a sleep lab, calibrate, learn the six signs of sleep, score a night yourself and become lucid in the last act. Plus what changed when every text had to match a source."
weight: 15
outcome: "Built: The Last Night, a five-act prototype game with a video mode. Changed: every text beside the 3D head now says only what our sources support"
tldr:
  - "The Last Night is a free browser game in five acts: from walking around a sleep lab to sending a signal from inside a lucid dream."
  - "You learn the six signs of sleep from the night technician, then score a night yourself, page by page."
  - "The hardest part wasn't the 3D. It was making every sentence in the game match a source."
  - "At the end, the game says plainly what is real and what isn't proven."
---

## Why a game

Reading how a night gets scored is dry: 30-second pages, rules, stage names. I understood it much better when I had to do it myself. The [Brain Atlas](/games/brain-atlas/) already showed that playing teaches something that reading doesn't. [Designing a game that actually teaches something](/research/game-design-and-engagement/) is the background to that.

So I wanted a game that goes through a whole night in a sleep lab, from the electrodes to the dream.

## What's in it

[The Last Night](/games/the-last-night/) is night 14 of 14 of a study. You are Alex, a volunteer. Ines is the night technician. Both are fictional, but the lab and the scoring follow how real sleep studies work.

1. **The lab.** Walk around and meet Ines. You see the headbox, the infrared camera and the screens.
2. **Calibration.** Before lights out, Ines checks the electrodes, until one of them goes dead.
3. **Ines trains you.** First, how a night gets scored: 30-second pages, one stage per page, and a hypnogram that draws itself. Then the six signs of sleep, on a 3D head with the electrodes on it. Then a full page with all channels. Her rule: ask the questions in a fixed order, and stop at the first yes.
4. **The night.** You take her chair and score the night yourself, page by page, until REM arrives and the 40 Hz stimulation goes on.
5. **Inside the dream.** Notice that you are dreaming, stay lucid, and send the eye signal the lab is waiting for: left-right-left-right.

There is also a video mode. It plays the six signs as a short explainer, with captions and a source on screen for every scene.

## What I learned building it

**The 3D was not the hard part. The texts were.** The first texts beside the 3D head said more than our sources support. They sounded good, but I couldn't point to where each claim came from. So I rewrote them until each sentence matched a source. The scoring intro now cites the eegFloss paper (Sikder et al., 2025, p. 3) and the AASM's FAQ on its scoring manual.

**A game mixes fiction and fact, so it has to say which is which.** At the end, a card says what's real:
- lucid dreamers have signalled with agreed eye movements in sleep labs since the early 1980s (LaBerge and colleagues, 1981);
- in 2021, Konkoly and colleagues had two-way exchanges with lucid dreamers in REM sleep;
- the 40 Hz stimulation comes from one small lab study (Voss and colleagues, 2014). It is **not** a proven method.

Things like text that changes when you look again, or rubbing your hands to stay in a dream, are what lucid dreamers report, with limited formal evidence.

**Simplified is fine, if you say it.** The scoring rules in the game are a summary of the AASM rules, for learning. The real manual has more detail. The hypnogram is an example, not a real night.

## On using AI

I designed the game, the acts and what each one should teach, and I played every version. Claude wrote the code and searched the sources with me. The same lesson as on Day 7 applies: a text that sounds right is not checked. The game is marked as a prototype.

## What still needs checking

- Some of the video's sources are Wikipedia pages. They are a starting point, not the original papers. I still have to read the originals behind them.
- Ines's line about electrode impedance in act 2 is dialogue. I still need to check it against a source.
- The game has not yet been checked by someone from a sleep lab.

## Where things stand

- `website/static/games/the-last-night/index.html`: the game, five acts, an acts menu, and a video mode (`#video`).
- The 3D head: *Infinite, 3D Head Scan* by Lee Perry-Smith, CC BY 3.0, credited in the game.
- The [games page](/games/) lists it as a prototype.
- Work on the PhD proposal continues alongside this.
