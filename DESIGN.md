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
- SIMULACRA 2's developer wrote that a minigame for repairing files broke immersion, and that letting players collect key information worked better. So the hands-on puzzles are things a lab would really do: add up a ledger, tape a receipt, plot phone towers, clean up a voicemail.
- Studies of the "aha" feeling (Danek and others) tie it most to pleasure, relief and being certain. So every answer is backed up twice, and the stamp comes down hard.
- A Stanford study of puzzle players found that solving it mattered most, and that people liked puzzles best when about 73% of players finished them. So wrong answers say how close you were, and hints come in three sizes.
- The Case of the Golden Idol's team cut a clue that let testers skip the other steps. No text here says what a password is.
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

### Who asks what

No two folders are solved the same way.

| Folder | What you do |
|---|---|
| Jo | Compare her own counts with the bank's. Put her last twenty minutes in order. Turn the light up on her last photo |
| Curtis | A ringed date on a calendar opens the phone. His one number opens his voicemail. Clean up the voice, tape up the receipt, count the screws |
| Claire | A goldfish opens her backup. Three towers give a street. One clear frame of film shows the hat |
| Memorial Hall | Everything from the other three |

### Where Claire is

The towers point at three dead-end streets. Curtis moved a piano out of 41 Alder Court and took photos. The two photos in Claire's backup show the same wall lamp and window. The power bill has the address.

### What gives him away

- He writes "untill" and times with a dot. Only he does both.
- The voicemail says "It is a delicate instrument". He wrote the same words in the group chat two days before.
- He left a comment that Jo was by the work bench at 11.30. The police only knew about 11:15. Her photo was taken at 11:31.

### Fair extras

- The unknown number that texts tonight is in Jo's contacts from 2008.
- Jo's second alarm goes off at the worst moment. You can switch it off hours earlier.
- Airplane mode stops him from reaching you, and stops you from hearing him.

## Folders

The player always knows the job. Each person has one folder. After the first one, several are open at once, so there is always somewhere else to go when a phone gets tiring.

- The front page has a line in red (MISSING PERSON. Where did he really go?), what happened, and what is needed.
- Then the phone, then the papers. A clue on a paper often points at a place on the phone, and the other way round.
- The form at the back is a few boxes. Each says what kind of thing goes in it.
- A folder that needs the others stays shut, and says what it is waiting for. A single question can wait on another folder too.
- The folder being worked on is green on the bench, and tabs inside each folder jump to the others.

The papers look like real ones and are written flat, the way police write. A report can say "positive for blood". It never describes a body. Where it would, there is a black bar. A blacked-out photo with one marker in it is worse than anything we could draw.

## Your phone

T. from the day shift is the tutorial and the help line, on a phone that belongs to the player.

- The first folder is a prank in the break room. It uses every control once.
- There are never more than two buttons. One is the most useful thing to say right now, about the screen the player just had open. The other is whatever the story makes sense of. Everything else is behind "Ask for something else".
- The first button is the question somebody would really ask, such as "How do I unlock the red phone?". It gives a hint for the box the player is on, then turns into "I still don't get it", then "Just tell me the answer". The second needs a minute or more of being stuck, and the last one, which is the answer, needs four to nine.
- T. answers about the thing in the player's hand. A phone that has nothing to do with the question gets a straight "wrong phone".
- Everything else to say comes and goes with the story. The lines are in `cases/memorial/talk.js`, each with a rule for when it makes sense. Once said, it is gone.
- Any evidence can be sent to T., who has something to say about most of it.
- T. asks who you think did it, and remembers.
- Kudos, the achievements, is the county's employee recognition app. Changing the difficulty means the run does not count for the difficulty ones.

| Help | T. texts first | Yellow marks | Saved evidence says | Wrong report |
|---|---|---|---|---|
| Lots | One nudge, after about two minutes stuck | After the second hint | Where it is from, if it was used, if it is useful now or later | Says which box and why |
| Some | One nudge, after five minutes stuck | No | Where it is from, if it was used, if it was tried | Says which box and why |
| None | Never, and won't if asked | No | Where it is from, if it was used | Only says how many are wrong |

