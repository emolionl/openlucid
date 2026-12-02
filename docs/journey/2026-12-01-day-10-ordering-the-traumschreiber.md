---
title: "Day 10: ordering a second device, the Traumschreiber"
date: 2026-12-01T20:00:00+01:00
description: "Why I ordered an open sleep recorder with adhesive electrodes next to the Muse S: eye movements in two directions, chin muscle, raw EDF files and open firmware. What I ordered, what it costs, and what still has to be tested."
weight: 17
outcome: "Ordered: Traumschreiber TS2607, 3 snap with chin EMG, delivery in December 2026"
tldr:
  - "I ordered a Traumschreiber TS2607, an open sleep recorder from the non-profit Institute of Sleep and Dream Technologies in Hamburg."
  - "It uses adhesive electrodes, records eye movements in two directions plus chin muscle, and saves raw EDF/BDF files."
  - "The Muse S taught me on Day 1 that a forehead headband barely sees left-right eye movements. This device has an electrode on each side of the forehead."
  - "It's a non-medical device for education and research, and its own comparison with a sleep lab is still running."
---

## Why a second device

So far I've recorded with a Muse S, a headband with dry sensors. It taught me a lot, mostly about what goes wrong:
- [On Day 1](/journey/2026-11-01-day-01e-blinks-yes-left-right-no/) it saw my blinks, but barely my left-right eye movements. That's exactly the signal a lucid dreamer uses to say "I'm dreaming".
- [Before the first night](/journey/2026-11-02-day-04c-contact-check-before-the-first-night/), the dry sensors had poor contact until I dampened them, and the ear sensors didn't recover at all.

So I wanted a device that is built for sleep and has electrodes stuck to the skin. It should be open, so I can see and use the raw data. And it should be cheap enough for citizen science.

## What I ordered

The [Traumschreiber TS2607](https://sd20.org/traumschreiber/en/) ("dream writer") is made by the Institute of Sleep and Dream Technologies (ISDT), a non-profit in Hamburg. An earlier Traumschreiber, from the University of Osnabrück, is listed in Table 1 of [Jafarzadeh Esfahani et al. (2024)](https://doi.org/10.1111/ejn.16227). According to the maker's page:
- **8 measuring channels** for EEG, EOG, EMG or ECG, depending on where the electrodes go, recorded at 250 Hz;
- **storage:** the recording goes to a microSD card in the device, and at the same time over Bluetooth to a phone app;
- **files:** saved as **EDF/BDF**, the same open format I took apart in [Lab 9a](/labs/open-a-night/);
- **firmware:** open, with your own key, so you can install your own;
- **also on board:** a microphone, a light sensor, a button, an RGB LED and a small speaker, for example for light and sound cues during sleep;
- **battery:** two to three nights per charge;
- **what it is not:** a medical device. It's meant for education, research, citizen science and self-observation.

I chose the **3 snap** version with an **extra pair of leads for chin EMG**:
- **two snap electrodes on the forehead**, left and right: forehead EEG and horizontal eye movements, so left-right;
- **a third on the cheekbone**: vertical eye movements, so up-down as well;
- **two on the chin**: muscle tone. In the maker's own PSG setup, chin EMG is a channel next to EEG and EOG, like in a sleep lab.

With two bags of 50 adhesive electrodes, it came to **€195**. Delivery is planned for December 2026.

## What I don't know yet

- **How good it is against a sleep lab.** The maker writes that a comparison with polysomnography, with whole nights from more than 10 people, is under way and expected by the end of 2026. Until that's published, I'll treat its sleep stages as unchecked.
- **How it goes when I put it on myself.** That's the real question of this whole project: what happens to data quality when a non-expert applies the electrodes at home, alone. Now I can try it with dry sensors on one device and adhesive electrodes on the other.
- **Whether my own code can read its files.** It should, because it's EDF/BDF, and testing that will be the first thing I do.

## Next

When it arrives:
- the first contact check, with the same questions as on Day 1: what does bad contact look like, and can it see my eyes;
- then a first night;
- then I'll open that night the way Lab 9a opens a night from the public dataset.

## On using AI

I chose and ordered the device myself. Claude read the maker's page with me and helped write this entry. All the facts about the device come from the maker's page and my invoice. I haven't tested anything yet.

## Where things stand

- Ordered on 1 December 2026; nothing has arrived yet.
- No code changes today.
