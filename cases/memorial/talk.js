// Everything you can say to T. A line shows up when it makes sense, and is gone once it has been said.
//   on(S, c)  c.file is the number of the folder being worked on, c.done is how many are finished, c.has(id) is it bagged, c.sol(id) is it solved, c.open(id) is it unlocked, c.said(id)
//   a  what T. says back, one text each.   more  what you can answer after that
// How T. texts: normal capitals and apostrophes, short, friendly, no speeches. No full stop on the last sentence. He says haha, not lol.
/* what T. says when you put one folder down and pick up another */
export const LEAVE = {
  f1: ['Taking a break from Jo? Good call, those little buttons make my thumbs hurt', 'Done with the flip phone for a while? I get it, it took me two nights to get through that thing', 'Jo\u2019s waited eighteen years, she can wait another hour'],
  f2: ['Putting Curtis down for a bit? Ok. Watch your fingers on that glass', 'Yeah, take a break from Curtis. His sister\u2019s texts got to me too', 'Ok, Curtis goes back in the bag for now'],
  f3: ['Leaving Claire for now? That\u2019s fine, just don\u2019t leave her too long', 'Ok. I\u2019ll keep an ear out in case Claire\u2019s phone does anything', 'Sure, but Claire\u2019s the one that\u2019s still going, so check back'],
};
export const TALK = [
  /* the story, folder by folder */
  { id: 'hi', on: (S, c) => c.file === 0, q: 'Why are you texting me at 11 pm?', a: ['First night, figured I\u2019d check on you', 'Also I set that phone up myself so I wanted to see if it worked haha'] },
  { id: 'n404', on: (S, c) => c.done >= 1, q: 'Why\u2019s everybody so jumpy?', a: ['It\u2019s the 404 thing. You haven\u2019t heard about it?', 'Back in September a woman named Carla Dunmore got a text from a number she didn\u2019t know. All it said was 404', 'He killed her in her kitchen a few minutes later. They still don\u2019t know who he is'], more: [{ q: 'Why 404?', a: ['It\u2019s what you get when a page isn\u2019t there', 'Not found'] }, { q: 'That\u2019s horrible', a: ['Yeah. Lock your door tonight, ok?'] }] },
  { id: 'dev', on: (S, c) => c.sol('f0') && c.done < 3, q: 'What happened to Dev?', a: ['Nothing really. Gina\u2019s making him wash the slow cooker for a month', 'He thinks it was worth it'], small: 1 },
  { id: 'who1', on: (S, c) => c.file === 1, q: 'Who was Jo?', a: ['She worked the box office at Memorial Hall. 22 years old, saving up to move to Portland with a friend', '\u201cMama\u201d is her mom, Lorraine. She still lives in town. She never changed her number in case Jo calls'], more: [{ q: 'That\u2019s awful', a: ['Yeah. Okafor talks to her every couple of months'] }, { q: 'Who else is in her phone?', a: ['Curtis is her friend, he does the lights at the hall. Kelsey\u2019s the friend she was moving with', 'Then it\u2019s hall people. Martin\u2019s the boss, Ruth\u2019s the house manager, Frank\u2019s the caretaker and Mr. Pryce plays the organ'] }] },
  { id: 'text1', on: (S, c) => c.file === 1 && S.read.jo, q: 'Did Jo really send that last text?', a: ['Okafor doesn\u2019t think so. There wasn\u2019t a 7:40 bus, and every other text she sent says \u201cmama\u201d, not \u201cMom\u201d', 'So whoever sent it had her phone for ten days'] },
  { id: 'dark', on: (S, c) => c.has('p.jo_dark') && !c.sol('f3c'), q: 'There\u2019s somebody in her last photo', a: ['Yeah, I saw it. I turned the brightness up and wished I hadn\u2019t', 'Any chance it\u2019s a coat rack?'], more: [{ q: 'It\u2019s not a coat rack', a: ['I know. I\u2019m on nights next week too, so thanks for that'] }, { q: 'It\u2019s a coat rack', a: ['Thank you. I\u2019m going to pretend I believe you'] }] },
  { id: 'charge', on: (S, c) => c.file >= 1 && S.read.jo, q: 'How does a phone from 2008 still work?', a: ['That\u2019s been bugging me all day. Leave a battery that old alone for a couple of years and it\u2019s done', 'So somebody had to keep plugging it in, all that time'], more: [{ q: 'Maybe they felt guilty', a: ['Could be. But if you did something to her, why would you keep the phone?'] }, { q: 'Maybe they were waiting for her', a: ['That\u2019s actually really sad'] }] },
  { id: 'who2', on: (S, c) => c.file === 2, q: 'Who was Curtis?', a: ['He did lights and stage crew at the hall. Same Curtis from Jo\u2019s phone, he had her hoodie in his locker', 'Deb\u2019s his sister. She\u2019s called here every November since he disappeared. Gina knows her by voice'] },
  { id: 'aug', on: (S, c) => c.file === 2 && c.said('lock.cb'), q: 'His calendar\u2019s on the wrong month', a: ['Huh, you\u2019re right. He went missing in November and it\u2019s on August', 'I figured he just forgot to flip it, but maybe not'] },
  { id: 'num', on: (S, c) => c.open('cb') && !c.open('cb.vm'), q: 'Would he use the same code twice?', a: ['Not the same as the lock screen, Deb already tried that', 'There\u2019s another number he uses for a lot of stuff though. I\u2019m pretty sure it\u2019s in Jo\u2019s phone too'] },
  { id: 'vm', on: (S, c) => S.form.cbt, q: 'Did you listen to the voicemail?', a: ['The cleaned up one? Yeah, once. That was enough', 'Who calls it a \u201cdelicate instrument\u201d?'], more: [{ q: 'I\u2019ve read that somewhere', a: ['Really? Find it. Okafor will want that'] }, { q: 'Nobody I know', a: ['Curtis knew him. The guy used his first name'] }] },
  { id: 'bleach', on: (S, c) => S.form.cbr, q: 'Who buys three gallons of bleach?', a: ['At 8 in the morning, the day after Curtis goes missing', 'And he paid cash and still turned in the receipt'] },
  { id: 'who3', on: (S, c) => c.file === 3, q: 'Who is Claire?', a: ['She does a podcast about the hall, Dead Air. It\u2019s good, I listened to all three episodes today', 'Kate\u2019s her roommate. She\u2019s called us about 40 times since the 9th and I don\u2019t blame her'] },
  { id: 'attic', on: (S, c) => c.open('wh') && !c.open('wh.attic') && c.file === 3, q: 'What\u2019s Attic?', a: ['It\u2019s a backup app, it copies every photo you take', 'So if somebody deleted pictures off the phone there might still be a copy on there'] },
  { id: 'gerald', on: (S, c) => c.open('wh.attic'), q: 'Her password was her goldfish', a: ['Haha seriously?', 'I\u2019m changing mine then. It\u2019s my cat'], small: 1 },
  { id: 'alive', on: (S, c) => c.has('p.wr_sconce') || c.has('p.wr_floor'), q: 'She took photos the next morning', a: ['Wait, after she went missing?', 'So she was alive on the 9th'], more: [{ q: 'She might still be', a: ['Then hurry up. Text me if you get stuck, I\u2019m not going to bed'] }, { q: 'That was nine days ago', a: ['I know. But it\u2019s more than we had an hour ago'] }] },
  { id: 'hat', on: (S, c) => c.sol('f3c'), q: 'It\u2019s the same man in both', a: ['Same coat and everything. That\u2019s eighteen years', 'He must be pretty old by now'] },
  { id: 'live', on: (S) => S.live.length > 0 && !S.ended, q: 'Somebody\u2019s texting Claire\u2019s phone', a: ['Like right now?', 'What are they saying? Did you tell Okafor?'], more: [{ q: 'He wants the phones back', a: ['Well he can\u2019t have them. Is the lab door locked?'] }, { q: 'He knows somebody\u2019s here', a: ['Ok go lock the door. I\u2019m calling Okafor too'] }] },
  { id: 'garage', on: (S) => S.live.some((m) => m.img === 'live_garage'), q: 'He sent a photo of our garage', a: ['That\u2019s level 2. I park there', 'Don\u2019t go down there. Stay upstairs until somebody comes'] },
  { id: 'who4', on: (S, c) => c.file === 4, q: 'Who was around all three times?', a: ['Four people. Okafor wrote them up, it\u2019s the Who\u2019s Who sheet in that folder', 'Alan Pryce, Ruth Amberley, Frank Voss and Martin Sayle'] },
  { id: 'ruth', on: (S, c) => c.file === 4 && S.flags.drafts, q: 'Somebody left drafts on Jo\u2019s phone', a: ['Yeah, I read those', 'I don\u2019t think that\u2019s him. It sounds like somebody who knew something was wrong and never said it'] },
  /* your theory. T. remembers it */
  { id: 'theory', on: (S, c) => c.sol('f2a') && !c.sol('who'), q: 'I think I know who did it', a: ['Already? Who?'], more: [
    { q: 'Pryce, the organist', set: ['theory', 'pryce'], a: ['Mr. Pryce? He ran the search for Jo', 'Oh. He ran the search'] }, { q: 'Ruth', set: ['theory', 'ruth'], a: ['Maybe, but she\u2019s the one who called us. She could\u2019ve just thrown the phones away'] }, { q: 'Frank', set: ['theory', 'frank'], a: ['He does have keys to everything. I always figured he was just weird'] }, { q: 'Martin', set: ['theory', 'martin'], a: ['He signs off on all the money, so I could see it'] }] },
  { id: 'theory2', on: (S, c) => S.flags.theory && !c.sol('who') && c.said('theory') < c.done, q: 'I changed my mind about who did it', a: ['Ok, who is it now?'], more: [{ q: 'Pryce', set: ['theory', 'pryce'], a: ['Ok. Make sure you can prove it, everybody in town likes him'] }, { q: 'Ruth', set: ['theory', 'ruth'], a: ['Hm. She is there every day'] }, { q: 'Frank', set: ['theory', 'frank'], a: ['He does live right across the road'] }, { q: 'Martin', set: ['theory', 'martin'], a: ['He\u2019s got about forty people who saw him at that party though'] }] },
  /* not work */
  { id: 's1', on: (S, c) => c.file >= 1, small: 1, q: 'Is it always this quiet?', a: ['At night, yeah. The pipes knock a bit, you get used to it', 'If you hear a loud hum it\u2019s just the vending machine'], more: [{ q: 'What if it isn\u2019t?', a: ['It is. Don\u2019t do that to yourself on your first night'] }, { q: 'It ate my dollar', a: ['It does that. Hit the left side, not the glass'] }] },
  { id: 's2', on: (S, c) => c.file >= 1, small: 1, q: 'What does the T stand for?', a: ['Guess'], more: [{ q: 'Terry', a: ['Nope'] }, { q: 'Tyler', a: ['Nope. Everybody says Tyler'] }, { q: 'Theodore', a: ['Who told you? Was it Gina?'] }] },
  { id: 's3', on: (S, c) => c.file >= 1 && c.said('s1'), small: 1, q: 'Do you believe in ghosts?', a: ['Not really. My sister does', 'I wouldn\u2019t go in that hall at night though'] },
  { id: 's4', on: (S, c) => c.done >= 2, small: 1, q: 'What\u2019s Okafor like?', a: ['She\u2019s good. Kind of intense. She doesn\u2019t really do small talk', 'She reopened these cases on her own time, so she cares a lot even if it doesn\u2019t sound like it'] },
  { id: 's5', on: (S, c) => c.done >= 2, small: 1, q: 'Why are you still up?', a: ['Can\u2019t sleep. I keep thinking about those phones', 'And my neighbor just bought a drum kit'] },
  { id: 's6', on: (S, c) => c.done >= 2 && c.said('s4'), small: 1, q: 'How long have you worked here?', a: ['Four years in March', 'It was supposed to be a summer job'] },
  { id: 's7', on: (S, c) => c.done >= 3, small: 1, q: 'Tell me something normal', a: ['My cat figured out how to open the bread drawer', 'She doesn\u2019t even eat it. She just opens it and walks off'], more: [{ q: 'What\u2019s her name?', a: ['Toast'] }, { q: 'Thanks, that helped', a: ['Anytime. You\u2019re doing fine by the way'] }] },
  { id: 's8', on: (S) => S.hi?.me > 0, small: 1, q: 'I\u2019ve been playing Moth', a: ['On the clock? Haha', 'What\u2019d you get? Dev won\u2019t shut up about his 24'] },
  { id: 's9', on: (S, c) => c.done >= 3 && c.said('s5'), small: 1, q: 'You should go to bed', a: ['I will when you\u2019re done', 'I\u2019d just lie there checking my phone anyway'] },
  { id: 's10', on: (S, c) => c.done >= 4, small: 1, q: 'What are you doing after this?', a: ['Calling my mom, probably. I haven\u2019t in a while', 'She\u2019s going to think something\u2019s wrong'] },
];
/* what T. says when you show a piece of evidence */
export const SHOW = {
  'd.you.lunch': 'Dev was in there for over an hour? For chili?',
  'me.room.5': 'Yeah, that\u2019s not me. I don\u2019t even spell it like that',
  'jo.out.5': 'So she told Martin on Saturday afternoon and she was gone that night',
  'd.jo.bank': 'Did nobody at the hall ever check these?',
  'p.jo_slip': 'She wrote AGAIN on it, so this wasn\u2019t the first time',
  'p.jo_dark': 'Nope. I\u2019ve seen it, don\u2019t send it again',
  'jo_v1': 'Is that her breathing at the end?',
  'p.jo_seat': 'That\u2019s 14C, right? The seat\u2019s broken. Frank tells people it\u2019s a ghost',
  'd.jo.report': 'They never opened the blower room. They just took his word for it',
  'd.jo.signin': 'Pryce picked where they searched. Did anybody ask him why there?',
  'p.cb_badge': 'Wait, that\u2019s Jo\u2019s. That\u2019s her work badge',
  'cb_n1': 'Three old screws and one new one. So somebody had already been in there',
  'd.cb.cal': 'He really circled the 23rd. What\u2019s on the 23rd?',
  'd.cb.lab': 'Compare the screws in that with what Curtis wrote down',
  'd.cb.receipt': 'He put that through petty cash? Seriously?',
  'cb_vm': 'I can\u2019t make out anything but the motor. See if you can clean it up',
  'cb.crew.5': 'Haha, Curtis telling him it\u2019s a fan',
  'p.cb_piano_room': 'Nice room. Whose house is it?',
  'p.wr_sconce': 'It\u2019s crooked, like she was trying not to get caught taking it',
  'p.wr_floor': 'That\u2019s daylight, so it\u2019s the next morning. She was there all night',

  'p.ws_comment': 'He took it down after four minutes? How did she even catch that?',
  'p.ws_fund': 'It takes two signatures, so Martin signed all of those too',
  'p.wr_rota': 'Two names are crossed out and it\u2019s the same handwriting both times',
  'p.wr_keys': 'Somebody changed that lock the day after Curtis disappeared',
  'd.hall.power': 'That\u2019s a lot of heat for an empty house',
  'd.hall.style': 'I\u2019ve seen people do one of those. Not both',
  'd.hall.people': 'Martin\u2019s the only one with a real alibi',
  'wm1': 'He\u2019s asking to see her notes before she puts it out. That\u2019s not weird at all',
  'wm2': 'I think Ruth wanted her to find something',
};
/* anything else you show */
export const SHRUG = {
  photo: ['What am I looking at?', 'I zoomed in and I don\u2019t see anything, sorry', 'Is this the hall? It might be nothing'], text: ['Hm. I don\u2019t know if that means anything', 'Could be something. I\u2019d keep reading', 'Is that important or are you just showing me?'], paper: ['I scanned that one in this morning. Nothing jumped out at me', 'Okafor went through that already I think. Worth a second look though'], sound: ['I\u2019ll have to listen when I find my headphones', 'I mostly hear hiss. What\u2019s in it?'], other: ['Ok, noted', 'Could be something'],
};
export const NONE = ['You said no help, remember?', 'Haha nope. You asked for this', 'I know the answer and I\u2019m not telling you', 'You can change it in options if you want hints', 'Sorry, you told me not to'];
