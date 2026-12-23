// The case, as data. Nothing in here draws anything.
//
// A message is [time, from, text, extra].  from: 'me' is the phone's owner.
//   extra.forged  the owner did not write it
//   extra.tic     it shows a writing habit that matters
//   extra.img     a photo attached to it

export const PEOPLE = {
  jo: 'Jo Pruitt', curtis: 'Curtis Bell', wren: 'Wren Halloway',
  mama: 'Lorraine Pruitt', deb: 'Deb Bell', pip: 'Pip Okada', kelsey: 'Kelsey',
  marcus: 'Marcus Tull', dev: 'Dev Tull', cole: 'Cole Baird', gina: 'Gina Salerno',
  pryce: 'Alan Pryce', ruth: 'Ruth Amberley', teddy: 'Teddy Voss', martin: 'Martin Sayle',
};
export const SUSPECTS = ['martin', 'ruth', 'teddy', 'pryce', 'deb', 'pip'];

export const PLACES = [
  ['blower', 'Blower room, Verity Hall'],
  ['shop', 'Scene shop, Verity Hall'],
  ['trail', 'Miller Creek trail'],
  ['shelter', 'The creek shelter'],
  ['colonnade', 'Founders Colonnade'],
  ['alder', '41 Alder Court'],
];

/* ------------------------------------ the first phone: a small, silly case -- */

export const MT = {
  code: '0417',
  owner: ['Marcus Tull', '(509) 555-0417'],
  lock: [
    ['dev', 'ur code is STILL the last 4 of ur own number?? thats like leaving a key in the door', '2026-11-16T15:47'],
    ['gina', 'My CHILI?', '2026-11-16T15:58'],
  ],
  threads: [
    { id: 'gina', name: 'Gina (work)', with: 'gina', msgs: [
      ['2026-11-13T21:10', 'gina', 'Marcus, you are on at 4:00 Monday. Set an alarm. Set two.'],
      ['2026-11-13T21:14', 'me', 'haha yep. see u monday'],
      ['2026-11-15T12:30', 'gina', 'Did you take the good ladle home?'],
      ['2026-11-15T12:41', 'me', 'haha no?? why would i want the ladle'],
      ['2026-11-16T15:52', 'me', 'I QUIT. also ur chilli is bad!!1 dont text me back', { forged: 1 }],
      ['2026-11-16T15:57', 'gina', 'Excuse me??'],
      ['2026-11-16T15:58', 'gina', 'My CHILI?'],
    ] },
    { id: 'dev', name: 'Dev (my brother sadly)', with: 'dev', msgs: [
      ['2026-11-14T10:02', 'dev', 'can i borrow the truck'],
      ['2026-11-14T10:05', 'me', 'haha no'],
      ['2026-11-14T10:05', 'dev', 'WHY'],
      ['2026-11-14T10:06', 'me', 'the mailbox dev'],
      ['2026-11-14T10:06', 'dev', 'that mailbox came out of NOWHERE!!1'],
      ['2026-11-14T18:30', 'dev', 'mom made chilli and u missed it!!1', { tic: 1 }],
      ['2026-11-14T18:31', 'dev', 'what if u didnt have work monday. would u drive me places then'],
      ['2026-11-16T15:47', 'dev', 'ur code is STILL the last 4 of ur own number?? thats like leaving a key in the door'],
    ] },
    { id: 'cole', name: 'Cole', with: 'cole', msgs: [
      ['2026-11-12T19:20', 'cole', 'your chili is still in the fridge. it is growing'],
      ['2026-11-12T19:26', 'me', 'haha let it live'],
      ['2026-11-16T14:15', 'cole', 'you left your phone on the couch again'],
      ['2026-11-16T14:15', 'cole', 'i know you can\u2019t read this because it\u2019s on the couch'],
      ['2026-11-16T14:40', 'cole', 'this was on the fridge'],
      ['2026-11-16T14:40', 'cole', '', { img: 'mt_fridge' }],
    ] },
  ],
  photos: [['mt_bridge', '2026-11-08T16:20', 'Harrow Falls'], ['mt_wall2', '2026-10-25T14:02', 'Creek shelter'], ['mt_wall', '2026-10-25T14:01', 'Creek shelter']],
  calls: [['2026-11-16T16:05', 'in', 'Gina (work)', 'Missed (3)'], ['2026-11-15T11:10', 'out', 'Mom', '14 min']],
  notes: [['mt_n1', '2026-11-10T22:15', 'things dev owes me', 'things dev owes me\n\n1 mailbox\n1 side mirror\n$40\nan apology']],
  suspects: ['cole', 'dev', 'gina'],
};

