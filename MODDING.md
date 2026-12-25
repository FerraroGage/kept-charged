# Adding phones and cases

Everything here is a folder and a text file. Run `node tools/check.mjs` after a change. It lists what is missing or misspelled. The game does the same: a broken case shows its problems on screen.

On a website the game keeps a whole copy of itself on the player's device. `files.json` tells it what changed, so run `node tools/files.mjs` last, before you publish.

If you use an AI to help, give it this file and `cases/example/case.json`.

## Add a phone

1. Make `phones/<id>/phone.json`.
2. Add `<id>` to `phones/index.json`.

```json
{
  "name": "Dune",
  "year": 2023,
  "skin": "vela",
  "case": "#d8b13c",
  "look": { "accent": "#2b72d6", "soft": "#8dbcff" }
}
```

| Key | What it does |
|---|---|
| `skin` | How it works. `kestrel` flip phone, `orrin` 2014 with a home key, `pico` 2018 with three keys, `vela` 2020s with gestures |
| `case` | Colour of the body, if you have no picture |
| `body` | Optional picture of the phone lying on the bench, front side up, clear background |
| `look` | `accent` main colour, `soft` lighter one for links, `font` a font name |
| `os` | For a `vela` phone, whose home screen it copies: `vela`, `dune` (round icons in the wallpaper’s colour, search bar), `tern` (big, bright, light, three buttons), `work` (one colour, run by the county) or `wren` (a round home button and wide edges; needs `front`, a picture of the whole front). For an `orrin` phone: `blackbird` (a real keyboard, the passcode is typed on it; needs `deck.webp`) or `magpie` (tiles) |
| `emoji` | Which emoji it draws: `a` glossy, `g` Android, `b` the old Android blobs |
| `walls` | The wallpaper it came with: `w_vela`, `w_dune`, `w_tern`, `w_orrin`, `w_kestrel`, `w_county`, or one of your own |
| `apps`, `dock` | Optional. Lists of `[app, label, icon, colour class]`. Left out, it uses the ones from its skin |
| `css` | Optional file in the same folder for changes to the screens |
| `crack` | Goes on a phone in a case, not here. Broken glass: one of `crack`, `crack_kb`, `crack_blue`, `crack_nick`, or a picture of your own. `python3 tools/glass.py crack <seed> <x> <y> <file>` draws one. Give each phone a different one. Scratches and fingerprints are picked by themselves |
| `battery` | Optional. Seconds of use from full to flat. Left out, it goes by the `skin`, between about five and eleven minutes |
| `module` | Optional script, for a device that is not a phone |

Apps: `messages` `photos` `calls` `notes` `sounds` `mail` `calendar` `maps` `browser` `settings` `camera` `weather` `social` `video` `game` `attic` `log:<name>`. An app with nothing in it says it has no connection.

Do not copy a real brand's name, logo or icons. Invent one.

Give two people the same phone and they will still look different if one never changed the wallpaper and the other did. A photo name with no ending, such as `w_dune`, is one of the built-in pictures. A text can have a reaction on it: `["2026-11-01T11:21", "kate", "im like four of them", { "re": "😂" }]`. After using a new emoji, run `tools/emoji.py` to make its pictures.

### A watch

`finch` and `finch-sand` are watches. Put one in a folder next to its owner's phone. It goes in `phones` like a phone does, and can have:

