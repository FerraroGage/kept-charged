# Design notes

**This file spoils the whole case.**

## The idea

Most found-phone games give you one phone and a ghost inside it. Here there are several phones from different years, and nothing is haunted. The fear comes from one ordinary man who is still texting.

The player uses their own phone as the evidence. Each device fills the screen and works the way it did in its year.

| Year | Phone | How you use it | What only it can do |
|---|---|---|---|
| 2008 | Kestrel, red flip phone | Keypad only. 240 x 320 screen | Drafts nobody sent, a photo you have to brighten |
| 2014 | Cracked and taped | Touch, home key | Group chat, voice recordings |
| 2018 | Pico, blue | Touch, three soft keys | The first small case |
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
- **2026:** Wren Halloway gets the old paperwork. She is alive, at his late mother's house.

After each one he texts the family from their phone.

### Who writes how

| | "untill" | times like 7.30 |
|---|---|---|
| Alan Pryce | yes | yes |
| Ruth Amberley | yes | no, 9:30 |
| Teddy Voss | no | yes, 8.15 |
| Martin Sayle | no | no, 10:00 |

Only one person has both. The victims also give themselves away: Jo says Mama, Curtis says Debs, and Wren's parents are dead.

Ruth kept the phones charged. She put them on the charger every Sunday in case somebody called.

### Where Wren is

Curtis helped move a piano out of 41 Alder Court and took photos. Two photos in Wren's Recently Deleted show the same wall lamp and window.

### Fair extras

- The unknown number that texts tonight is in Jo's contacts from 2008.
- Jo's second alarm goes off at the worst moment. You can switch it off hours earlier.
- Airplane mode stops him from reaching you, and stops you from hearing him.

## The first phone

It teaches everything without instructions:

- It is the only thing lit and buzzing, so you pick it up.
- The lock screen lifts a little, so you swipe it.
- The passcode is on the paper tag, so you learn to put a phone down and look around.
- A small note in a photo zooms in and out once, so you try zooming.
- One message is already bagged with a yellow corner, and that same message is already on the form. The empty boxes have the same corner.
- Pressing a message briefly shows the corner peeling, so you hold it longer.

If somebody is stuck for a while, the detective says something ordinary that points the right way.

## Rules

- People appear only as real photos, or not at all.
- Never say how many steps are left.
- No gore. The worst things happen off the page.
- Every clue should be findable by reading.

## How it is put together

- `phones/` holds the phones. `js/smart.js` runs every touch phone and `js/flip.js` runs the flip phone.
- `js/case.js` is the main case. It has its own timed ending in `js/main.js`, so it is not a `cases/` folder.
- `cases/` holds every other case. `js/packs.js` finds them and explains what is wrong with a broken one.
- `js/menu.js` is the cabinet. The lower drawer shows whatever is in `cases/index.json`.

## Next

- Real recorded sounds
- Photos taken for the case. Shot list: a stage door at night, a keyring, a coat on a hook, a parking garage, an empty bedroom
- A second case
- New devices, such as a pager, a camcorder or a tablet