Changing the level starts the folder being worked on over, so nobody can peek and switch back. The other folders keep their progress.

The hints are in `cases/memorial/help.js`. What T. can look up is in `cases/memorial/lookup.js`. The timing is in `js/mine.js`.

## Whose phone is it

Every phone should be recognizable from across the room. Claire has three friends pulling faces. Margaret has her garden, big icons and light mode. Ray never changed a thing. Marcus has his brother. The burner still has the wallpaper it was sold with. The lab phone belongs to the county and says so. Each make has its own icons, lock screen, emoji and way of showing a reaction.

People use emoji the way they would. Margaret sends roses. Ruth and Pryce never use one, and neither do the texts he forged.

## Grades

Evidence is optional. A right answer with nothing behind it is accepted, and it gets a bad grade. That way nobody is stuck on one box, and there is still a reason to look.

- Several things can prove the same point. If it would convince a reasonable person, it counts.
- If something is close, say why it is not enough, and do not charge for it. If somebody sends it again anyway, take it for half.
- The right thing in the bag that was never sent is worth half of its box. They did find it. It stops counting if the bag is mostly junk, so bagging everything in sight does not work.
- A wrong answer costs more than an empty box, so guessing is never the best move.
- Doing a folder over empties the bag and can raise the grade one letter, to an A at most. An A+ is only for the first try. Extra evidence that was already sent does not count twice.
- Changing the difficulty does not wipe out wrong answers.

`js/grade.js` does the sums. The other answers and near misses are in `cases/memorial/fair.js`.

## Passcodes

A passcode is something a friend would guess. The clue is put in front of the player and nobody points at it. Never write a text that says what somebody's password is. Claire's phone has a birthday text from yesterday on the front. Curtis kept a calendar on the wrong month because one day on it had a ring round it.

## Killing time

Glance, VidTube and the games are there because phones have them. Nobody has the same game: Jo has Worm, Curtis has Blackout because he did lights, Claire has a daily word, Margaret has Patience, Marcus stacks burgers, Ray plays cards and Troy has Paddle. Nothing in them is needed. Claire's podcast tells the story so far in her own words, one of the comments on Glance is as good as a clue, and T. minds if you beat his score.

What people post is written down once and shows up on everybody's phone, with the same comments. The videos all look filmed by hand. Somebody bumps the phone and corrects it, the focus slips, a finger gets near the lens, and the picture dips when they go to stop recording. A smooth video looks fake. Nobody's face is in them.

## Batteries

Every phone runs down while it is in the player's hand and fills up on the desk. Flat to full takes 75 seconds, which is about as long as reading one paper or asking T. something.

- It is there to move people around the case. Nobody should stare at one phone for ten minutes while the papers sit unread.
- Games and videos use it faster. A dim screen and low power mode really help.
- A flat phone comes back at 9%, about eight seconds later. Everything on it is where it was.
- It never dies during a call, a live conversation or anything timed. The player's own phone and the wall panel do not run down.

## Watches

A watch belongs to somebody's phone. It lies in the same folder and keeps the things a phone does not: steps, sleep, pulse, runs, falls. The phone has an app for it that shows less. In "Are You OK?" the phones have been tidied up and the watches have not, because nobody thinks of clearing a watch.

A number on a watch should mean something before the player is asked about it. T. does not explain a pulse. There is a health check in the folder with everybody's on it.

Lorlie is seventeen. Her body is never shown or described.

## Where the cases come from

The crimes are made up. How they are solved is not.

- "Only the Cat" comes from cases where a house gave evidence: a water meter that ran at the wrong hour, an alarm log, a fitness band that counted steps its owner's husband could not explain. Here every machine in the house is telling the truth, and people keep explaining it away.
- "Same Six Numbers" starts from a real trick, where a clerk checks a ticket and lies about the prize. Players who know the trick will arrest the clerk. The signatures are a real test as well: nobody signs exactly the same way twice, so two that match perfectly are copies.
- "Are You OK?" uses the way a forged text gives itself away: the wrong capitals, the wrong full stops.