| Key | What it is |
|---|---|
| `code` | Four numbers, or leave it out |
| `hint` | What the owner wrote to remember the code by. A few words, and vague. With lots of help from T. it is on the lock screen from the start, with some it shows after one wrong try, with none it never does. `voicemail` takes one too |
| `codeOn` | Only if the code is written down on another locked phone: that phone's `id`. T. then helps with that one first |
| `log` | `["w.fall", "2027-10-09T06:52", "Alerts", "Hard fall", "Two lines\nof text"]`. The third part is the app: `Alerts`, `Sleep`, `Messages` or `Watch` |
| `pulse` | `{ "id", "day", "from", "to", "name", "sub", "pts": [["23:00", 62], ["03:00", 55]], "mv": [["06:10", "06:40"]], "wob": 3 }`. `pts` are times and heartbeats a minute, and the line is drawn between them. `mv` is when they were moving |
| `runs` | `{ "id", "t", "name", "route", "end", "stats", "splits", "note" }`. `route` is an SVG path in a 200 by 120 box |
| `cracked`, `look` | `1` for broken glass, and `{ "accent": "#ff5a62" }` |

A phone can have a `log` too. Give the phone an app called `log:Watch` and it lists every entry whose third part is `Watch`. It works for anything that keeps a list by itself, such as a door lock or lights.

`bagnote` on any device is the small line beside it in the folder.

### A music player

`warbler` is a player from 2004 with a click wheel. It takes `code`, `notes` and `bagnote` like a phone, and:

| Key | What it is |
|---|---|
| `engraved` | What the back says, for people who can not see it. The back itself is `back.webp`, made by `tools/slabs_ink.py` |
| `songs` | `["jw.s1", "Title", "Artist", 221, "audio/warbler/grange.mp3", 743, "2028-04-06T20:14"]`: seconds, file, times played, last played. A song can be bagged |
| `lists` | `["Ours", ["jw.s1", "jw.s2"]]` |

### A wall panel

`rook` is the panel off a hallway wall. It has a `code` and a `log` like a watch, with `Locks`, `Door`, `Heat` and `Settings` as the third part, and:

| Key | What it is |
|---|---|
| `plan` | `{ "w": 240, "h": 176, "rooms": [["hall", "Hall", 48, 66, 192, 28]] }`: a short name, the name on the screen, then x, y, width and height |
| `nights` | `{ "id", "day", "from", "to", "name", "mv": [["02:38", "02:39", "hall"]] }`. `mv` is when something moved, and in which room |
| `water` | `{ "id", "day", "name", "vals": [0, 0, 3] }`, gallons for each hour |
| `home` | `state`, `temp`, `note` and `ask`: the words on its first screen |

The event `"ping": ["<panel>", "Movement. Hall"]` makes it report something while the player is busy with something else.

### A device that is not a phone

Set `module` to a script in the same folder:

```js
export default function (kit) {
  return {
    build() { return kit.h('div', { class: 'phone' }, 'a pager'); }, // what fills the screen
    leave() {},                                                       // it was put down
    keyboard(event) {},                                               // optional
  };
}
```

`kit` has `data` (what the case put on it), `h` to make elements, `snd` for sounds, `on` and `emit`, `bag(id)` and `isBagged(id)`, `S` and `save()` for what is kept between visits, `when(iso)` and `now()` for dates, and `graph` and `low` for pulses. Take these from `kit`. A device script that imports the game's own files will not load. Give an element `data-id="<evidence id>"` and it can be tapped and bagged, or held.

## Add a case

1. Make `cases/<id>/case.json` and put its photos beside it.
2. Open the game with `#case-<id>` on the end of the address to try it.
3. Add `<id>` to `cases/index.json`. It then has a drawer in the cabinet.

A case needs a clear goal. It does not have to be a murder. Find a missing person, find out who took the money, work out who is sending the threats.

Start from `cases/example`. The parts:

