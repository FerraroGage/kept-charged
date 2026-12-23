# Design notes

**This file spoils the whole case.**

## The idea

Most found-phone games give you one phone and a ghost inside it. Here there are several phones from different years, and nothing is haunted. The fear comes from one ordinary man who is still texting.

The player uses their own phone as the evidence. Each device fills the screen and works the way it did in its year.

| Year | Phone | How you use it | What only it can do |
|---|---|---|---|
| 2008 | Kestrel, red flip phone | Keypad only. 240 x 320 screen | Drafts nobody sent, a photo you have to brighten |
| 2014 | Cracked and taped | Touch, home key | Group chat, voice recordings |
| 2026 | Yours, green case | Same as the orange one | T., Okafor and the practice folder |
| 2026 | Orange case | Gestures, pull-down settings, edge swipe | It is still online |

The phones follow how real ones worked in each year. Names, icons and logos are original, so nothing here belongs to a phone maker.

## What the research said

- Tim Grant's work at Aston University on text message authorship. In real cases, people sent texts from a missing person's phone and were caught by their spelling. That is the whole mystery.
- SIMULACRA 2's developer wrote that a minigame for repairing files broke immersion, and that letting players collect key information worked better. So there are no minigames. Clues go in a bag.
- Return of the Obra Dinn confirms answers in groups, which stops guessing. The report does the same.
- Investigators read timelines, photo data, Wi-Fi history and deleted items, so those are the clues.

## The case

Alan Pryce, organist and treasurer, took $1,000 at a time from the restoration fund.

- **2008:** Jo Pruitt counts the box office and notices.
- **2014:** Curtis Bell finds her badge behind the blower panel.
- **2026:** Claire Halloway gets the old paperwork. She is alive, at his late mother's house.

After each one he texts the family from their phone.

### Who writes how

| | "untill" | times like 7.30 |
|---|---|---|
| Alan Pryce | yes | yes |
| Ruth Amberley | yes | no, 9:30 |
| Frank Voss | no | yes, 8.15 |
| Martin Sayle | no | no, 10:00 |

Only one person has both. The victims also give themselves away: Jo says Mama, Curtis says Debs, and Claire's parents are dead.

Ruth kept the phones charged. She put them on the charger every Sunday in case somebody called.

### Where Claire is

Curtis helped move a piano out of 41 Alder Court and took photos. Two photos in Claire's Recently Deleted show the same wall lamp and window.

### Fair extras

- The unknown number that texts tonight is in Jo's contacts from 2008.
- Jo's second alarm goes off at the worst moment. You can switch it off hours earlier.
- Airplane mode stops him from reaching you, and stops you from hearing him.

## Folders

The player always knows the job. Each person has one folder, and only one is open at a time.

- The front page has a line in red (MISSING PERSON. Where did he really go?), what happened, and what is needed.
- Then the phone, then the papers. A clue on a paper often points at a place on the phone, and the other way round.
- The form at the back is a few boxes. Each says what kind of thing goes in it.
- The next folder stays shut until this one is solved.

The papers look like real ones and are written flat, the way police write. A report can say "positive for blood". It never describes a body. Where it would, there is a black bar. A blacked-out photo with one marker in it is worse than anything we could draw.

## Your phone

T. from the day shift is the tutorial and the help line, on a phone that belongs to the player.

- The first folder is a prank in the break room. It uses every control once.
- "what now?" gives a hint for the box the player is on. There are three, and the last one is close to the answer, so nobody gets stuck. A player who chose no help never gets the last one.
- "catch me up" says what has been worked out so far. "who are these people?" lists the names.

| Help | T. texts first | Yellow marks | Saved evidence says | Wrong report |
|---|---|---|---|---|
| Lots | Every step, and after 45 seconds stuck | Yes | Where it is from, if it was used, if it is useful now or later | Says which box and why |
| Some | After about three minutes stuck | No | Where it is from, if it was used, if it was tried | Says which box and why |
| None | Never | No | Where it is from, if it was used | Only says that part of it is wrong |

Changing the level goes back to the start of the folder, so nobody can peek and switch back. `checkpoint()` in `js/state.js` saves that point.

The hints are in `cases/memorial/help.js`. The timing is in `js/mine.js`.

## Passcodes

A passcode is something a friend would guess, and the clue is on the lock screen. Claire's is her birthday, and she turned 25 yesterday. Curtis uses his locker number, which is on his report, in his posts and on the high score board of Jo's phone.

## Killing time

Glance, VidTube, Moth and Worm are there because phones have them. Nothing in them is needed. Claire's podcast tells the story so far in her own words, one of the comments on Glance is as good as a clue, and T. minds if you beat his score.

## Sound

There is one quiet piano piece, then about a minute of nothing, then the piece again. It stops for recordings, calls and the power cut. There used to be a buzzing strip light. Nobody could stand it.

## Rules

- People appear only as photos that look real, and none of them are real people. Nobody should find their own face in a missing person report.
- Never say how many steps are left.
- No gore. A little blood at most. The worst things are blacked out.
- Every folder and every case has one plain goal: find them, or find out who did it. It does not have to be a murder.
- Every clue should be findable by reading.

## How it is put together

- `phones/` holds the phones. `js/smart.js` runs every touch phone and `js/flip.js` runs the flip phone.
- `cases/memorial/` is the main case, one file per person. It has a timed ending in `js/night.js`, so it is code and not a `case.json`.
- `js/files.js` runs the folders and the form, `js/papers.js` draws the papers, `js/mine.js` is the player's phone.
- `js/apps.js` has the photo app, the video app and Moth. Worm is in `js/flip.js`. `js/moves.js` opens and closes folders.
- `img/photos/s/` has small copies of the photos for grids. Run `tools/thumbs.sh` after adding one.
- `cases/` also holds every other case. `js/packs.js` finds them and explains what is wrong with a broken one.
- `js/menu.js` is the cabinet. The lower drawer shows whatever is in `cases/index.json`.

## Next

- Real recorded sounds
- Photos taken for the case. Shot list: a stage door at night, a keyring, a coat on a hook, a parking garage, an empty bedroom
- A second case
- New devices, such as a pager, a camcorder or a tablet