Nothing here is a real case with the names changed. Each one borrows how it was done, or how it was caught, and the people are invented.

Where the facts come from:

- [Alarm technician sentenced](https://www.justice.gov/usao-ndtx/pr/adt-technician-sentenced-hacking-home-security-footage), US Department of Justice, 2021
- [Continuous flow alerts](https://www.auroragov.org/wateralerts), Aurora Water
- [A Game of Trust](https://www.ombudsman.on.ca/resources/reports,-cases-and-submissions/reports-on-investigations/2007/a-game-of-trust), Ombudsman of Ontario, 2007: lottery sellers and winning tickets
- [Robinson v. Mandell](https://www.fjc.gov/history/exhibits/circuit-court-opinions/Robinson-v-Mandell), Federal Judicial Center: the traced signature
- [Texts to reveal whodunnit](https://www.sciencedaily.com/releases/2006/08/060810082409.htm), University of Leicester, 2006
- [Man lost food, woman in closet](https://www.nbcnews.com/news/amp/wbna24889337), AP, 2008
- [Romance scam losses for 2025](https://www.cbsnews.com/amp/baltimore/news/fbi-sounds-alarm-over-record-high-romance-scams), from the FBI
- [Broken headlight, solved online](https://www.newser.com/story/263413/redditors-help-solve-fatal-hit-and-run.html), 2018

What other detective games taught us:

- The best moment is when the player finds out they believed the wrong thing. Give them a good reason to believe it first.
- An answer picked from four is a guess. An answer worked out, marked on a plan or found among six meters belongs to the player.
- Whoever did not do it should still have a reason for looking guilty, and it should be a human one.
- Not every case needs a body.

## Sound

There is one quiet piano piece, then about a minute of nothing, then the piece again. It stops for recordings, calls and the power cut. There used to be a buzzing strip light. Nobody could stand it.

## Rules

- People appear only as photos that look real, and none of them are real people. Nobody should find their own face in a missing person report.
- No gore. A little blood at most. The worst things are blacked out.
- Every folder and every case has one plain goal: find them, or find out who did it. It does not have to be a murder.
- Every clue should be findable by looking.
- No two folders in a row use the same kind of puzzle.
- Only the player's own phone, which sits inside the screen, shows a camera hole. The rest fill the real screen, which has one already.
- Nothing important within 22 pixels of the bottom edge, and nothing that needs a swipe from the very top. The real phone uses those.

## How it is put together

- `phones/` holds the phones. `js/smart.js` runs every touch phone and `js/flip.js` runs the flip phone.
- `cases/memorial/` is the main case, one file per person. It has a timed ending in `js/night.js`, so it is code and not a `case.json`.
- `js/board.js` draws the corkboard out of the saves. It keeps nothing of its own.
- `js/files.js` runs the folders and the form, `js/papers.js` draws the papers, `js/mine.js` is the player's phone.
- `js/look.js` has pinch to zoom and the magnifying glass. `js/setup.js` has Settings, wallpapers and moving apps around.
- `js/tools.js` has the hands-on puzzles, `js/web.js` the browser, profiles, accounts and voicemail, `js/kudos.js` the achievements.
- `js/power.js` runs the batteries. `js/social.js` puts one post on every phone that should have it.
- `js/apps.js` has the video app. Moth is in `js/moth.js`. Worm and Paddle are in `js/flip.js`, the rest of the games in `js/games.js`. `js/moves.js` opens and closes folders.
- `img/photos/s/` has small copies of the photos for grids. Run `tools/thumbs.sh` after adding one.
- `cases/` also holds every other case. `js/packs.js` finds them and explains what is wrong with a broken one.
- `js/menu.js` is the cabinet. It has a drawer for whatever is in `cases/index.json`. A swipe only looks through them and a tap opens one.

## Weak phones

It should look the same on a cheap phone as on a good one, so anything that saves work has to be invisible.

- Nothing runs while nobody is doing anything. An open folder or phone should cost close to nothing.
- What is behind something else is not drawn. That goes for the desk behind the cabinet and the corkboard.
- Slow, endless movement (dust, the swinging tag, the wandering light) takes twenty small steps a second, not sixty. `ebb` and `dust` in `js/moves.js` do that. Do not move things like that from a script.
- Scrolling is left to the phone. No script moves anything while a finger is on it.
- Nothing that changes over and over may change a width or a height. Move it instead.
- A small screen gets a smaller picture of the desk.

## Making it hard to put down

The aim is that somebody plays one more folder because they want to know, not because they are being pestered.

What the research says:

- People go back to things they left unfinished. A [2025 review of the studies](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html) found that part holds up. The better known idea, that people *remember* unfinished things better, did not.
- Games pull people in by letting them choose, get good at something and feel connected to someone ([Ryan, Rigby and Przybylski, 2006](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf)).
- Wordle did well with [one short puzzle a day](https://news.northeastern.edu/2022/01/21/what-makes-wordle-so-g-r-e-a-t/), the same for everybody, with a result you can show people without spoiling it.

What is in the game now: several folders open at once, a battery that sends you to the next clue, grades you can come back and raise, a board that fills itself in, scores left on people's phones, and T., who notices.

Planned, best first:

1. **Tonight's phone.** The locked top drawer opens once a night. One lock screen, three or four notifications and finger marks on the glass. Work out the passcode in five tries. Everybody gets the same phone, it takes two minutes, and there is a small result to share that gives nothing away.
2. **End every folder on a question.** The stamp comes down, the drawer shuts, and then something small happens: a phone that should be off lights up, or a name from this folder is on the front of the next one.
3. **"Where was I?"** Coming back after a day or more, T. says in one line what you had just found and what was still open.
4. **A thread between the cases.** One unknown number turns up in the background of every case. Nobody mentions it. After the fifth case there is enough to open a sixth.
5. **Second looks.** A closed folder keeps one thing nobody asked about. Finding it adds something to the board.

What it will not do: punish anybody for missing a night, send reminders, sell anything, use random rewards, or make people wait. Tonight's phone counts the nights worked. It does not have a streak to lose.

## The top drawer

This part gives away the ending.

T. is 404. He has been your friend and your hint button for the whole game, so he is the last person you look at. He kills people who live alone, and he finds them by reading the phones in the evidence room. He texts them 404 first.

Seven people: Carla Dunmore (Sept 2026), June Abbott (March 2027, from Paul Whitcomb's list), Bob Sorensen (May 2027, Quarry Road), Walt Jensen (Oct 2027, the witness in Are You OK?), Walter Gant (Jan 2028, sold Tess her house), Vic Halloran (April 2028, Halloran's Corner) and Rosalind Pell (June 2028, also on Paul's list). Each case mentions the ones before it, with the dates the case is set in.

What gives him away, from smallest to biggest:

- 404 writes in lower case and never gets an apostrophe wrong. Nobody else in the building writes like that. Cole and Dev leave them all out.
- In the earlier cases T. says what the victims texted back. Those replies are only on the killer's phone.
- He "found" Cole's badge. He "hasn't seen" the stapler.
- He says his cat scratched his hand, two days after Rosalind hit somebody with a rolling pin.
- He was the only person who knew you had gone downstairs, and the only one who knew about your front door.
- He mentions the kettle. It was never in any report.

He helps right up until the hidden phone. Then he will not talk about it, and Okafor sends the hints.

The scores 404 has are ones a new player can beat in a few tries. Eight different games, eight tickets. The numbers on the backs, in order of the dates on the fronts, open his phone.

There are three ways out: the right name, a wrong name (you can go back), and one more after everything in the game is finished.

## Next

- Real recorded sounds
- Photos taken for the case. Shot list: a stage door at night, a keyring, a coat on a hook, a parking garage, an empty bedroom
- New devices, such as a pager, a camcorder or a tablet
