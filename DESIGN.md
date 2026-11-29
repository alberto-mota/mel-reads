# Mel Reads design principles

Mel is 6 and in grade 1. She plays mostly on her own, on a phone, often near bedtime. Every screen, sound and line Sparkle says must work for her, not for a grown-up reading over her shoulder.

Read this before you change anything she sees. Check every new or changed screen against the checklist at the end, using real screenshots at phone size (400 × 850).

## 1. One thing at a time
- Home holds only Sparkle, the **Read** and **Count** tiles, and the week stickers. Add nothing to it without Alberto's OK.
- Each screen has one job and one obvious next tap. If there are two big buttons, both must matter equally.
- When a feature's purpose or value is unclear, remove it (or hide it) instead of adding a way to reach it. Less is more. We want focus, not roaming.

## 2. Reading and counting are equals
- They get the same size, the same glow until done, and the same weight in Sparkle's lines and in the day's sticker.
- Sparkle only goes to sleep when both are done.

## 3. She can't read the instructions, so Sparkle says them
- Every prompt is spoken by Sparkle (pre-recorded clip; new lines go in the spoken-text lists so the voice Action records them).
- On-screen words are short, large (22 px or more for anything she must notice), and repeat what Sparkle just said.
- Pictures, colour and motion carry the meaning. Text is backup.

## 4. Feedback is big, instant and impossible to miss
Every answer gets a clear result within 100 ms, shown in three ways at once: **colour, motion and sound**, plus Sparkle's voice.
- **Right:** green. The answer box pops and gets a ✓ badge, the card glows green, a star bursts, a happy chime plays, Sparkle cheers and says why ("14 is ten and 4."). A bottom sheet with a big **Next** button follows.
- **Not yet:** warm orange, never red or scary. Her number appears big and crossed out in the answer box and wobbles, then the box clears for another go. An orange **"Not yet! Try again"** strip appears right above the keys, and her tries stay visible as crossed-out chips so she doesn't repeat them.
- Small text alone (a crossed-out digit, a line in the bubble) never counts as feedback.

## 5. Mistakes bring help, never fun
- Wrong answers escalate help in steps: (1) a spoken hint, (2) the picture, dots or number line, (3) Sparkle shows how and she types it herself. The orange strip shows which step she's on (three dots).
- A miss never earns a star, a combo, a sparkle burst or a funny reaction. A wrong tap must never be more fun than a right one.
- After a miss, a close cousin of that question comes back later in the session.

## 6. Every step is checked by the app
- No reward or progress comes from self-report buttons ("I did it!"). Treats, stars and boxes come only from answers the app marks right on the first try without help.
- Placement and mastery come from her answers too (the starting check, spaced review). Grown-ups see real evidence (accuracy, known items, answer time), not just activity.

## 7. Repetition builds mastery, and it should feel like progress
- New skills get many quick reps that day, then come back on a spaced schedule (boxes 0–6).
- The volume is made visible and rewarding (stars filling, Sparkle's happy meter), never a wall of the same worksheet.
- Speed is measured silently. Sparkle praises getting it, never being fast.

## 8. Hidden delight on repeat taps
Every tappable thing that reacts (Sparkle, keys, dots, stickers, number-line cells) has **three escalating stages** on repeated taps (`tapStage` in `delight.js`: taps 1–2, 3–5, 6+). For example: a pop, then a wobble with a rising note, then something surprising (floating stars, a giggle). Discovering these should feel like a secret. This applies to fun taps only, never to wrong answers (see 5).

## 9. Look and feel
- Big touch targets: at least 60 px tall, with 10 px or more between them. Number keys are at least 66 px.
- Rounded, soft, chunky shapes with a solid bottom shadow so buttons look pressable. Use the Fredoka font for numbers and headings.
- Palette: pink (reading), sky blue (counting), mint green (right), warm orange (not yet), lavender (help). Night mode dims everything for bedtime.
- Motion is springy and short (0.3–0.7 s). Nothing flashes or loops fast.

## 10. Short and finishable
- A session is a few minutes and always ends with a reward moment (feed Sparkle, then a present or bedtime).
- The progress bar shows how close she is to the end.

## Checklist for every change
Before you ship, take screenshots of the new or changed screens at 400 × 850 (right, not yet with all three help steps, and done) and confirm:

1. Could a 6-year-old who can't read yet tell what to do, using only Sparkle's voice and the picture?
2. Is right vs not yet obvious at arm's length, in colour, motion and sound?
3. Is there exactly one obvious next tap?
4. Does a wrong answer bring help and nothing fun?
5. Does every reward come from an app-checked answer?
6. Do new tappable things have three escalating repeat-tap stages?
7. Is every new spoken line in the voice lists?
8. Did we add anything to Home or a new place to wander? If so, take it out or ask Alberto.
