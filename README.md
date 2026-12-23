# Kept Charged

A crime game you play inside other people's phones.

Three phones turned up in one drawer in the lost and found of an old music hall: a flip phone from 2008, a cracked touchscreen from 2014 and a new phone from this month. Each owner went missing. Each one texted home to say they were fine. When the drawer was opened, all three phones were at 100%.

![The menu, the flip phone, the 2026 phone and the report form](docs-img/screens.webp)

It is made for a phone held upright. It also runs on a computer.

## Play it

**https://ferrarogage.github.io/kept-charged/**

Open it on your phone. For full screen, add it to your home screen:

- iPhone: Share, then Add to Home Screen
- Android: browser menu, then Install app or Add to Home screen

Use headphones. It takes about 45 minutes and saves as you go.

It is scary in places. There is no gore. Options has captions for sounds and a setting that removes flashing and gives you more time.

The first phone is a small, silly case that shows you how things work. T. from the day shift texts you what to do next. Text back "what now?" for a bigger hint. The real one starts after it.

On a computer the flip phone uses the arrow keys, Enter, Backspace, Esc and the number keys. `B` bags what is on its screen.

## Run it yourself

There is no build step. Serve the folder with anything:

```
python3 -m http.server
```

Then open `http://localhost:8000`.

`python3 tools/playtest.py clean` plays the whole case through the real buttons and reports errors. It needs Playwright. `heard` plays the worse ending.

## More cases and phones

This is the first case. More cases and more phones are coming, and you can add your own.

- A phone is a folder in `phones/`. A name, a colour and a look are enough.
- A case is a folder in `cases/` with one `case.json` and its photos. No code needed.
- New kinds of device, such as a pager or a camcorder, can bring their own script.

`MODDING.md` has the format. There is a small working example: open the game with `#case-example` on the end of the address.

## Known problems

- Tested in Chrome at phone sizes, not yet on real iPhones or Androids.
- iPhones do not let websites vibrate or go full screen. Add it to your home screen for that.
- The game stops accidental back swipes, refreshes and rotation. It can not stop the swipe up that leaves the app. To lock that too, use Guided Access on iPhone or app pinning on Android.
- Sounds are made in the browser. Real recordings would be better.

## Credits

See `CREDITS.md`. The people, places and phone brands are made up.