/* ------------------------------------------------------------ 2008: Jo -- */

export const JO = {
  tip: 'You have not eaten out since Nov 7, 2008.',
  contacts: [['Curtis', '0142'], ['Kelsey', '0119'], ['MAMA', '0107'], ['Martin S', '0160'], ['Mr Pryce', '0138'], ['Ms Amberley', '0161'], ['Teddy V', '0155']],
  inbox: [
    ['2008-11-19T08:12', 'mama', 'Baby I got ur messages. thank God thank God. I dont understand but I love u. call when u can. mama'],
    ['2008-11-16T21:40', 'mama', 'its cold tonight did u take ur coat'],
    ['2008-11-14T18:22', 'mama', 'Mr Pryce has half the church out on the creek trail lookin for u. he has been so good to us. please baby'],
    ['2008-11-10T07:30', 'kelsey', 'jo ur mom called me. where r u'],
    ['2008-11-09T03:05', 'mama', 'its 3am I am callin the sheriff'],
    ['2008-11-09T01:40', 'mama', 'Joanna where are you'],
    ['2008-11-08T23:26', 'curtis', 'not me im home. prob pryce he never leaves lol'],
    ['2008-11-08T16:10', 'curtis', 'u left ur hoodie again. its in my locker. 2214'],
    ['2008-11-08T14:20', 'martin', "What do you mean short? Show me Monday. I'm sure it's a math thing. M"],
    ['2008-11-07T22:58', 'pryce', 'I have the bag, Joanna. There is no need to count it twice. You look tired. A. Pryce'],
    ['2008-11-07T21:12', 'martin', "Great house tonight!! 3rd sellout. You're a star. M"],
    ['2008-11-05T17:03', 'pryce', 'Rehearsal runs untill 9.15 on Thursday. Kindly leave the side door on the latch. A. Pryce', { tic: 1 }],
    ['2008-11-03T10:00', 'ruth', 'Joanna, the drop list is on my door. It is fixed untill December. No swaps. R. Amberley', { tic: 1 }],
    ['2008-11-01T12:44', 'teddy', 'boiler man comes 8.15 monday let him in if im not back. ta. teddy', { tic: 1 }],
    ['2008-10-31T19:02', 'teddy', 'dont sit in 14C. she dont like it. teddy'],
    ['2008-10-30T09:15', 'ruth', 'Please do not prop the lobby doors. I leave at 9:30 and I will not come back to shut them. R. Amberley'],
    ['2008-10-29T20:20', 'kelsey', 'r u still goin 2 portland w me in jan'],
  ],
  sent: [
    ['2008-11-19T09:02', 'mama', 'Thank you Mom. I love you too. Do not call, I can not talk at work.', { forged: 1 }],
    ['2008-11-18T18:41', 'mama', 'Mom, I am safe. I have gone away for a while and I will not be home untill I have sorted my self out. My bus is at 7.40. Please tell them to stop looking.', { forged: 1, tic: 1 }],
    ['2008-11-08T23:24', 'curtis', 'did u leave the organ on?? i can hear it. goin 2 turn it off then home'],
    ['2008-11-08T23:10', 'mama', 'closin up mama. home by 12 xo jo'],
    ['2008-11-08T16:15', 'curtis', 'ty ur the best. il get it 2moro'],
    ['2008-11-08T14:05', 'martin', 'friday drop was short AGAIN. i counted 3310 cash the slip says 2310. thats 3 times now. can we talk 2day'],
    ['2008-11-05T17:10', 'pryce', 'ok will do mr p'],
    ['2008-10-31T19:06', 'teddy', 'ur ghost ate my sandwich'],
    ['2008-10-29T20:24', 'kelsey', 'YES. savin every penny'],
    ['2008-10-27T22:50', 'mama', 'mama dont wait up. xo jo'],
  ],
  // Never sent. Nobody signed them.
  drafts: [
    ['2026-11-15T18:20', '', 'There is a third one in the drawer. I am calling the sheriff in the morning.'],
    ['2019-11-08T21:20', '', 'I will keep you charged untill someone comes for you. It is all I know how to do.', { tic: 1 }],
    ['2014-11-16T21:15', '', 'There is a second phone in the drawer. I did not put it there.'],
    ['2012-11-08T21:10', '', 'They want to throw out the lost and found. I told them no.'],
    ['2010-11-08T21:25', '', 'Your mother came to the matinee. She sat in 14C the whole time. I did not move her.'],
    ['2009-11-08T21:22', '', 'One year. I plug you in on Sundays, after I lock up. It is silly.'],
  ],
  calls: [
    ['2008-11-19T07:58', 'in', 'MAMA', 'missed'], ['2008-11-10T06:12', 'in', 'MAMA', 'missed x31'], ['2008-11-09T01:38', 'in', 'MAMA', 'missed x6'],
    ['2008-11-08T23:12', 'out', 'MAMA', '0:41'], ['2008-11-08T14:01', 'out', 'Martin S', 'no answer'], ['2008-11-07T23:20', 'out', 'Curtis', '12:03'],
  ],
  pics: [
    ['jo_dark', '2008-11-08T23:31', 'IMG_0114', { dark: 1 }],
    ['jo_slip', '2008-11-08T13:52', 'IMG_0113'],
    ['jo_seat', '2008-10-31T18:58', 'IMG_0109', { cap: '14C' }],
    ['jo_stage', '2008-10-30T17:20', 'IMG_0106'],
    ['jo_shop', '2008-10-28T15:11', 'IMG_0102'],
    ['jo_doors', '2008-10-25T22:40', 'IMG_0098'],
    ['jo_trail', '2008-10-12T11:06', 'IMG_0087'],
  ],
  notes: [
    ['jo_v1', '2008-11-08T23:33', 'VN_0008', 41, 'organ', [[1, '[a motor running]'], [5, '[one low organ note, held]'], [17, '[footsteps on boards, slow]'], [27, '[the note stops]'], [31, '[breathing, close to the phone]'], [37, '[a door]']]],
    ['jo_v0', '2008-10-31T19:10', 'VN_0007', 9, 'hum', [[1, '[humming, a kettle]']]],
  ],
  cal: [['2008-11-07', 'GALA nite 1'], ['2008-11-08', 'GALA nite 2. ask martin abt $$'], ['2008-11-10', 'get hoodie. boiler man'], ['2008-11-27', 'thxgiving @ mamas'], ['2009-01-16', 'PORTLAND!!!']],
  alarms: [['a1', '11:10 PM', 'call mama'], ['a2', '1:25 AM', 'go 2 SLEEP jo']],
};

