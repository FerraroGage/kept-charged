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

Apps: `messages` `photos` `calls` `notes` `sounds` `mail` `calendar` `maps` `browser` `settings` `camera` `weather`. An app with nothing in it says it has no connection.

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

Start from `cases/example`. The parts:

| Key | What it is |
|---|---|
| `title`, `label`, `note` | What is written on the drawer |
| `people` | Everyone, as `"key": "Full Name"` |
| `phones` | One to three phones. One of them can be a flip phone |
| `given` | Evidence that is already bagged |
| `intro`, `outro` | Lines from Okafor |
| `report` | The form. Solving every line ends the case |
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

A flip phone uses `inbox`, `sent`, `drafts`, `contacts`, `pics`, `cal` and `alarms` instead. The example has one.

### Evidence ids

| What | Id |
|---|---|
| A message | `<phone>.<thread>.<number>`, counting from 0. `yellow.ana.1` is "What cake!!" |
| A flip phone message | `<phone>.in.0`, `<phone>.out.0`, `<phone>.dr.0` |
| A photo | `p.<file name>` |
| A note or a mail | Its own id |

### The report

Each entry is one block with a send button. `parts` can be `text`, a `slot` for evidence or a `pick` from a list.

```json
{
  "parts": [
    { "text": "The cake was eaten by" },
    { "pick": "who", "options": ["ana", "leo"], "ok": "leo", "wrong": { "ana": "Ana reported it." } },
    { "text": "who admits it here:" },
    { "slot": "said", "ok": ["yellow.ana.3"], "wrong": "That isn't admitting anything." }
  ],
  "right": "Already cut. Sure it was."
}
```

Ask for a name and for proof in the same block. Otherwise people guess.

### Events

```json
{ "after": "open:yellow", "wait": 25, "say": ["A line from Okafor."] }
```

`after` is `start`, `open:<phone>`, `bag:<evidence id>` or `solved:<report line, from 1>`. `wait` is in seconds. An event can `say` lines, play a `sound` (`knock` `steps` `thud` `buzz`) or turn the `lights` `off` or `on`.

## Photos

Use your own, or CC0 ones, and add them to `CREDITS.md`. Remove the location from your own photos first. Show people only with their permission.
