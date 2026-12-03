---
title: "Day 11: Is This a Dream?, a game and a 3 AM phone call"
date: 2026-12-03T20:00:00+01:00
description: "From reading a review of 35 lucid-dream studies to a small reality-check game in OpenLucid's own colours, a low-poly version of me, and a 20-second video with a joke in it."
weight: 18
outcome: "Built: the game Is This a Dream?, a low-poly avatar of me, and a 20-second explainer video. Read: Stumbrys et al. (2012) and Roskams & Popović (2016)"
tldr:
  - "Reading is hard for me; building is how I learn. So the rule is now: read a part, then build a piece of game from it, and every claim in the game has a source I've read."
  - "Is This a Dream? trains one habit: look at something, look away, look again. In dreams, clocks and text don't stay the same."
  - "A 2012 review of 35 studies says no technique reliably causes lucid dreams, but reality testing is one of the promising ones. The game says both."
  - "Every game gets a short video from now on. The first one is a 3 AM call."
---

## Reading, then building

I'll be honest: reading papers from start to end is hard for me. My mind keeps turning things into games. So instead of fighting that, I made it the rule. I read one part, and then I build one piece of a game from it. A piece is only allowed in the game if its source is something I have read.

Two papers this time:
- **[Stumbrys, Erlacher, Schädlich and Schredl (2012)](https://doi.org/10.1016/j.concog.2012.07.003)**, a systematic review of 35 studies on how to induce lucid dreams. It rates each technique like a traffic light: green, yellow or red (Table 3, p. 1471).
- **[Roskams and Popović (2016)](https://doi.org/10.1016/j.neuron.2016.10.045)**, about games where ordinary people do real neuroscience: Foldit, EyeWire and Mozak. *Mozak* is named after the Slavic word for brain (p. 662).

## The game

[Is This a Dream?](/games/is-this-a-dream/) has five nights in three places: a bedroom, a classroom and a sleep lab. Some nights are dreams, and some are real. You check things the way lucid dreamers do:
1. look at a clock, a sign, a light switch, the window, or your own hands;
2. look away;
3. look again.

In a dream, the clock jumps from 03:12 to 08:61, or a sign changes its letters, or your hand has six fingers. In a real room, a clock going from 06:58 to 06:59 is just a minute passing. Calling a real room a dream counts as a mistake too.

If you're right that you're dreaming, you send the signal sleep labs use: left, right, left, right with your eyes. In the game it's drawn as the gold zigzag from the OpenLucid logo.

The design is now our own style: low-poly rooms in OpenLucid's night blue, lavender and gold. On the first two nights, everything you can check glows softly, so new players know where to tap.

## What the research says, and what it doesn't

At the end, the game shows what's real:
- **Reality testing is green** in the review: it worked in several studies. One study found no effect (p. 1467).
- **No technique reliably causes lucid dreams**, and the studies were of low quality (p. 1456, p. 1466). Green also doesn't take study quality into account (p. 1471).
- **The specific checks** (clocks, text, hands) are what lucid dreamers report. The review doesn't test them one by one.
- **The eye signal is lab-verified.** In REM sleep the body is paralysed, but the eyes can move, and that shows on the EOG (p. 1457).

I left drugs out on purpose. The review mentions one study with donepezil, with side effects (p. 1469). That's not something a game should teach.

## A low-poly me, and a video

From now on every game gets a short video: where the idea comes from, what you do, and what the research doesn't say. I didn't want a realistic AI avatar, so I made a low-poly version of myself from a photo, with long curly hair, a grey beard and a white shirt with the gold zigzag. The mouth moves with the loudness of my own cloned voice.

The first video is a joke. I call a friend at 3 AM to ask what time it is. She looks at her clock: 03:12, and then 08:61. So I'm dreaming, and she's in my dream. Mia is fictional, and her voice is a stock voice.

▶ [Watch it on YouTube](https://youtube.com/shorts/thMRHJyPrSs), or on the [game page](/games/is-this-a-dream/).

## On using AI

The idea for the game, the style, and the idea of a video call with a joke in it are mine, and so are the decisions about what goes in and what stays out. Claude read the papers with me, wrote the dialogue and the code for the game, the avatar and the video, and checked every claim against the page it comes from. The voices come from ElevenLabs: mine is a clone of my own voice.

## What still needs work

- The game is a prototype and is marked "Not yet verified".
- Next pieces: a morning dream journal that puts your own dream signs into the game, and a card game about the traffic light of evidence.
- Later, with the Traumschreiber: can the device actually see my left-right-left-right signal?

## Where things stand

- `website/static/games/is-this-a-dream/`: the game, the intro video and its poster.
- `docs/ideas.md`: the next game pieces, and a Devices page based on Table 1 of Jafarzadeh Esfahani et al. (2024).
- Work on the PhD proposal continues alongside this.