| Key | What it is |
|---|---|
| `title`, `label`, `note` | What is written on the drawer |
| `goal` | Needed. One line that says what the player has to find out |
| `wanted` | Optional. `{ "name": "Ana Park", "photo": "id_ana.webp" }`: who goes on the corkboard when the case is over |
| `job` | The red line on the folder, such as `THEFT. Who did it?` |
| `story` | What happened, in two or three sentences |
| `date` | Written on the folder tab |
| `people` | Everyone, as `"key": "Full Name"` |
| `phones` | The phones. One of them can be a flip phone |
| `folders` | Optional. A list of folders. Each opens when the one before it is solved, unless it has `after`: a list of the folder ids it waits for. `[]` opens it from the start, so several can be open together. Each has its own `id`, `tab`, `job`, `story`, `goal`, `phones`, `papers`, `report`, `learned`, `say` for what Okafor texts when it lands, `photo` for its picture, and `leave`, a line or a list of them that T. says when it is put down for another one |
| `now` | The date and time in the lab, such as `2027-05-12T21:20` |
| `small` | `true` if there are small copies of the photos in a folder called `s` |
| `papers` | Reports, receipts and photos in the folder |
| `given` | Evidence that is already bagged |
| `intro`, `outro` | Lines from Okafor |
| `report` | The form. Solving every block ends the case |
| `help` | Hints for each box, smallest first |
| `who` | The answer to "who are these people?" |
| `events` | Things that happen while playing |
| `ending` | One page per line |

### Scenes and other extras

These were made for the last case, and any case can use them.

| Key | What it does |
|---|---|
| `cuts` | Scenes, by when they play: `open`, `end`, `wrong`, or the id of a report block. A scene is a list of steps |
| `top` | `1` puts the case in the locked top drawer |
| `mutes` | What T. says when he will not help. He uses them in a folder with `"mute": 1`, and Okafor sends the hint instead |
| `loaner` | Another phone for the player, such as `{ "model": "dune-coral", "wall": "w_dune" }` |
| `cust` | The line under the phones that says who logged them in |
| `wrongend` | Pages for a wrong name, by person, with `*` for everybody. Used with `"final": 1` on the last report block, where the name can only be said once |

A step is one of `{ "black": 2, "text": "Words on black" }`, `{ "vid": "bay", "secs": 6, "caps": [[0.5, "A caption"]] }`, `{ "img": "shelf.webp", "secs": 5, "pan": [["50% 80%", 1.7], ["40% 40%", 1]] }` or `{ "chat": ["one", "two"], "from": "T." }`. Any of them can have a `sound`.

An event can send a text that the player can use as evidence: `"fake": { "id": "me.kettle", "text": "..." }`. A phone can have its own `apps`, in place of the ones its model came with.

### What goes on a phone

```json
{
  "id": "yellow", "model": "dune", "called": "yellow phone", "tag": ["Leo Park"],
  "owner_id": "leo", "code": "0102", "wall": "beach.webp",
  "lock": [["ana", "text on the lock screen", "2026-11-30T17:02"]],
  "threads": [{ "id": "ana", "name": "Ana", "msgs": [
    ["2026-11-30T12:40", "ana", "did you touch the cake"],
    ["2026-11-30T12:52", "me", "What cake!!"],
    ["2026-11-30T12:53", "ana", "", { "img": "cake.webp" }]
  ] }],
  "photos": [["cake.webp", "2026-11-30T12:38", "Break room"]],
  "deleted": [["blurry.webp", "2026-11-30T12:39", "No location"]],
  "calls": [["2026-11-30T13:00", "in", "Ana", "Missed"]],
  "notes": [["n1", "2026-11-29T20:00", "Title", "First line\n\nMore lines"]],
  "mail": [["m1", "2026-11-29T09:00", "ana", "Subject", "Body"]],
  "cal": [["2026-12-01", "dentist"]]
}
```

`me` is the owner of the phone. Leave out `code` for a phone that is not locked.

Make a code something a friend would guess, and put the clue on the lock screen or in the folder. A birthday text from yesterday is enough. So is a ring round a day on a calendar. Do not have anybody say what the code is.

Extras, all optional. The phone model needs the matching app (`social`, `video`, `game`) in its `apps`:

