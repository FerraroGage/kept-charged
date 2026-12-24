// What T. can look up for you in the county system.   [what you ask about, when it is on the list, what he finds]
//   f is the folder number, c.sol(id) is a question already answered, c.said('look.<name>') is something already looked up
export const LOOK = [
  ['Lorraine Pruitt', (S, c) => c.file === 1, ['Same address and same phone number since 1994', 'Okafor put a note on her file. It says call her first, whatever we find']],
  ['The 7:40 bus', (S, c) => c.file === 1, ['Northline still had their old timetables. The last bus out of Harrow Falls that winter left at 5:05']],
  ['The restoration fund', (S, c) => c.file >= 1 && c.file < 4, ['It was set up in 2006 to fix the roof. Nothing leaves that account without two signatures', 'They still haven\u2019t fixed the roof']],
  ['Martin Sayle', (S, c) => c.file >= 1, ['Director of the hall since 2003. Two parking tickets and that\u2019s it']],
  ['Ruth Amberley', (S, c) => c.file >= 1, ['House manager since 1989, no record', 'She\u2019s the one who called us about the drawer']],
  ['Frank Voss', (S, c) => c.file >= 1, ['Caretaker, lives right across the road. There\u2019s one noise complaint from 2019, and he\u2019s the one who made it. It was about the organ']],
  ['Alan Pryce', (S, c) => c.file >= 1 && !c.sol('who'), ['Plays the organ at the hall and at St Anne\u2019s, and he does the books for both', 'No record. Not even a speeding ticket']],
  ['Alan Pryce\u2019s address', (S, c) => c.sol('who') && !c.sol('place'), ['He\u2019s on Church Street, a one bedroom. A car went by and nobody\u2019s home', 'It says he inherited another place in 2014 though. It never got sold']],
  ['Miller Creek', (S, c) => c.file === 1 || c.file === 3, ['They walked it for nine days in 2008. They didn\u2019t find so much as a glove']],
  ['Curtis\u2019s truck', (S, c) => c.file === 2, ['Towed out of the hall\u2019s parking lot in December 2014. Nobody ever picked it up', 'You don\u2019t move to Alaska without your truck']],
  ['Falls Hardware', (S, c) => c.file === 2, ['Closed in 2019, so there aren\u2019t any records. That receipt\u2019s all we\u2019ve got']],
  ['Alaska', (S, c) => c.file === 2, ['No license, no job, no bank account, nothing. He was never there']],
  ['Dead Air', (S, c) => c.file === 3, ['It had eleven listeners when she went missing. It\u2019s at about nine thousand now']],
  ['Those three streets', (S, c) => c.sol('f3b') && !c.sol('place'), ['Alder, Birch and Cedar Court. Twenty-two houses and somebody lives in all of them except one']],
  ['The empty house', (S, c) => c.said('look.Those three streets') && c.file === 4 && !c.sol('place'), ['Number 41 on Alder. The owner died in 2014', 'There should be a power bill for it in that folder']],
  ['555-0138', (S, c) => S.live.length > 0 && !c.sol('who'), ['It\u2019s a prepaid number so there\u2019s no name on it', 'I\u2019ve seen it before though. Check the contacts on the other phones']],
];