/* -------------------------------------------------------- 2014: Curtis -- */

export const CB = {
  code: '2214',
  about: [['Phone', 'Curtis\u2019s Phone'], ['Software', '7.1.2'], ['SIM', 'None'], ['Battery', '100%, charging history: 604 Sundays'], ['Storage', '9 photos, 2 recordings']],
  lock: [
    ['deb', 'tried your voicemail pin. still your locker number, you dork. nothing on there', '2014-11-16T20:31'],
    ['deb', 'please', '2014-11-14T02:12'],
    ['missed', 'Deb (14)', '2014-11-13T09:40'],
    ['deb', 'who is deborah', '2014-11-10T06:58'],
  ],
  threads: [
    { id: 'deb', name: 'Deb', with: 'deb', msgs: [
      ['2014-10-19T13:02', 'me', 'moved a piano today. never again'],
      ['2014-10-19T13:02', 'me', '', { img: 'cb_piano_room' }],
      ['2014-10-19T13:03', 'me', 'alans moms place. 41 alder ct. she passed in the spring and he just keeps it like this. empty w the lights on'],
      ['2014-10-19T13:09', 'deb', 'thats so sad. also creepy'],
      ['2014-10-19T13:10', 'me', 'he gave me a sandwich'],
      ['2014-11-02T18:40', 'deb', 'hows the haunted house'],
      ['2014-11-02T18:44', 'me', 'leaky. somethin rattling in the blower room when the organ runs'],
      ['2014-11-02T18:45', 'deb', 'its the ghost'],
      ['2014-11-02T18:45', 'me', 'its a fan debs'],
      ['2014-11-09T21:48', 'me', 'deb i found something'],
      ['2014-11-09T21:49', 'me', 'behind the blower panel. thats what was rattlin'],
      ['2014-11-09T21:49', 'me', '', { img: 'cb_badge' }],
      ['2014-11-09T21:51', 'deb', 'is that the girl who ran off??'],
      ['2014-11-09T21:52', 'me', 'her keys are here too. and her coat. who runs off w no keys n no coat in november'],
      ['2014-11-09T21:53', 'deb', 'curtis call the cops'],
      ['2014-11-09T21:53', 'me', 'yep doin it now'],
      ['2014-11-09T22:04', 'me', 'huh. organs goin. thought i was the last one here'],
      ['2014-11-09T22:30', 'deb', 'did you call them'],
      ['2014-11-09T23:47', 'deb', 'curtis'],
      ['2014-11-10T06:55', 'me', 'Deborah, I am sorry for the scare. It was only an old costume box. I have taken work on a boat in Alaska and will be out of range untill spring. My flight is at 8.15.', { forged: 1, tic: 1 }],
      ['2014-11-10T06:58', 'deb', 'who is deborah'],
      ['2014-11-10T06:58', 'deb', 'nobody calls me that. mom doesnt even call me that'],
      ['2014-11-10T06:59', 'deb', 'curtis pick up the phone'],
      ['2014-11-14T02:12', 'deb', 'please'],
      ['2014-11-16T20:31', 'deb', 'tried your voicemail pin. still your locker number, you dork. nothing on there'],
    ] },
    { id: 'crew', name: 'Verity crew', with: 'group', msgs: [
      ['2014-11-07T09:02', 'martin', 'Gala weekend, people! Smile!'],
      ['2014-11-07T09:20', 'ruth', 'Lobby doors open at 6:30. I will hold the house untill 7:00 and not a minute after.', { tic: 1 }],
      ['2014-11-07T09:41', 'teddy', 'fridge in the shop died. dont eat what was in it'],
      ['2014-11-07T11:15', 'pryce', 'The organ tuner is with me untill 4.30. Quiet in the hall, please.', { tic: 1 }],
      ['2014-11-07T11:22', 'me', 'blower rooms makin that noise again. ill pull the panel sunday after strike'],
      ['2014-11-07T11:24', 'pryce', 'Curtis, do leave the blower room to me. It is a delicate instrument.'],
      ['2014-11-07T11:25', 'me', 'its a fan alan lol'],
      ['2014-11-07T11:31', 'teddy', 'got a point. it is a fan'],
      ['2014-11-09T20:20', 'me', 'strike is done. doin the blower panel then im out'],
      ['2014-11-09T20:31', 'teddy', 'im home already. last one out kills the ghost light. no wait leave it on'],
      ['2014-11-10T10:10', 'martin', 'Has anyone seen Curtis? Load-in started at 10:00'],
      ['2014-11-10T10:32', 'pryce', 'I heard he has gone to Alaska, if you can believe it. A young man\u2019s game.'],
      ['2014-11-10T10:40', 'ruth', 'He did not return the key.'],
    ] },
    { id: 'alan', name: 'Alan (organ)', with: 'pryce', msgs: [
      ['2014-10-18T16:30', 'pryce', 'Curtis, might I borrow your back on Sunday? My mother\u2019s piano must go before the house is listed. 10.30, if that suits. I shall provide lunch.', { tic: 1 }],
      ['2014-10-18T16:52', 'me', 'sure thing'],
      ['2014-10-19T14:15', 'pryce', 'You are a good man. I think the house is mine to keep a while longer. I can not bring my self to sell it.', { tic: 1 }],
      ['2014-10-19T14:20', 'me', 'no rush alan. sorry abt your mom'],
    ] },
    { id: 'teddy', name: 'Teddy V', with: 'teddy', msgs: [
      ['2014-10-22T08:05', 'teddy', 'took ur drill. back by 8.15 tomorrow', { tic: 1 }],
      ['2014-10-22T08:20', 'me', 'thats my good drill teddy'],
      ['2014-10-30T23:52', 'teddy', 'saw some one stood in the balcony 11.30 just now. thought it was u', { tic: 1 }],
      ['2014-10-30T23:55', 'me', 'im in bed'],
      ['2014-10-30T23:55', 'teddy', 'well it wasnt me i was lookin at it'],
    ] },
    { id: 'martin', name: 'Martin Sayle', with: 'martin', msgs: [
      ['2014-11-05T15:40', 'martin', "Are you the one telling Ruth I'm fudging the restoration books? Not funny."],
      ['2014-11-05T15:48', 'me', 'no?? i do lights'],
      ['2014-11-05T15:50', 'martin', "Alan does the books. I just sign them. I'd like that to be clear."],
    ] },
  ],
  photos: [
    ['cb_badge', '2014-11-09T21:47', 'Verity Hall'], ['cb_blower', '2014-11-09T21:31', 'Verity Hall'], ['cb_stage', '2014-11-08T22:50', 'Verity Hall'],
    ['cb_shop', '2014-11-02T14:12', 'Verity Hall'], ['cb_piano_door', '2014-10-19T10:41', 'Alder Ct'], ['cb_piano_room', '2014-10-19T10:38', 'Alder Ct'],
    ['cb_road', '2014-09-14T16:20', 'Route 9'], ['cb_bridge', '2014-08-30T19:44', 'Harrow Falls'], ['cb_sea', '2014-08-02T20:51', 'Long Beach'],
  ],
  calls: [
    ['2014-11-16T20:30', 'in', 'Deb', 'Missed'], ['2014-11-13T09:40', 'in', 'Deb', 'Missed (14)'],
    ['2014-11-09T21:55', 'out', 'Harrow Co. Sheriff', 'Ended after 0:03'], ['2014-11-09T19:10', 'in', 'Deb', '6 min'], ['2014-11-07T17:31', 'out', 'Teddy V', '2 min'],
  ],
  notes: [
    ['cb_n1', '2014-11-09T21:40', 'blower panel', 'blower panel\n\n4 screws. 3 are old brass, 1 is new steel\nsomebody been in here before me\n\nmotor tag says serviced 11/08. no year. pryce signed it\n\nget: fuses, tape, WD40'],
    ['cb_n2', '2014-11-06T12:00', 'gala punch list', 'gala punch list\n\nghost light bulb\nrow F loose arm\n14C seat wont stay up. teddy says leave it\nbalcony steps\nblower noise (sunday)'],
    ['cb_n3', '2014-08-20T21:14', 'debs bday', 'debs bday\n\nnot socks'],
  ],
  memos: [
    ['cb_v1', '2014-11-09T21:58', 'Blower room 3', 26, 'organ2', [[1, '[a motor running]'], [6, '[one low organ note, held]'], [14, '[footsteps on boards, slow]'], [21, '[the note stops]']]],
    ['cb_v0', '2014-11-02T18:36', 'Blower room 1', 12, 'rattle', [[1, '[a motor running]'], [4, '[something rattling behind metal]']]],
  ],
};

