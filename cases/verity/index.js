// The built-in case. Each folder on the bench is one file here.
import * as you from './you.js';
import * as jo from './jo.js';
import * as curtis from './curtis.js';
import * as wren from './wren.js';
import * as hall from './hall.js';
export { LIVE } from './tonight.js';
export { HELP, WHO, RECAP } from './help.js';

export const PEOPLE = {
  tee: 'T. (day shift)', okafor: 'Det. Okafor', dev: 'Dev Tull', cole: 'Cole Baird', gina: 'Gina Salerno',
  jo: 'Jo Pruitt', curtis: 'Curtis Bell', wren: 'Wren Halloway',
  mama: 'Lorraine Pruitt', deb: 'Deb Bell', pip: 'Pip Okada', kelsey: 'Kelsey',
  pryce: 'Alan Pryce', ruth: 'Ruth Amberley', teddy: 'Teddy Voss', martin: 'Martin Sayle',
};
export const PHONES_IN = {
  me: { ...you.phone, model: 'work', wall: 'mt_bridge', owner_id: 'you', called: 'your phone' },
  jo: { ...jo.phone, model: 'kestrel', wall: 'jo_stage', owner_id: 'jo', called: 'red flip phone' },
  cb: { ...curtis.phone, model: 'orrin', wall: 'home_shop', owner_id: 'curtis', called: 'taped phone' },
  wh: { ...wren.phone, model: 'vela', wall: 'home_hall', owner_id: 'wren', called: 'orange phone' },
};
export const FILES = [you.file, jo.file, curtis.file, wren.file, hall.file];
export const PAPERS = [you, jo, curtis, wren, hall].flatMap((m) => m.papers);
