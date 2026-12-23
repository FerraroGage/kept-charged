// Everything you can say to T. A line shows up when it makes sense, and is gone once it has been said.
//   on(S, c)  c.file is the folder number, c.has(id) is it bagged, c.sol(id) is it solved, c.open(id) is it unlocked, c.said(id)
//   a  what T. says back, one text each.   more  what you can answer after that
export const TALK = [
  /* the story, folder by folder */
  { id: 'hi', on: (S, c) => c.file === 0, q: 'why were you texting me at 10 pm', a: ['because i left you a mess and i feel bad', 'also i wanted to see if the new phone worked'] },
  { id: 'dev', on: (S, c) => c.sol('f0') && c.file < 3, q: 'what happened to dev', a: ['nothing. gina made him wash the slow cooker', 'he says it was worth it'], small: 1 },
  { id: 'who1', on: (S, c) => c.file === 1, q: 'who was jo?', a: ['box office at memorial hall. 22. she was saving up to move to portland', 'mama is her mom, lorraine. she still lives here. she still has the same phone number, in case'], more: [{ q: 'that\u2019s awful', a: ['yeah. i try not to think about it, and then i think about it'] }, { q: 'who else is in her phone?', a: ['curtis is her friend from the hall. he does the lights', 'martin runs the place, ruth looks after it, frank fixes it, mr pryce plays the organ'] }] },
  { id: 'text1', on: (S, c) => c.file === 1 && S.read.jo, q: 'did jo write that last text?', a: ['okafor says no. there\u2019s no 7:40 bus and she never once called her mother \u201cMom\u201d', 'so somebody had her phone for ten days. think about that for a second'] },
  { id: 'dark', on: (S, c) => c.has('p.jo_dark') && c.file < 3, q: 'there\u2019s somebody in her last photo', a: ['i saw. i turned it up and then i turned it back down', 'please tell me that\u2019s a coat rack'], more: [{ q: 'it\u2019s not a coat rack', a: ['yeah. i know. i work nights next week, you know that right'] }, { q: 'it\u2019s a coat rack', a: ['thank you. that was kind'] }] },
  { id: 'charge', on: (S, c) => c.file >= 1 && S.read.jo, q: 'why was the phone at 100%?', a: ['that\u2019s the part i can\u2019t get past', 'somebody plugged it in. for eighteen years. who does that'], more: [{ q: 'somebody who felt guilty', a: ['guilty of what though. of doing it, or of knowing'] }, { q: 'somebody waiting for her', a: ['oh. now i\u2019m sad and at work'] }] },
  { id: 'who2', on: (S, c) => c.file === 2, q: 'who was curtis?', a: ['he did the lights. he was in jo\u2019s phone too, he had her hoodie', 'deb\u2019s his sister. she called this lab every november for ten years. gina knows her voice'] },
  { id: 'aug', on: (S, c) => c.file === 2 && c.said('lock.cb'), q: 'his calendar\u2019s on the wrong month', a: ['huh. he went missing in november and it\u2019s still on august', 'maybe he just liked august'] },
  { id: 'num', on: (S, c) => c.open('cb') && !c.open('cb.vm'), q: 'is he a one password guy?', a: ['no. two passwords. i respect it', 'but he\u2019s got one number he puts on everything. it\u2019s in jo\u2019s phone too, i swear i\u2019ve seen it'] },
  { id: 'vm', on: (S, c) => S.form.cbt, q: 'did you hear the voicemail?', a: ['the clean one? yes. once', '\u201cdelicate instrument\u201d. who talks like that'], more: [{ q: 'i\u2019ve read that somewhere', a: ['then you\u2019re ahead of me. hang on to it'] }, { q: 'nobody i know', a: ['well somebody knew him'] }] },
  { id: 'bleach', on: (S, c) => S.form.cbr, q: 'three gallons of bleach', a: ['at 8 in the morning', 'the kid on the register probably said \u201cbig cleaning day?\u201d. and he probably said yes'] },
  { id: 'who3', on: (S, c) => c.file === 3, q: 'who is claire?', a: ['she makes a podcast about the hall. it\u2019s good. eleven people listen to it and i\u2019m one', 'kate\u2019s her roommate. kate has called us 40 times. i would too'] },
  { id: 'attic', on: (S, c) => c.open('wh') && !c.open('wh.attic') && c.file === 3, q: 'what is attic?', a: ['backup thing. every photo you take goes up there by itself', 'which is good, because you can delete a photo off the phone and forget it\u2019s still up there'] },
  { id: 'gerald', on: (S, c) => c.open('wh.attic'), q: 'her password was a goldfish', a: ['GERALD', 'she did a whole episode intro about gerald. i should have known that one'], small: 1 },
  { id: 'alive', on: (S, c) => c.has('p.wr_sconce') || c.has('p.wr_floor'), q: 'she took photos the next morning', a: ['wait. after?', 'so she was okay. nine days ago she was okay'], more: [{ q: 'she\u2019s still alive', a: ['ok. ok. go go go'] }, { q: 'don\u2019t get your hopes up', a: ['too late'] }] },
  { id: 'hat', on: (S, c) => c.sol('f3c'), q: 'it\u2019s the same hat', a: ['eighteen years and he never bought another hat', 'he\u2019s not even hiding. he thinks nobody looks at old men'] },
  { id: 'live', on: (S) => S.live.length > 0 && !S.ended, q: 'somebody is texting claire\u2019s phone', a: ['right now????', 'don\u2019t answer. or do. i don\u2019t know. what does he want'], more: [{ q: 'he wants the phones back', a: ['of course he does. they\u2019re the only things that ever talked'] }, { q: 'he knows where i am', a: ['lock the door. i\u2019m serious. i\u2019m calling okafor too'] }] },
  { id: 'garage', on: (S) => S.live.some((m) => m.img === 'live_garage'), q: 'he\u2019s in our garage', a: ['that\u2019s level 2. that\u2019s where i PARK', 'stay on the third floor. please'] },
  { id: 'who4', on: (S, c) => c.file === 4, q: 'who was there all three times?', a: ['four people. there\u2019s a sheet on them in the folder', 'alan pryce, ruth amberley, frank voss, martin sayle'] },
  { id: 'ruth', on: (S, c) => c.file === 4 && S.flags.drafts, q: 'somebody left drafts on jo\u2019s phone', a: ['i read them twice', 'that\u2019s not him. that\u2019s somebody who should have said something in 2008 and never stopped knowing it'] },
  /* your theory. T. remembers it */
  { id: 'theory', on: (S, c) => c.file >= 2 && c.sol('f2a') && !c.sol('who'), q: 'i have a theory', a: ['ooh. who'], more: [
    { q: 'pryce, the organ guy', set: ['theory', 'pryce'], a: ['the sweet old man? he led the SEARCH', '...oh. he led the search'] }, { q: 'ruth', set: ['theory', 'ruth'], a: ['she\u2019s the one who called us though. why would she call us'] }, { q: 'frank', set: ['theory', 'frank'], a: ['he does say the hall is hungry. people who say that are usually just frank'] }, { q: 'martin', set: ['theory', 'martin'], a: ['he signs the money papers. ok. i can see it'] }] },
  { id: 'theory2', on: (S, c) => c.file >= 3 && S.flags.theory && !c.sol('who') && c.said('theory') < c.file, q: 'i changed my mind about who did it', a: ['ok who now'], more: [{ q: 'pryce', set: ['theory', 'pryce'], a: ['you\u2019re the detective. well. you\u2019re the night guy'] }, { q: 'ruth', set: ['theory', 'ruth'], a: ['hm. she is always there'] }, { q: 'frank', set: ['theory', 'frank'], a: ['he lives across the road. just saying'] }, { q: 'martin', set: ['theory', 'martin'], a: ['forty people saw him at that party. but ok'] }] },
  /* not work */
  { id: 's1', on: (S, c) => c.file >= 1, small: 1, q: 'is it always this quiet?', a: ['at night? yeah. the building ticks. you stop hearing it', 'if you hear something that isn\u2019t ticking, that\u2019s the vending machine'], more: [{ q: 'and if it\u2019s not that?', a: ['it\u2019s always that. let it be that'] }, { q: 'the vending machine ate my dollar', a: ['it eats everybody\u2019s dollar. it has like 200 of my dollars'] }] },
  { id: 's2', on: (S, c) => c.file >= 1, small: 1, q: 'what does T. stand for?', a: ['guess'], more: [{ q: 'terry', a: ['no'] }, { q: 'tuesday', a: ['no but i wish'] }, { q: 'trouble', a: ['haha. no. it\u2019s worse, it\u2019s after my grandpa'] }] },
  { id: 's3', on: (S, c) => c.file >= 1 && c.said('s1'), small: 1, q: 'do you believe in ghosts?', a: ['i believe in people not checking a locked room because a nice man said not to', 'so no. i wish it was ghosts'] },
  { id: 's4', on: (S, c) => c.file >= 2, small: 1, q: 'what\u2019s okafor like?', a: ['she drinks gas station coffee on purpose', 'she reopened all three of these on her own time. don\u2019t tell her i told you'] },
  { id: 's5', on: (S, c) => c.file >= 2, small: 1, q: 'why are you still up?', a: ['couldn\u2019t sleep. i keep thinking about eighteen years of sundays', 'also my upstairs neighbor got a drum kit'] },
  { id: 's6', on: (S, c) => c.file >= 2 && c.said('s4'), small: 1, q: 'how long have you worked here?', a: ['four years. i came for the dental', 'there isn\u2019t dental'] },
  { id: 's7', on: (S, c) => c.file >= 3, small: 1, q: 'tell me something normal', a: ['ok. my cat learned to open the bread drawer. she doesn\u2019t eat it. she just opens it and looks at me'], more: [{ q: 'what\u2019s her name?', a: ['Sergeant'] }, { q: 'that helped', a: ['good. ok. back to it'] }] },
  { id: 's8', on: (S) => S.hi?.me > 0, small: 1, q: 'i\u2019ve been playing moth', a: ['on the CLOCK', 'what did you get. dev won\u2019t shut up about his 31'] },
  { id: 's9', on: (S, c) => c.file >= 3 && c.said('s5'), small: 1, q: 'go to sleep', a: ['you first', 'oh wait. you can\u2019t. haha'] },
  { id: 's10', on: (S, c) => c.file >= 4, small: 1, q: 'what will you do after this?', a: ['call my mom. she\u2019ll think something\u2019s wrong', 'something is wrong but i\u2019ll just say hi'] },
];
/* what T. says when you show a piece of evidence */
export const SHOW = {
  'd.you.lunch': 'dev took an hour and five minutes. for chili',
  'me.room.5': 'i did NOT write that. i would never put chilli with two Ls',
  'jo.out.5': 'she told the boss. on a saturday afternoon. and she was gone saturday night',
  'd.jo.bank': 'somebody at that bank should have noticed that. somebody at that hall should have too',
  'p.jo_slip': 'she wrote AGAIN in capitals. i like her',
  'p.jo_dark': 'nope. no. i don\u2019t like that. turn it down',
  'jo_v1': 'the note stops and then there\u2019s breathing. is that her?? i think that\u2019s her',
  'p.jo_seat': 'frank says nobody sits in 14C. the seat won\u2019t stay up',
  'd.jo.report': '\u201cit\u2019s only a fan\u201d. who told them that',
  'd.jo.signin': 'whoever picks the search area picks where nobody looks',
  'p.cb_badge': 'that\u2019s jo\u2019s. that\u2019s her actual badge',
  'cb_n1': 'three brass and one steel. he noticed the screws. of course he did, he\u2019s a stagehand',
  'd.cb.cal': 'one circle. three times round. he really didn\u2019t want to forget that',
  'd.cb.lab': 'read the part about the screws again',
  'd.cb.receipt': 'he kept the RECEIPT. he put it through petty cash',
  'cb_vm': 'play it through the good speakers. no wait don\u2019t',
  'cb.crew.5': 'ha. it\u2019s a fan. it\u2019s literally a fan',
  'p.cb_piano_room': 'cute lamp. weird that it\u2019s empty',
  'p.wr_sconce': 'she took that crooked, like she was hiding the phone',
  'p.wr_floor': 'i know that kind of light. that\u2019s morning. she was there all night',

  'p.ws_comment': 'he deleted that after four minutes. but she was faster',
  'p.ws_fund': 'two signatures. so one of them signed without reading',
  'p.wr_rota': 'two names crossed out, same person wrote themselves in both times',
  'p.wr_keys': 'new lock the morning after. that\u2019s a coincidence like i\u2019m a dancer',
  'd.hall.power': 'my heating bill doesn\u2019t look like that and i LIVE in my house',
  'd.hall.style': 'plenty of people do one of those. i do one of those',
  'd.hall.people': 'forty people saw martin. zero people saw the other three',
  'wm1': '\u201cthe door is always open\u201d. no thank you',
  'wm2': 'she knew something. she gave claire that envelope for a reason',
};
/* anything else you show */
export const SHRUG = {
  photo: ['pretty. or creepy. i can\u2019t tell with this building', 'what am i looking at', 'ok i zoomed in. i don\u2019t see it'], text: ['huh. ok', 'they all text like they\u2019re hiding something', 'i mean. maybe?'], paper: ['i filed that one. i didn\u2019t read it. don\u2019t tell okafor', 'boring papers are where people hide things'], sound: ['i\u2019m on the bus, i\u2019ll listen in a sec', 'i heard hiss. is it supposed to be hiss'], other: ['noted', 'could be something'],
};
/* asking for help too soon, or after you said you did not want any */
export const WAIT = ['i just gave you one. chew on it', 'you\u2019re closer than you think. few more minutes', 'nope, not yet. it\u2019s better when you get it yourself', 'have you opened everything in the folder? everything everything?'];
export const NONE = ['you said none. i have it in writing', 'nope haha', 'i could tell you. i won\u2019t', 'this is me not helping. you\u2019re welcome', 'you wanted this'];
