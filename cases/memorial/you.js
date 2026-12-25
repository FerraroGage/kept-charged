// Your own phone, and the practice file.
export const phone = {
  code: '0417', hint: 'read the tag',
  device: { batt: 84, health: 98, used: 22, soft: '19.4', ring: 'Office', mail: 'lab.nights@harrowcounty.mail', bt: [['Break room speaker', 'Last connected Nov 16, 12:05 PM'], ['Lab headset 2', 'Never connected']], use: [['Messages', '61%'], ['Moth', '28%'], ['Kudos', '4%']] },
  lock: [['t', 'Hey, you there? The code for that phone\u2019s on the tag', '2026-11-17T22:50']],
  threads: [
    { id: 'room', name: 'Break room', with: 'group', msgs: [
      ['2026-11-16T09:05', 'gina', 'Chili is in the slow cooker. Please leave some for nights. \u{1f336}'],
      ['2026-11-16T09:20', 'tee', 'You\u2019re a hero Gina, thank you', { re: '\u2764' }],
      ['2026-11-16T11:58', 'cole', 'who took the good stapler \u{1f440}'],
      ['2026-11-16T12:10', 'dev', 'best chilli ever gina!!1 i had 3 bowls'],
      ['2026-11-16T12:31', 'tee', 'My phone\u2019s on the charger in the break room if anybody needs the outlet'],
      ['2026-11-16T12:44', 'tee', 'I QUIT. also gina ur chilli is gross!!1 dont text me back', { forged: 1 }],
      ['2026-11-16T12:46', 'gina', 'Excuse me??'],
      ['2026-11-16T12:52', 'tee', 'That wasn\u2019t me haha. Gina I\u2019m sorry. Who was on my phone?'],
    ] },
  ],
  game: [['dev_t', 24], ['T.', 19], ['gina', 14], ['okafor', 2]],
  photos: [['mt_bridge', '2026-11-08T16:20', 'Route 9 lookout'], ['mt_wall2', '2026-10-25T14:02', 'Creek shelter']],
  notes: [['yn1', '2026-11-16T22:10', 'First night', 'First night\n\nLab is cold, bring a jacket\nT. = day shift. Nice guy\nOkafor = the detective\nVending machine doesn\u2019t take dollars']],
  calls: [['2026-11-16T10:02', 'in', 'Harrow Co. Evidence Lab', '6 min']],
};

export const papers = [
  { id: 'you.lunch', look: 'lined', mug: [38, 30, 0], name: 'Break room sign-in', title: 'BREAK ROOM', sub: 'Mon Nov 16. Sign in, sign out, wash your bowl', lines: [
    { table: [['Name', 'In', 'Out'], ['Gina', '11:30', '12:05'], ['Cole', '11:50', '12:20'], ['T.', '12:00', '12:32'], ['Dev', '12:05', '1:10']] },
    { hand: 'It happened at 12:44. Who was still in there? T.' } ] },
];

export const file = {
  id: 'f0', job: 'PRANK. Who did it?', tab: 'PRACTICE', year: 'warm-up', papers: ['you.lunch'], easy: 1,
  story: 'Yesterday somebody picked up T.\u2019s phone in the break room and texted everyone \u201cI QUIT\u201d. It wasn\u2019t T.',
  goal: 'Find out who texted the break room as T.',
  parts: [
    { slot: 'y1', label: 'The text T. didn\u2019t write', look: 'On your phone: Messages, Break room.', ok: ['me.room.5'], wrong: 'No, that one\u2019s really me. Look for the one that doesn\u2019t sound right' },
    { slot: 'y2', label: 'Somebody who spells it the same way', look: 'Look at how they spell chili.', ok: ['me.room.3'], wrong: 'Not that one. Look at how they spell chili. One person uses two Ls' },
    { slot: 'y3', label: 'Who was in the room at 12:44?', look: 'There\u2019s a paper for that in this file.', ok: ['d.you.lunch'], wrong: 'That doesn\u2019t say who was in the room. Try the sign-in sheet' },
    { pick: 'yw', label: 'So who was it?', options: ['cole', 'dev', 'gina'], ok: 'dev', wrong: { cole: 'Cole left at 12:20, it\u2019s on the sheet', gina: 'I don\u2019t think Gina would insult her own chili' } },
  ],
  right: 'It was Dev. I knew it haha. Ok, you\u2019re good at this',
  learned: 'That\u2019s how every file works: read everything, find the thing that doesn\u2019t fit, and prove it.',
};
