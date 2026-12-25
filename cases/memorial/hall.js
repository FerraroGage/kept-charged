// File 4: everything together. Who did it, and where is she?
export const papers = [
  { id: 'hall.people', look: 'form', name: 'Who\u2019s who', no: '1 of 1', title: 'PEOPLE AT THE HALL', org: 'Interviews, Nov 10 to 16, 2026', lines: [
    { face: 'id_pryce', who: 'Alan Pryce, 71', t: 'Organist and treasurer. Has the only blower room key. Led the 2008 search. Says he was "at the organ" all three nights.' },
    { face: 'id_ruth', who: 'Ruth Amberley, 68', t: 'House manager. Runs the lost and found. Goes home at 9:30 every night. Turned in all three phones.' },
    { face: 'id_frank', who: 'Frank Voss, 59', t: 'Caretaker. Gives ghost tours. Lives across the road. Says he was asleep, and that the hall is hungry.' },
    { face: 'id_martin', who: 'Martin Sayle, 63', t: 'Runs the hall. Signs the money papers. Says he never read them. At the gala party till 2:00 each year. Forty people saw him.' } ] },
  { id: 'hall.power', look: 'bill', fold: 1, name: 'Power bill', title: 'FALLS POWER & LIGHT', sub: 'Statement, Nov 14, 2026', lines: [
    ['Account', 'Estate of Margaret PRYCE'], ['Service at', '41 Alder Court'], ['Status', 'House empty since 2014'],
    { bars: [['Sep', 9], ['Oct', 10], ['Nov 1-8', 9], ['Nov 9-14', 78]] },
    'Use this week is nine times higher than normal. If you did not expect this, check for a heater left on.',
    { hand: 'Nobody\u2019s lived there since 2014. Why is the heat on? T.' } ] },
  { id: 'hall.style', look: 'lined', mug: [52, 44, 210], name: 'How the texts are written', title: 'THREE TEXTS, ONE WRITER?', sub: 'From the lab. Read the odd bits out loud', lines: [
    { table: [['2008', '2014', '2026'], ['untill', 'untill', 'untill'], ['7.40', '8.15', '9.20'], ['my self', '\u2014', 'can not']] },
    'Two habits in all three. "Until" with two Ls. Times written with a **dot**, not two dots.',
    { hand: 'A lot of people do one of these. Who does both?' } ] },
  { id: 'hall.drawer', look: 'form', name: 'The drawer', no: 'ITEM 1', title: 'PROPERTY REPORT', org: 'Harrow County Evidence Lab', lines: [
    ['Found', 'Bottom drawer, lost and found, Memorial Hall'], ['By', 'R. Amberley, who called us'],
    'Three phones, each wrapped in a clean dish towel with its own charger. The red phone\u2019s battery is not the original. It was made in **2017**.',
    'Taped inside the drawer: a page of tally marks in pencil, one for every **Sunday** since January 2009.',
    'There are six messages on the red phone that were typed and never sent. They are **not** from the person we want.' ] },
];

export const file = {
  id: 'f4', after: ['f1', 'f2', 'f3'], job: 'WHO DID IT? Three people, one building', tab: 'MEMORIAL HALL', year: 'all three', papers: ['hall.style', 'hall.people', 'hall.power', 'hall.drawer'],
  story: 'Same hall, same weekend, same hat. One man sent all three of those texts, and everybody in this folder knows him. Claire has been gone nine days, and somebody is keeping a house warm.',
  goal: 'Name him. Find her.',
  sections: [
    { id: 'who', title: 'Who wrote the three texts?', parts: [
      { pick: 'who', label: 'Name', options: ['martin', 'pryce', 'ruth', 'frank'], ok: 'pryce', wrong: {
        ruth: 'I looked at her too. She spells it \u201cuntill\u201d, but she writes 9:30 with a colon. It has to be somebody who does both.', frank: 'He writes his times with a dot, but he doesn\u2019t spell it \u201cuntill\u201d. It has to be somebody who does both.', martin: 'Forty people saw Sayle at the party. He signed things he shouldn\u2019t have, but it\u2019s not him.' } },
      { slot: 's1', label: 'Something he wrote as himself, with the same habits', look: 'He\u2019s on all three phones.', style: 1, wrong: 'That won\u2019t do it. I need something he sent under his own name, with \u201cuntill\u201d or a time with a dot in it.' },
      { slot: 's2', label: 'The words from the voicemail, in writing', look: 'He has said it before.', ok: ['cb.crew.5'], wrong: 'That\u2019s not what he said on the voicemail. Listen to it again if you need to.' },
      { slot: 's3', label: 'Something only the man in the photo could know', look: 'He knew what time it was.', ok: ['p.ws_comment'], wrong: 'Anyone could have known that. The report has her last seen at 11:15, so I need something about after that.' } ],
      right: '11:30. We never released that. The only people who knew were Jo and whoever was in there with her. He ran the search for her. He sat with her mother.' },
    { id: 'place', title: 'Where is Claire?', parts: [
      { pick: 'place', label: 'Place', options: [['blower', 'Blower room, Memorial Hall'], ['shop', 'Scene shop, Memorial Hall'], ['trail', 'Miller Creek trail'], ['shelter', 'The creek shelter'], ['colonnade', 'Founders Colonnade'], ['alder', '41 Alder Court']], ok: 'alder', wrong: { '*': 'I sent a car and nobody\u2019s there. Go back to where that text was sent from, and look at the lamp in her photo.' }, cost: 1 },
      { slot: 'r1', label: 'A photo from inside that house', look: 'Somebody has been in there before her.', ok: ['p.cb_piano_room', 'p.cb_piano_door'], wrong: 'I don\u2019t think that\u2019s the house. Look at the lamp in her photo and find another one like it.' },
      { slot: 'r2', label: 'Proof she\u2019s there now', look: 'A picture, or a bill.', ok: ['p.wr_sconce', 'p.wr_floor', 'd.hall.power'], wrong: 'That doesn\u2019t show me she\u2019s there now.' } ],
      right: 'Same lamp. That\u2019s his mother\u2019s house. I\u2019m sending everybody.' },
    { id: 'keeper', extra: 1, title: 'And who kept the phones charged?', parts: [
      { pick: 'keeper', label: 'Name', options: ['martin', 'pryce', 'ruth', 'frank'], ok: 'ruth', wrong: { '*': 'I don\u2019t think so. Read the drafts on the red phone again. Whoever wrote those is who I mean.' } } ],
      right: 'Every Sunday for eighteen years. I\u2019ll go talk to her in the morning. I don\u2019t think she\u2019s in trouble.' },
  ],
};