```json
"feed": [{ "id": "g1", "who": "ana", "at": "ana.r", "img": "cake.webp", "t": "2026-11-30T12:00", "text": "it's for tuesday", "likes": 4,
  "says": [["yellow.g.0", "leo", "leo.p", "what is", "2026-11-30T12:05"]] }],
"videos": [{ "id": "v1", "title": "How to cut a cake", "img": "cake.webp", "len": 20, "views": "3 views", "t": "2026-11-01", "lines": [[0, "hi"], [5, "get a knife"]] }],
"game": [["leo", 40], ["ana", 12]]
```

A comment in `says` can be used as evidence. Its id is the first thing in the list. A fifth thing, the time it was written, keeps it off phones that were put away before then.

Write a post once, on the phone of somebody in it. Every other phone in the case whose `people` includes that account shows the same post with the same likes and comments, up to the last time that phone was used. `tools/check.mjs` complains if two phones tell it differently. `"signed": "ana"` says whose account a phone is signed in to, if it is not the owner's.

A post with `"vid": "ride"` plays `ride.mp4`, with `ride.webp` as the still. Both go in the case folder. For the video app:

```json
"videos": [{ "id": "v1", "vid": "ep1", "title": "hello", "len": 16, "views": "9 views", "t": "2026-10-18", "subs": "6 followers", "lines": [[0.5, "what is said, as captions"]], "says": [["ana.r", "nice", "2026-10-18", 2]] }]
```

`tools/clips.py` makes shaky, badly lit clips by moving a camera around inside a 360 degree photo. `tools/handheld.py` takes a video that is too smooth and films it the way a person would: shaking, bumps, blur, lost focus, noise and a dip at the end when they reach for the button.

Things to dig in:

```json
"people": { "ana.r": { "who": "ana", "name": "Ana", "bio": "sister of @leo.p", "fans": 40 } },
"more": [{ "id": "g2", "who": "ana", "at": "ana.r", "t": "2025-06-01T10:00", "text": "a post only on her own page", "likes": 2 }],
"shots": [["screenshot.webp", "2026-11-30T12:00", "Glance"]],
"history": [["2026-11-30T09:00", "How to say sorry", "plainanswers.web", "sorry"]],
"pages": { "sorry": { "site": "plainanswers.web/sorry", "title": "How to say sorry", "body": [["p", "Mean it."], ["h", "Then"], ["p", "Bring cake."]] } },
"voicemail": { "pin": "0102", "msgs": [["vm1", "2026-11-30T14:00", "Bakery", 12, "vm", [[0, "[a voice]"]]]] },
"attic": { "name": "Attic", "user": "leo.p", "hint": "first pet", "code": ["biscuit"], "photos": [["gone.webp", "2026-11-30T12:41", "No location"]], "files": [] }
```

A tap on a name in Glance opens that person. The hint for `attic` only shows after one wrong password.

Blink, the app where messages vanish, is shared too. It goes at the top of `case.json`, next to `phones`, and each pair is written once:

```json
"blinks": [{ "a": "leo", "b": "ana", "streak": 41, "log": [["2026-11-30T08:10", "leo", "look at this", { "img": "door.webp", "saved": 1 }], ["2026-11-30T08:12", "ana", "why is it open"]] }]
```

`"blink": 0` on a phone leaves it out.

A phone can also have a `live` conversation. `cases/margaret` has one.

`me` can not be used as a phone id. It is the player's own phone.

A flip phone uses `inbox`, `sent`, `drafts`, `contacts`, `pics`, `cal` and `alarms` instead. The example has one.

`"play"` picks the game on the phone, and `"game"` is the scores already on it, such as `[["ana", 40], ["leo", 12]]`. The games are `moth`, `blackout` (turn off the lights), `hunch` (guess the word), `patience`, `orders` (stack burgers) and `jacks` (draw poker). A flip phone has `worm` or `paddle`. `none` leaves it out. Give everybody a different one.

