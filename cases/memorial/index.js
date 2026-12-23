// The built-in case. Each folder on the bench is one file here.
import * as you from './you.js';
import * as jo from './jo.js';
import * as curtis from './curtis.js';
import * as claire from './claire.js';
import * as hall from './hall.js';
export { LIVE } from './tonight.js';
export { HELP, RECAP } from './help.js';
export { TALK, SHOW, SHRUG, WAIT, NONE } from './talk.js';

export const PEOPLE = {
  tee: 'T. (day shift)', okafor: 'Det. Okafor', dev: 'Dev Tull', cole: 'Cole Baird', gina: 'Gina Salerno',
  jo: 'Jo Pruitt', curtis: 'Curtis Bell', claire: 'Claire Halloway',
  mama: 'Lorraine Pruitt', deb: 'Deb Bell', kate: 'Kate Okada', kelsey: 'Kelsey',
  pryce: 'Alan Pryce', ruth: 'Ruth Amberley', frank: 'Frank Voss', martin: 'Martin Sayle',
};
export const PHONES_IN = {
  me: { ...you.phone, model: 'work', wall: 'mt_bridge', owner_id: 'you', called: 'your phone' },
  jo: { ...jo.phone, model: 'kestrel', wall: 'us_jo', owner_id: 'jo', called: 'red flip phone' },
  cb: { ...curtis.phone, model: 'orrin', wall: 'us_curtis', owner_id: 'curtis', called: 'taped phone' },
  wh: { ...claire.phone, model: 'vela', wall: 'us_claire', owner_id: 'claire', called: 'orange phone' },
};
export const FILES = [you.file, jo.file, curtis.file, claire.file, hall.file];
export const PAPERS = [you, jo, curtis, claire, hall].flatMap((m) => m.papers);
