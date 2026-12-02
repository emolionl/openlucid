---
title: "Day 9: from electrode to bytes"
date: 2026-11-27T20:00:00+01:00
description: "Two hands-on labs to understand where sleep data comes from: what an electrode pair measures, how it becomes bytes in an EDF file, how alpha and deep sleep show up in the numbers, and a real scored night opened in the browser."
weight: 16
outcome: "Built: Lab 8a (from electrode to bytes) and Lab 9a (open a real night). Fixed: a wrong way of counting waves, and a few sentences that claimed more than the sources"
tldr:
  - "I wanted to understand, as a programmer, what is actually in a sleep file. Is it JSON? No: it's fixed-length text, then raw 2-byte numbers."
  - "Lab 8a goes from two electrodes on a 3D head to the bytes on disk, and to alpha and deep sleep in the numbers."
  - "Lab 9a opens a real scored night from a public dataset in the browser, with a walk through the file byte by byte."
  - "My first way of counting waves was wrong for deep sleep. Seeing it in the numbers taught me more than reading about it."
---

## The question I started with

Before I write code that scores sleep, I want to understand what I'm reading. One electrode records something, and somehow it ends up as a line on a screen labelled "alpha" or "deep sleep". What happens in between? And what is the file itself: is it JSON, or something else?

So I built two labs, in the order you'd follow the signal.

## Lab 8a: from electrode to bytes

[Lab 8a](/labs/from-electrode-to-bytes/) starts on a 3D brain inside a simple head, with the midline electrodes Fpz, Fz, Cz, Pz and Oz placed by the 10-20 percentages.

**Why always two electrodes?** That was my own question, and the answer surprised me. One electrode alone doesn't measure anything useful: a channel is always the difference between two electrodes. There is no electrically neutral place on the body to compare against. In the lab you can try the subtraction: two electrodes pick up the same hum and drift, and Pz minus Oz removes most of it. The split into Pz and Oz is a simulation, but the line at the bottom is a real recording.

Then the lab follows the signal:
- **Sampling.** The recorder looks 100 times a second. Fewer looks, and the shape of the wave is lost.
- **Rounding.** Each value becomes one of 4,096 whole numbers. Fewer steps, and the wave becomes stairs.
- **Into the file.** Each number is stored as two bytes. The lab shows the real first bytes, and how you get back to microvolts.
- **Rhythm.** Counting waves per second, and then the spectrum, which shows how much of the signal is alpha, delta and the other bands.

Why these two pairs in the file? On the same awake page, Pz-Oz has about 54% alpha and Fpz-Cz about 5%. Alpha is strongest at the back of the head, and the numbers show it.

## Lab 9a: open a real night

[Lab 9a](/labs/open-a-night/) uses one real night from [Sleep-EDF Expanded](https://doi.org/10.13026/C2X676), a public dataset on PhysioNet, recorded at home between 1987 and 1991 and scored by experts.

- **Inside the file** is a small 3D walk through the file in eight steps. It covers the 256-byte header, a header per signal, the data records, and the hypnogram with the scores. A legend explains every field, because a grid of numbers alone told me nothing.
- **Open them** lets you drop the two files into the page. Everything stays in your browser. You see all channels, the hypnogram, and a live spectrum of the page you're looking at.

So the answer to my question is no, it isn't JSON. EDF starts with fixed-length text fields, and then come raw numbers, two bytes each. The same night as JSON would be roughly three times bigger.

## What went wrong on the way

- **My first way of counting waves was wrong.** I counted peaks, and for deep sleep the count didn't match the slow waves you can see in the line. Counting the places where the line goes up through its middle works: about 10 per second awake, 1 to 2 in deep sleep.
- **Some sentences claimed more than the sources.** For example, why sleep labs use EDF, and what the patient fields in the header protect. I rewrote or removed them until each matched a source.
- **The first version had no site menu.** It was a separate page. Now both labs are normal pages of the site, with the "Not yet verified" label.

## How I checked the numbers

- **Bytes and microvolts:** read straight from the file, and they match what MNE-Python reads.
- **Spectrum:** the shares in the browser match the same calculation in SciPy (54% alpha awake, 98% delta in the deepest page).
- **Sources:** each lab ends with its sources, for example the IFCN paper on electrode positions, two open-access papers on why EEG is always a difference, and the EDF specs.

Both labs are still marked **Not yet verified**: these are my checks, not a review by someone else.

## On using AI

The questions were mine, and so was the order of the labs. I also checked every step by asking "why" until I understood it. Claude wrote the code, looked up and read the sources with me, and ran the checks against MNE and SciPy. Next to the labs, I'm doing small Python lessons step by step, so that I can do these calculations myself.

## Where things stand

- `website/content/labs/from-electrode-to-bytes.md` and `website/content/labs/open-a-night.md`: the two labs.
- `website/assets/js/`: `signal-lab.js`, `electrode-head.js`, `edf-lab.js`, `edf-game.js`.
- Course chapter 9 links to Lab 9a.
- Later, maybe: a simple hardware lab to see the two-electrode difference for real. Not now.
- Work on the PhD proposal continues.
