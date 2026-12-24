// The built-in case. Each folder on the bench is one file here.
import * as you from './you.js';
import * as jo from './jo.js';
import * as curtis from './curtis.js';
import * as claire from './claire.js';
import * as hall from './hall.js';
export { LIVE } from './tonight.js';
export { HELP, RECAP } from './help.js';
export { FAIR } from './fair.js';
export { LOOK } from './lookup.js';
export { TALK, LEAVE, SHOW, SHRUG, NONE } from './talk.js';

export const PEOPLE = {
  tee: 'T. (day shift)', okafor: 'Det. Okafor', dev: 'Dev Tull', cole: 'Cole Baird', gina: 'Gina Salerno',
  jo: 'Jo Pruitt', curtis: 'Curtis Bell', claire: 'Claire Halloway',
  mama: 'Lorraine Pruitt', deb: 'Deb Bell', kate: 'Kate Okada', kelsey: 'Kelsey',
  pryce: 'Alan Pryce', ruth: 'Ruth Amberley', frank: 'Frank Voss', martin: 'Martin Sayle',
};
export const PHONES_IN = {
  me: { ...you.phone, model: 'work', wall: 'w_county', owner_id: 'you', called: 'your phone' },
  jo: { ...jo.phone, model: 'kestrel', wall: 'us_jo', owner_id: 'jo', called: 'red flip phone' },
  cb: { ...curtis.phone, model: 'orrin', wall: 'us_curtis', owner_id: 'curtis', called: 'taped phone' },
  wh: { ...claire.phone, model: 'vela', wall: 'us_three', owner_id: 'claire', called: 'orange phone' },
};
/* Blink, between two people. It looks the same from both phones */
export const BLINKS = [
  { a: 'claire', b: 'kate', streak: 96, log: [['2026-10-24T11:12', 'claire', 'my office today', { img: 'wr_pillars', saved: 1 }], ['2026-10-24T11:15', 'kate', 'u dont have a job'], ['2026-11-05T16:22', 'claire', 'this creek is a LIE', { img: 'wr_shelter' }], ['2026-11-08T17:20', 'kate', 'theres soup on the stove'], ['2026-11-08T17:21', 'claire', 'marry me'], ['2026-11-09T01:10', 'kate', 'open this pls', { img: 'us_claire', fresh: 1, y: 74 }]] },
];
/* who goes on the board when the case is over */
export const WANTED = { name: 'Alan Pryce', photo: 'id_pryce' };
export const FILES = [you.file, jo.file, curtis.file, claire.file, hall.file];
export const PAPERS = [you, jo, curtis, claire, hall].flatMap((m) => m.papers);

/* what is written in the photos, word for word, for the magnifying glass */
export const READ = {
  jo_slip: { title: 'Harrow Falls Savings, night deposit', lines: [['Date', 'Fri 11/7/08'], ['Account', 'Harrow Memorial Hall Restoration'], ['Cash', '$2,310.00'], ['Checks', '$640.00'], ['Total', '$2,950.00'], { hand: 'I counted 3,310 cash!! AGAIN' }] },
  cb_badge: { title: 'Work badge', lines: ['MEMORIAL HALL', 'JO PRUITT', 'Box office, 2008 season'] },
  wr_rota: { title: 'Memorial Hall night drop, November 2008', lines: ['Whoever is listed takes the bag to the bank slot. No swaps without telling Ruth.', { table: [['Date', 'Show', 'Count', 'Takes the drop'], ['Sat Nov 1', 'Chamber series', 'Jo', 'Martin'], ['Sun Nov 2', 'Matinee', 'Jo', 'Ruth'], ['Fri Nov 7', 'Gala, night one', 'Jo', 'Frank (crossed out), Alan'], ['Sat Nov 8', 'Gala, night two', 'Jo', 'Martin (crossed out), Alan'], ['Fri Nov 14', 'Organ recital', '', 'Alan'], ['Sat Nov 15', 'Film night', '', 'Frank']] }, { hand: 'F. on ladder Fri, A. kindly offered. R.A.' }] },
  wr_keys: { title: 'Key log 2014, blower room', lines: [{ table: [['Out', 'Name', 'Back'], ['Fri Oct 24', 'F. Voss', 'same day'], ['Sun Nov 2', 'C. Bell', 'same day'], ['Sun Nov 9', 'C. Bell', 'never came back'], ['Mon Nov 10', 'new lock fitted', '']] }, { hand: 'one key only, w/ A.P.' }] },
  ws_comment: { title: 'Comments on \u201cep 2 is up. the girl in 14C\u201d', lines: [['kate.okada', 'i cried at work'], ['frank.voss', 'she dont like being called the girl'], ['alan.pryce.organ', 'You have a kind voice, Miss Halloway, but you have made some errors. She did not sit in 14C. She was stood by the work bench at 11.30 and she was not frightened. Let her rest untill she is ready.']] },
  ws_fund: { title: 'Harrow Memorial Hall Restoration Fund, filing for 2008', lines: [['Tickets and gifts', '$61,200'], ['Spent on the building', '$19,400'], ['Contractors, see ledger', '$38,650'], ['Left in the account', '$3,150'], ['Signed', 'M. Sayle and Alan Pryce'], 'Two signatures. No audit requested.'] },
  wr_clip: { title: 'The Harrow Falls Ledger, Thursday, November 20, 2008', lines: ['Search ends after missing clerk texts home', 'The search for Joanna Pruitt, 22, was called off Wednesday after her mother received a message from the young woman\u2019s phone saying she was safe.', 'Miss Pruitt, who worked the box office at Harrow Memorial Hall, was last seen locking up after the Founders Gala on November 8.', '\u201cShe is a grown woman and she says she is fine,\u201d said Sheriff Lyle Oakes. \u201cWe have to respect that.\u201d', 'Volunteers had walked the Miller Creek trail for nine days. The effort was led by Alan Pryce, the hall\u2019s organist and treasurer, who called the news \u201can answered prayer.\u201d', 'House manager Ruth Amberley said the box office would stay closed this week. \u201cI would like to hear her voice,\u201d she said.'] },
};
