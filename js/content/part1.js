// Voidline, Part 1: The Crossing. Pure data: the campaign code reads it, so a later part is a new
// file like this one plus an entry in content/index.js.
//
// Mission fields: mode, difficulty, duration (s), objectives (the first is required to clear,
// each met objective is a star), briefing and debrief lines, rewards on first clear.
// Objective stats: score, hits, acc (%), kills, headKills, streak (best), onTarget (% of time).

export const PART1 = {
  id: 'part1',
  title: 'Part 1',
  name: 'The Crossing',
  summary: 'A city split by a tear in space. You run packages across the line for the Kestrel Syndicate, until the run your own sibling planned sells you to the Wardens.',

  characters: {
    you: { name: 'You', role: 'Courier' },
    kade: { name: 'Kade', role: 'Your older sibling, a Syndicate driver' },
    okoro: { name: 'Mother Okoro', role: 'Head of the Kestrel Syndicate' },
    lisk: { name: 'Captain Lisk', role: 'Warden officer, Block Nine' },
    tamsin: { name: 'Tamsin Reyes', role: 'Warden technician who wants out' },
    hollow: { name: 'The Hollow', role: 'The voice of the void inside you' },
  },

  // x/y place each region on the world map, in percent of its width and height.
  regions: [
    { id: 'yard', name: 'Kestrel Yard', map: 'range', x: 16, y: 70, blurb: 'The Syndicate\'s training yard, where couriers keep their hands steady.' },
    { id: 'flats', name: 'The Glass Flats', map: 'sunscorch', x: 36, y: 46, blurb: 'Desert the Tear melted into glass. The crossing runs through it.' },
    { id: 'block9', name: 'Warden Block Nine', map: 'rustyard', x: 56, y: 74, blurb: 'A holding site built from scrap, for people the Wardens want to study.' },
    { id: 'relay', name: 'Coldwater Relay', map: 'frostbite', x: 70, y: 26, blurb: 'A frozen relay station that still carries the Wardens\' records.' },
    { id: 'spire', name: 'Kestrel Spire', map: 'neon', x: 86, y: 58, blurb: 'The Syndicate\'s tower over the neon district.' },
    { id: 'breach', name: 'The Verdant Breach', map: 'overgrowth', x: 44, y: 16, blurb: 'Where the Tear runs wild. Opens in Part 2.', comingSoon: true },
  ],

  missions: [
    {
      id: 'p1-01', region: 'yard', title: 'Clean Hands',
      mode: 'gridshot', difficulty: 'easy', duration: 30,
      objectives: [{ stat: 'hits', min: 30 }, { stat: 'acc', min: 70 }, { stat: 'streak', min: 15 }],
      briefing: [
        ['okoro', 'One package across the line, one package back. You\'ve done it a hundred times.'],
        ['kade', 'Warm up first. Mother wants tonight clean.'],
      ],
      debrief: [['kade', 'Good. Stay that sharp past the line.']],
      rewards: { xp: 100, marks: 50, unlocks: ['codex:kade'] },
    },
    {
      id: 'p1-02', region: 'yard', title: 'Proof of Hand', requires: ['p1-01'],
      mode: 'flick', difficulty: 'normal', duration: 45,
      objectives: [{ stat: 'hits', min: 20 }, { stat: 'acc', min: 65 }, { stat: 'score', min: 4000 }],
      briefing: [['okoro', 'Before I hand you this job, show me you still react before you think.']],
      debrief: [['okoro', 'The Glass Flats, midnight. Kade drives. Don\'t open the package.']],
      rewards: { xp: 150, marks: 60, unlocks: ['codex:okoro'] },
    },
    {
      id: 'p1-03', region: 'flats', title: 'The Crossing Job', requires: ['p1-02'],
      mode: 'bots', difficulty: 'normal', duration: 60,
      objectives: [{ stat: 'kills', min: 6 }, { stat: 'headKills', min: 3 }, { stat: 'acc', min: 40 }],
      briefing: [
        ['kade', 'The drop is past the third pylon. Anyone in grey, you put down.'],
        ['kade', 'And whatever happens out there, I was always on your side. Remember that.'],
      ],
      debrief: [
        ['kade', 'I\'m sorry. They pay triple for anyone the Tear has touched.'],
        ['lisk', 'Subject secured. Mark the sibling\'s payment as delivered.'],
      ],
      rewards: { xp: 250, marks: 80, unlocks: ['accent:#ffb347', 'codex:lisk'] },
    },
    {
      id: 'p1-04', region: 'block9', title: 'Wake in Block Nine', requires: ['p1-03'],
      mode: 'tracking', difficulty: 'easy', duration: 45,
      objectives: [{ stat: 'onTarget', min: 45 }, { stat: 'onTarget', min: 60 }, { stat: 'onTarget', min: 75 }],
      briefing: [['hollow', 'You are awake. Follow the light and do not lose it.']],
      debrief: [
        ['tamsin', 'Every scanner around your cell just went blind. Whatever you are, I want out too.'],
        ['hollow', 'That pull in your chest is yours now. Throw it at them and let it close.'],
      ],
      rewards: { xp: 250, marks: 80, unlocks: ['accent:#8a5cff', 'codex:hollow', 'power:event-horizon'] },
    },
    {
      id: 'p1-05', region: 'block9', title: 'Breakout', requires: ['p1-04'],
      mode: 'bots', difficulty: 'hard', duration: 60,
      objectives: [{ stat: 'kills', min: 5 }, { stat: 'headKills', min: 3 }, { stat: 'acc', min: 45 }],
      briefing: [['tamsin', 'The doors open for sixty seconds. Lisk\'s guards don\'t miss twice.']],
      debrief: [
        ['tamsin', 'Keep the guard\'s Marrow. Warden marksman rifle, built to hold a corridor.'],
        ['lisk', 'Seal Block Nine. Nobody reports this, and nobody looks for the courier.'],
      ],
      rewards: { xp: 300, marks: 100, unlocks: ['codex:tamsin', 'weapon:dmr'] },
    },
    {
      id: 'p1-06', region: 'relay', title: 'Ghost Signal', requires: ['p1-05'],
      mode: 'flick', difficulty: 'hard', duration: 45,
      objectives: [{ stat: 'hits', min: 18 }, { stat: 'acc', min: 70 }, { stat: 'score', min: 5000 }],
      briefing: [['tamsin', 'The relay still holds the Warden ledger. Every courier they ever bought is in it.']],
      debrief: [
        ['tamsin', 'Kade\'s name is on forty entries. You weren\'t the first one they sold.'],
        ['hollow', 'Stay angry. When you are, the world around you slows and waits for you.'],
      ],
      rewards: { xp: 300, marks: 100, unlocks: ['codex:ledger', 'power:null-sovereign'] },
    },
    {
      id: 'p1-07', region: 'spire', title: 'Spire Approach', requires: ['p1-06'],
      mode: 'gridshot', difficulty: 'hard', duration: 60,
      objectives: [{ stat: 'hits', min: 70 }, { stat: 'streak', min: 25 }, { stat: 'acc', min: 75 }],
      briefing: [['okoro', 'You came back. Couriers who cross twice never come back the same.']],
      debrief: [['hollow', 'Top floor. The one who sold you is waiting.']],
      rewards: { xp: 350, marks: 120, unlocks: [] },
    },
    {
      id: 'p1-08', region: 'spire', title: 'Face to Face', requires: ['p1-07'],
      mode: 'bots', difficulty: 'hard', duration: 90,
      objectives: [{ stat: 'kills', min: 10 }, { stat: 'headKills', min: 5 }, { stat: 'acc', min: 50 }],
      briefing: [['kade', 'You don\'t understand what they promised me. What they promised us.']],
      debrief: [
        ['kade', 'Then come and find me where it all started.'],
        ['hollow', 'Kade went through the Tear, into the Breach. We follow. Not yet.'],
      ],
      rewards: { xp: 500, marks: 200, unlocks: ['accent:#ff3355', 'codex:breach', 'skin:voidglass'] },
      finale: true,
    },
  ],

  // Character files that unlock as the story moves; each is a codex:<id> unlock above.
  codex: {
    kade: { title: 'Kade', text: 'Your older sibling. Drove every one of your runs and taught you to never look back at the line.' },
    okoro: { title: 'Mother Okoro', text: 'Runs the Kestrel Syndicate from the Spire. Pays on time and forgets nothing.' },
    lisk: { title: 'Captain Lisk', text: 'Warden officer in charge of Block Nine. Buys people the Tear has touched and calls them subjects.' },
    hollow: { title: 'The Hollow', text: 'Something came back from the crossing with you. It talks when you\'re close to the edge, and it sees what scanners can\'t.' },
    tamsin: { title: 'Tamsin Reyes', text: 'Warden technician who opened your cell. She wants out of the Wardens and has a list of reasons.' },
    ledger: { title: 'The Warden Ledger', text: 'Forty couriers sold across the line, every sale signed by Kade. Lisk paid for each one.' },
    breach: { title: 'The Verdant Breach', text: 'Where the Tear grows instead of cuts. Kade went in. Part 2 starts there.' },
  },
};