/* ---------------------------------------------------------- 2026: Wren -- */

export const WH = {
  code: '110808',
  lock: [
    ['pip', 'if a cop is reading this CALL ME', '2026-11-16T22:04'],
    ['pip', 'tried your passcode on the ipad. it\u2019s the night jo left, isn\u2019t it. you absolute ghoul. come home', '2026-11-13T19:20'],
    ['pip', 'wren your parents are dead', '2026-11-09T07:15'],
  ],
  threads: [
    { id: 'pip', name: 'Pip', with: 'pip', msgs: [
      ['2026-11-01T11:20', 'wren', 'episode 3 is up. eleven whole listeners'],
      ['2026-11-01T11:21', 'pip', 'im four of them'],
      ['2026-11-06T17:02', 'wren', 'ruth gave me an ENVELOPE pip'],
      ['2026-11-06T17:02', 'wren', 'old rotas. a key log. she just handed it over and said people come back for things'],
      ['2026-11-06T17:05', 'pip', 'ruth is the ghost'],
      ['2026-11-08T18:12', 'wren', 'going back to the hall tonight. i think i know who took the money'],
      ['2026-11-08T18:13', 'pip', 'what money. i thought this was a murder'],
      ['2026-11-08T18:14', 'wren', 'it\u2019s always money. it\u2019s so boring'],
      ['2026-11-08T18:15', 'wren', 'if i\u2019m not back by 12 you can have my good pan'],
      ['2026-11-08T18:15', 'pip', 'not funny'],
      ['2026-11-08T21:34', 'wren', 'ok weird. everyone\u2019s gone home and someone\u2019s playing the organ'],
      ['2026-11-08T21:35', 'wren', 'door\u2019s open. going to say hi lol'],
      ['2026-11-08T23:58', 'pip', 'pan?'],
      ['2026-11-09T00:40', 'pip', 'wren'],
      ['2026-11-09T07:14', 'wren', 'Hello Philippa. I have decided to stay with my parents untill Christmas. My train is at 9.20. Please do not fuss, I can not talk just now.', { forged: 1, tic: 1 }],
      ['2026-11-09T07:15', 'pip', 'wren your parents are dead'],
      ['2026-11-09T07:15', 'pip', 'who is this'],
      ['2026-11-09T07:16', 'pip', 'WHO IS THIS', { read: '7:16 AM' }],
      ['2026-11-13T19:20', 'pip', 'tried your passcode on the ipad. it\u2019s the night jo left, isn\u2019t it. you absolute ghoul. come home'],
      ['2026-11-16T22:04', 'pip', 'if a cop is reading this CALL ME'],
    ] },
    { id: 'teddy', name: 'Teddy (hall)', with: 'teddy', msgs: [
      ['2026-10-30T18:02', 'teddy', 'ghost tours 8.30 sat if u want to record. til then stay off the balcony floors bad', { tic: 1 }],
      ['2026-10-30T18:10', 'wren', 'is it true about 14C'],
      ['2026-10-30T18:15', 'teddy', 'my old man said the hall takes one every 6 yrs'],
      ['2026-10-30T18:15', 'teddy', '2008. 2014. 2020 we was shut for covid'],
      ['2026-10-30T18:16', 'teddy', 'so shes hungry'],
      ['2026-10-30T18:21', 'wren', 'teddy that\u2019s the best thing anyone has ever said to me. can i use it'],
      ['2026-10-30T18:22', 'teddy', 'use what'],
    ] },
    { id: 'deb', name: 'Deb Bell', with: 'deb', msgs: [
      ['2026-11-04T12:01', 'wren', 'hi ms bell, it\u2019s wren from the verity hall podcast. no pressure at all, but i\u2019d love to hear about curtis'],
      ['2026-11-04T20:44', 'deb', 'he called me debs. put that in. whoever sent that last text did not know him'],
      ['2026-11-04T20:46', 'wren', 'i will. thank you'],
    ] },
  ],
  mail: [
    ['wm1', '2026-11-07T08:20', 'pryce', 'Re: A few questions', 'Dear Wren,\n\nI hear Ruth has lent you some old papers. She is sentimental about such things.\n\nMight I see them before you publish any thing? It would be a shame if the Pruitts were hurt by some muddle over the arithmetic.\n\nI am at the organ most evenings from 7.30 untill late. The door is always open.\n\nYours,\nAlan Pryce', { tic: 1 }],
    ['wm2', '2026-11-06T16:10', 'ruth', 'The envelope', 'Wren,\n\nThe rota and the key log are in the envelope. Please return them. The box office is closed untill Friday, so leave them with me. I am here until 9:30.\n\nYou asked why I keep the lost and found. I keep it in order and I plug things in on Sundays. People come back for things. You would be surprised.\n\nR. Amberley', { tic: 1 }],
    ['wm3', '2026-10-28T09:05', 'martin', 'Podcast!!', "Hi Wren!\n\nLOVE the podcast idea. One small ask: can we keep it ghosts and not bookkeeping? Donors listen to these things. The restoration fund is a sore spot and I'd rather not go into who signed what in 2008.\n\nCome by any time after 10:00!\n\nMartin Sayle\nManaging Director, Verity Hall"],
    ['wm4', '2026-10-27T21:48', 'pryce', 'A few questions', 'Dear Wren,\n\nWhat a pleasure to be asked. Yes, I led the search for Joanna. Nine days on that trail. I still walk it.\n\nI am sorry to say people do leave this town, and they do not always say good bye. One learns to respect it.\n\nYours,\nAlan Pryce'],
  ],
  photos: [
    ['wr_seats', '2026-11-08T21:29', 'Verity Hall'], ['wr_keys', '2026-11-06T17:30', 'Home'], ['wr_rota', '2026-11-06T17:29', 'Home'],
    ['wr_trail_dusk', '2026-11-05T16:58', 'Miller Creek'], ['wr_shelter', '2026-11-05T16:20', 'Miller Creek'], ['wr_trail', '2026-11-05T15:41', 'Miller Creek'],
    ['wr_clip', '2026-11-03T14:02', 'Harrow Library'], ['wr_shop', '2026-10-31T13:15', 'Verity Hall'], ['wr_hall', '2026-10-31T13:02', 'Verity Hall'],
    ['wr_pillars', '2026-10-24T11:10', 'Founders Colonnade'], ['wr_night', '2026-10-17T23:36', 'Harrow Falls'],
  ],
  deleted: [['wr_sconce', '2026-11-09T08:13', 'No location'], ['wr_floor', '2026-11-09T08:12', 'No location']],
  notes: [
    ['wn1', '2026-11-08T17:50', 'ep 4: the night jo left', 'ep 4: the night jo left\n\njo wrote mama. every time. so who wrote mom?\n\n$1,000 missing from the fri drop. third time. she tells martin sat afternoon. gone sat night.\n\nwho knew she was counting?\n\nask ruth: who had the bag that night\nask deb bell: "deborah"\n\nthe text people sound the same. same person?? different phones, six years apart. same TYPING'],
    ['wn2', '2026-11-05T17:20', 'miller creek', 'miller creek\n\nwalked the search route. 2 hrs. there is nothing out here. there was never anything out here. who picked this trail'],
    ['wn3', '2026-10-12T10:00', 'shopping', 'shopping\n\nfoam for mic\noat milk\nmouse traps (humane)\nplug adapter'],
  ],
  memos: [
    ['wr_v1', '2026-11-08T21:36', 'ep4 scratch, hall', 34, 'organ3', [[1, '[a large empty room]'], [4, '[an organ, far off, playing a hymn]'], [16, '[the hymn stops in the middle]'], [20, '[footsteps on boards, slow]'], [29, '[closer]']]],
    ['wr_v0', '2026-10-31T13:20', 'room tone, hall', 10, 'room', [[1, '[a large empty room]']]],
  ],
  calls: [
    ['2026-11-16T22:03', 'in', 'Pip', 'Missed (22)'], ['2026-11-09T07:17', 'in', 'Pip', 'Declined'], ['2026-11-09T00:41', 'in', 'Pip', 'Missed (4)'],
    ['2026-11-08T18:20', 'out', 'Verity Hall box office', '1 min'], ['2026-11-06T09:12', 'in', 'Pip', '31 min'],
  ],
  history: [
    ['2026-11-08T18:31', 'how much is a restoration fund allowed to lose', 'Search'], ['2026-11-08T18:29', 'who audits a nonprofit in washington', 'Search'],
    ['2026-11-06T18:02', 'what does an organ blower room look like', 'Search'], ['2026-11-04T21:15', 'can you tell who wrote a text message', 'Search'],
    ['2026-11-03T14:20', 'Harrow Falls Ledger, archive: November 2008', 'harrowlibrary.example'], ['2026-10-28T22:40', 'why is seat 14C always down', 'Search'],
  ],
  cal: [['2026-11-08', 'hall, after close. bring the good mic'], ['2026-11-12', 'dentist (moved AGAIN)'], ['2026-11-15', 'ep 4 out'], ['2026-11-26', 'thanksgiving, pip\u2019s mom']],
  places: [['Verity Hall', '2.1 miles'], ['Miller Creek trailhead', '3.4 miles'], ['Founders Colonnade', '1.2 miles'], ['Harrow Falls Library', '1.8 miles']],
  wifi: [['ALDER', 'Joined Nov 9, 7:02 AM'], ['Verity_Staff', 'Joined Nov 8, 6:41 PM'], ['pip + wren', 'Home'], ['HarrowLibrary', 'Joined Nov 3']],
};

/* -------------------------------------------------- What happens tonight -- */

export const LIVE = {
  number: '(509) 555-0138',
  who: 'pryce',
  first: ['Who is holding this.', 'I can see that it is switched on.'],
  ask1: ['Who is this?', 'Where is Wren?'],
  reply1: ['Some one who looks after things. That telephone belongs in the drawer.', 'She is quite comfortable. She has my mother\u2019s room.'],
  ask2: ['Let her go.', 'I know what you did to Jo.'],
  reply2: ['I can not do that. She has seen the arithmetic.', 'Every one was so kind that winter. You should have seen the flowers.'],
  garage: [{ img: 'live_garage' }, 'A grey building with a garage beneath it. Which car is yours?'],
  last: [{ img: 'live_garage2' }, 'You have untill 1.30. Then I will come up and collect them my self.'],
  end: ['I am in your corridor.'],
  end2: ['I only want to put them back.'],
};
