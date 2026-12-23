# Adding phones and cases

Everything here is a folder and a text file. Run `node tools/check.mjs` after a change. It lists what is missing or misspelled. The game does the same: a broken case shows its problems on screen.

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
| `apps`, `dock` | Optional. Lists of `[app, label, icon, colour class]`. Left out, it uses the ones from its skin |
| `css` | Optional file in the same folder for changes to the screens |
| `module` | Optional script, for a device that is not a phone |

Apps: `messages` `photos` `calls` `notes` `sounds` `mail` `calendar` `maps` `browser` `settings` `camera` `weather` `social` `video` `game`. An app with nothing in it says it has no connection.

Do not copy a real brand's name, logo or icons. Invent one.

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

`kit` has `data` (what the case put on it), `h` to make elements, `snd` for sounds, `on` and `emit`, `bag(id)` and `isBagged(id)`. Give an element `data-id="<evidence id>"` and holding a thumb on it bags it.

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
| `job` | The red line on the folder, such as `THEFT. Who did it?` |
| `story` | What happened, in two or three sentences |
| `date` | Written on the folder tab |
| `people` | Everyone, as `"key": "Full Name"` |
| `phones` | One to three phones. One of them can be a flip phone |
| `papers` | Reports, receipts and photos in the folder |
| `given` | Evidence that is already bagged |
| `intro`, `outro` | Lines from Okafor |
| `report` | The form. Solving every block ends the case |
| `help` | Hints for each box, smallest first |
| `who` | The answer to "who are these people?" |
| `events` | Things that happen while playing |
| `ending` | One page per line |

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

Make a code something a friend would guess, and put the clue on the lock screen or in the folder. A birthday text from yesterday is enough.

Extras, all optional. The phone model needs the matching app (`social`, `video`, `game`) in its `apps`:

```json
"feed": [{ "id": "g1", "who": "ana", "at": "ana.r", "img": "cake.webp", "t": "2026-11-30T12:00", "text": "it's for tuesday", "likes": 4,
  "says": [["yellow.g.0", "leo", "leo.p", "what is", "2026-11-30T12:05"]] }],
"videos": [{ "id": "v1", "title": "How to cut a cake", "img": "cake.webp", "len": 20, "views": "3 views", "t": "2026-11-01", "lines": [[0, "hi"], [5, "get a knife"]] }],
"game": [["leo", 40], ["ana", 12]]
```

A comment in `says` can be used as evidence. Its id is the first thing in the list.

`me` can not be used as a phone id. It is the player's own phone.

A flip phone uses `inbox`, `sent`, `drafts`, `contacts`, `pics`, `cal` and `alarms` instead. The example has one.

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
| `look` | `form` `print` `ledger` `lined` `receipt` `fax` `bill` `photo` |
| `name` | What it is called in the evidence bag |
| `org`, `title`, `sub`, `no` | The heading, and a number in the corner |
| `photo`, `cap` | A photo clipped into the page, and its caption |
| `face` | A small portrait in the corner. A `who` line can have a `face` too |
| `stamp` | A word stamped across it, such as `CLOSED` |
| `blood` | `thumb` or `smear`. Use it once |
| `img` | For the `photo` look only: the picture. It needs no `lines` |

A line can be text, `["Label", "value"]`, `{ "hand": "..." }` for handwriting, `{ "who": "Name", "t": "..." }` for a statement, or `{ "table": [["Date", "Amount"], ["Nov 2", "$40"]] }`. The first row of a table is its heading.

Inside text, `**this**` is bold, `__this__` is underlined and `[[this]]` is blacked out. Black out the worst part instead of writing it.

### Evidence ids

| What | Id |
|---|---|
| A message | `<phone>.<thread>.<number>`, counting from 0. `yellow.ana.1` is "What cake!!" |
| A flip phone message | `<phone>.in.0`, `<phone>.out.0`, `<phone>.dr.0` |
| A photo | `p.<file name>` |
| A note or a mail | Its own id |
| A paper | `d.<paper id>` |

### The report

Each entry is one block with a send button. Each part is a box: a `slot` for evidence or a `pick` from a list.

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

### Help

```json
"help": { "said": ["he said it to ana", "the yellow phone, Messages, Ana. the last one"] }
```

The key is the box. Write up to three hints, and make the last one close to the answer.

### Events

```json
{ "after": "open:yellow", "wait": 25, "say": ["A line from Okafor."] }
```

`after` is `start`, `open:<phone>`, `bag:<evidence id>` or `solved:<report line, from 1>`. `wait` is in seconds. An event can `say` lines, play a `sound` (`knock` `steps` `thud` `buzz`) or turn the `lights` `off` or `on`.

## Photos

Use your own, or CC0 ones, and add them to `CREDITS.md`. Remove the location from your own photos first. Show people only with their permission.