`"device"` fills in the Settings app: `batt`, `health`, `used`, `ring`, `mail`, `soft`, `avg`, `week`, `screen` and `bt`. See `cases/margaret/case.json`. Leave it out and Settings makes do with less.

### Papers

```json
{
  "id": "slip", "look": "receipt", "name": "Bakery receipt",
  "title": "RISE & SHINE", "sub": "Bakery",
  "lines": [["CHOC CAKE 9IN", "24.00"], { "hand": "for tuesday!! ana" }]
}
```

| Key | What it does |
|---|---|
| `look` | `form` `print` `ledger` `lined` `receipt` `fax` `bill` `cal` `photo` |
| `name` | What it is called in the evidence bag |
| `org`, `title`, `sub`, `no` | The heading, and a number in the corner |
| `photo`, `cap` | A photo clipped into the page, and its caption |
| `face` | A small portrait in the corner. A `who` line can have a `face` too |
| `stamp` | A word stamped across it, such as `CLOSED` |
| `blood` | `thumb` or `smear`. Use it once |
| `fold` | `1` for a letter that was folded in three |
| `mug` | A coffee ring: `[left %, top %, turn]` |
| `img` | For the `photo` look only: the picture. It needs no `lines` |

A line can be text, `["Label", "value"]`, `{ "hand": "..." }` for handwriting, `{ "who": "Name", "t": "..." }` for a statement, or `{ "table": [["Date", "Amount"], ["Nov 2", "$40"]] }`. The first row of a table is its heading. `{ "cal": "2014-08", "ring": [23], "x": [[9, "dentist"]] }` is a month with a day ringed and a note.

To tear a paper up, give it `"torn": "<box name>"` and add a `torn` job for it to the report. `below` is a line from the police that is not on the torn part.

Inside text, `**this**` is bold, `__this__` is underlined and `[[this]]` is blacked out. Black out the worst part instead of writing it.

### Evidence ids

| What | Id |
|---|---|
| A message | `<phone>.<thread>.<number>`, counting from 0. `yellow.ana.1` is "What cake!!" |
| A flip phone message | `<phone>.in.0`, `<phone>.out.0`, `<phone>.dr.0` |
| A photo | `p.<file name>` |
| A note, a mail, a recording, a voicemail | Its own id |
| A call, a remembered Wi-Fi | `<phone>.call.0`, `<phone>.wifi.0` |
| A saved web page | `<phone>.web.<page>` |
| A post on Glance | `<phone>.post.<post id>` |
| A paper | `d.<paper id>` |

### The report

Each entry is one block with a send button. Only one block shows at a time, unless it has `"extra": true`. Each part is a box: a `slot` for evidence, a `pick` from a list, or a `do`, which is a job to do by hand.

```json
{
  "id": "cake",
  "parts": [
    { "slot": "said", "label": "Where he admits it", "look": "On the yellow phone.",
      "ok": ["yellow.ana.3"], "wrong": "That isn't admitting anything." },
    { "pick": "who", "label": "Who ate the cake?", "options": ["ana", "leo"], "ok": "leo",
      "wrong": { "ana": "Ana reported it." } }
  ],
  "right": "Already cut. Sure it was."
}
```

`label` says what goes in the box. `look` says roughly where it is. Players who asked for no help do not see `look`.

Ask for a name and for proof in the same block. Otherwise people guess.

Jobs and picks have to be answered. Boxes for evidence are optional when there is a job or a pick in the same block. In a block with only evidence, the first box has to be filled. Add `"must": true` to a box that can not be left empty.

### Other answers, near misses and extra evidence

`"fair"` keeps people from being told no for a good answer. All of it is optional.

```json
"fair": {
  "slots": { "said": {
    "also": ["yellow.ana.5"],
    "near": { "yellow.ana.1": "He's dodging the question there. Does he ever admit it?" } } },
  "picks": { "who": { "ana": "I thought so too. Look at who had the knife." } },
  "more": { "cake": ["yellow.ana.0", "p.crumbs.webp"] },
  "bare": { "cake": "Leo. I'd have liked some proof, but fine." },
  "same": [["d.receipt", "yellow.shop.2"]]
}
```

