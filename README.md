# Unlocked

A crime game you play inside other people's phones.

Three phones turned up in one drawer in the lost and found of an old music hall: a flip phone from 2008, a cracked touchscreen from 2014 and a new phone from this month. Each owner went missing. Each one texted home to say they were fine. The oldest one should have died years ago, but somebody has been charging it.

Every missing person has a folder. The front page says what happened and what you have to find out. Behind it are their phone and the police papers: reports, receipts, bank records and scene photos with the worst parts blacked out.

![The folders, a missing person, a photo on a flip phone, a map with three phone towers, a security camera and a text from an unknown number](docs-img/screens.webp)

The first case is **Don’t Wait Up**. There are five more drawers under it. **Last Stop** is a missing person and a theft. **Keep Driving** is a hit and run. **Are You OK?** is a girl who went running, and a watch that asked her if she was OK. **Only the Cat** is a woman who vanished from a locked house, and a phone call that came from inside it. **Same Six Numbers** is an old man's lottery ticket.

The top drawer has eight padlocks on it. Somebody called 404 has the best score at every game on every phone. Beat him at one and you get an old ticket stub, and a lock comes off. Behind the locks is the last case. The game has more than one ending.

It is made for a phone held upright. It also runs on a computer.

## Play it

**https://ferrarogage.github.io/kept-charged/**

On Android there is also an app: [download Unlocked.apk](https://github.com/FerraroGage/kept-charged/releases/latest/download/Unlocked.apk). The whole game is inside it, so it opens with no signal, and it picks up new versions by itself.

Open it on your phone. For full screen, add it to your home screen:

- iPhone: Share, then Add to Home Screen
- Android: browser menu, then Install app or Add to Home screen

Use headphones. The first case takes an hour or two and saves as you go. Updates keep your progress. The others are shorter.

It is scary in places. A few papers show or describe a little blood. Two show part of a body, never a face, and the rest is blacked out. Options has captions for sounds and a setting that removes flashing and gives you more time.

You have a phone of your own. T. from the day shift is on it. The first folder is a small prank that shows you how things work. If you get stuck after that, pick up your phone and text T. You can also ask about whatever has just turned up, or send T. a piece of evidence.

After the prank, several folders are open at once. Work on whichever you like and come back to the others when you want. Now and then one folder needs something from another, and it says so. You can switch cases from options too. Everything is kept.

The board shows how far you are in every case: what is closed, your grades, who did it, and a gold star for every achievement. It fills itself in. Tap anything on it to go to that case, folder or phone.

Most things can be put away with a swipe down: your own phone, papers, pictures, folders and notes. Swipe a paper sideways for the next one.

The row under every phone and paper has the same buttons in the same places. Tap a message, photo or note and press "bag it", or hold a finger on it. Your own phone has a notes page for anything you want to write down.

T. asks how much help you want. You can change it in options at any time. The folder you are on starts over when you do:

- Lots: T. nudges you if you go quiet, and the evidence bag says what is useful.
- Some: T. waits until you have been stuck for a while.
- None: no hints at all, and wrong answers are not explained.

Nobody gives you the answer until you have been stuck on it for a few minutes. Finishing on one setting without changing it is an achievement. They are in the Kudos app on your own phone.

Okafor grades every report. You can send an answer with nothing to back it up, and she will take it if it is right, but proof is what gets you an A. Wrong answers and wrong evidence pull the grade down. If something is close but not quite it, she says why and it costs nothing. You can do a finished folder over to raise its grade, one letter at a time.

T. can do more than give hints. Ask for a name, an address or a phone number to be looked up, for a list of what you have not opened yet, or for one look at your report before you send it.

Pinch or double tap any picture to get closer. The magnifying glass shows the writing in a photo or a paper as plain text. On the touch phones you can hold an app to move it and change the wallpaper in Settings.

The phones have things to poke at besides evidence: photo posts, profiles, saved web pages, a podcast and a different game on every phone. Some of it matters more than it looks.

On a computer the flip phone uses the arrow keys, Enter, Backspace, Esc and the number keys. `B` bags what is on its screen.

## Run it yourself

There is no build step. Serve the folder with anything:

```
python3 -m http.server
```

Then open `http://localhost:8000`.

`python3 tools/playtest.py clean 2` plays the whole case through the real buttons and reports errors. It needs Playwright. `heard` plays the worse ending. The number is how much help T. gives, from 2 to 0. `python3 tools/playcase.py quarry 2` does the same for a case in `cases/`.

## More cases and phones

More cases and more phones are coming, and you can add your own.

- A phone is a folder in `phones/`. A name, a colour and a look are enough.
- A case is a folder in `cases/` with one `case.json` and its photos. No code needed. It does not have to be a murder. A theft, a blackmailer or a missing person works, as long as there is something to find out.
- New kinds of device, such as a pager or a camcorder, can bring their own script.

`MODDING.md` has the format. There is a small working example: open the game with `#case-example` on the end of the address.

## Known problems

- Tested in Chrome at phone sizes, not yet on real iPhones or Androids.
- iPhones do not let websites vibrate, and only fill the screen with a game that is on the Home Screen. That copy keeps its own save. iPads can go full screen from the browser.
- The game stops accidental back swipes, refreshes and rotation. It can not stop the swipe up that leaves the app. To lock that too, use Guided Access on iPhone or app pinning on Android.
- Most small sounds are made in the browser. The voices, footsteps, knocks and doors are recordings.

## Credits

See `CREDITS.md`. The people, places and phone brands are made up.