- `also` counts as much as `ok`.
- `near` is handed back with your line and costs nothing. Sent a second time it is accepted for half.
- `more` lists what is worth something as extra evidence, by block.
- `bare` is said instead of `right` when boxes were left empty. `right` often talks about the evidence, so write this one too.
- `same` groups things that prove the same point, so two of them can not fill two boxes.

The grade comes from `js/grade.js`. A job or pick is worth 4 and loses 2 for every wrong answer. A box is worth 3 and loses 1 for every wrong thing. If it was left empty but the right thing is in the bag, it is worth half. Extra evidence adds 1, up to 2 a block, and takes 1 off if it has nothing to do with the question.

### Things T. can look up

```json
"lookup": [["Ana Park", 0, "Lives next door. Reported a missing pie in 2019."]]
```

The number is the folder it turns up in, counting from 0. After that comes one text each.

### Words in photos

```json
"read": { "note.webp": { "title": "Note on the fridge", "lines": ["DO NOT EAT", ["Signed", "Ana"], { "hand": "too late" }] } }
```

This gives the photo a magnifying glass that shows the words as plain text. Papers have one already.

### Jobs

`{ "do": "sum", "tool": "num", "label": "...", "look": "...", "wrong": "...", ... }`

| Tool | What the player does | Needs |
|---|---|---|
| `num` | Works out a number on a calculator | `ok`, and `unit` such as `$` |
| `order` | Drags cards into order | `items` with `id`, `t` and a short `s`. `ok` is the ids in order |
| `pulse` | Ticks the nights on a watch that belong to somebody else | `nights` and `ok`, both lists of pulse ids, `whose` and `note` |
| `match` | Ticks the odd ones out, or the only one that fits | `items`, each with `id`, `name` and either `img` or `bars` (a list of numbers, one an hour). `ok` is a list of ids. `tick` goes on the button, such as `Not signed by Hal`. `sub` is a line of help that is left out at the hardest setting |
| `spot` | Puts a pin on a drawing | `svg` with a `viewBox` of `0 0 600 700`, and `ok` as `[x, y, width, height]` |
| `torn` | Puts a paper back together | `paper`, `rows`, `cols`, `seed` |
| `rings` | Sets three distances and drops a pin | `map`, `towers`, `at`, `r` |
| `scrub` | Finds one clear frame | `sheet`, `cols`, `n`, `ok` |
| `tune` | Turns two knobs until a voice clears | `sound`, `len`, `knobs`, `at`, `words` |
| `state` | Gets into an account | `open`, such as `yellow.attic` or `yellow.vm` |

Do not use the same tool in two folders running.

### Help

```json
"help": { "said": ["he said it to ana", "the yellow phone, Messages, Ana. the last one"] }
```

The key is the box, or `lock.<phone>`, `lock.<phone>.attic` and `lock.<phone>.vm` for a password. Write up to three hints, and make the last one close to the answer.

### Events

```json
{ "after": "open:yellow", "wait": 25, "say": ["A line from Okafor."] }
```

`after` is `start`, `open:<phone>`, `bag:<evidence id>`, `folder:<folder id>`, `chat:<phone>` or `solved:<report id>`. `wait` is in seconds. An event can `say` lines, play a `sound` (`knock` `steps` `thud` `buzz`) or turn the `lights` `off` or `on`. `"fall": "<watch>"` sets off the fall alarm on a watch. Give that watch `"answer"`, three lists of lines: for nobody answering, for "I'm OK" and for "Call for help". `"before": "<report id>"` drops an event once that report has been accepted.

## Photos

Use your own, or CC0 ones, and add them to `CREDITS.md`. Remove the location from your own photos first. Show people only with their permission.
