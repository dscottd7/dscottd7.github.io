// ── Game State ──
const gameState = {
  catName: '',
  fur: '',
  role: '',
  clan: '',
  clanmates: [],   // each: { id, name, role, fur, health: 100, morale: 100 }
  honor: 50,
  stage: 0,        // 0–4
  storyFlags: {},  // tracks key choices for endings
};

// ── Party helper functions ──
function medicatInParty() {
  const cat = gameState.clanmates.find(c => c.role === 'Medicine Cat');
  return cat ? cat.name : null;
}
function healerName() {
  return medicatInParty() || 'one of your clanmates';
}
function healerShe() {
  return medicatInParty() ? 'she' : 'they';
}
function randomClanmateName() {
  if (!gameState.clanmates.length) return 'your clanmate';
  return gameState.clanmates[Math.floor(Math.random() * gameState.clanmates.length)].name;
}
function clanmateInParty(id) {
  return gameState.clanmates.some(c => c.id === id);
}

// currentEventContext lets events store dynamic info (e.g. which cat slipped on the ledge)
let currentEventContext = {};

// Resolve a text field that may be a string or a function(ctx)
function resolveText(field) {
  return typeof field === 'function' ? field(currentEventContext) : field;
}

// ── Stage definitions ──
const STAGES = [
  { name: 'The Forest Path',       desc: 'Ancient oaks close in overhead. The prophecy trail begins.' },
  { name: 'The Thunderpath',       desc: 'The roar of monsters fills the air. One wrong step means death.' },
  { name: 'The Abandoned Twoleg Nest', desc: 'Crumbling walls and strange smells. Something stirs in the dark.' },
  { name: 'The Mountains',         desc: 'Wind tears at your fur. The peaks stretch endlessly above.' },
  { name: 'The Final Trial',       desc: 'The destination is near. StarClan watches. Everything comes down to this.' },
];

// ── Events pool ──
// Each stage has 3 events — 1 is picked randomly each playthrough.
// consequences: honor/health/morale changes. health/morale affect ALL clanmates unless 'target' is set.
const EVENTS = {
  0: [ // The Forest Path
    {
      id: 'forest_patrol',
      prepare: () => { currentEventContext.boldCat = randomClanmateName(); },
      text: () => `The scent of unfamiliar cats hits you before you see them. A patrol of three RoguesClan warriors steps from the undergrowth, blocking the path. Their leader — a scarred tabby — curls his lip. "Turn back, kittypets. This trail belongs to us now."\n\nYour clanmates press close behind you. ${currentEventContext.boldCat}'s fur bristles. You feel the weight of every eye on you.`,
      choices: [
        {
          text: 'Stand your ground and warn them to step aside.',
          result: 'You meet the tabby\'s gaze without blinking. After a long, tense moment, the rogues back down. Your clanmates\' chests swell with pride.',
          consequences: { honor: +8, morale: +10 },
        },
        {
          text: 'Offer to share prey if they let you pass.',
          result: 'The rogues accept grudgingly. It costs you food, but blood is spared. A wise choice — there will be harder battles ahead.',
          consequences: { honor: +5, health: -5 },
        },
        {
          text: 'Attack immediately — don\'t give them a chance.',
          result: () => `The skirmish is brutal and short. The rogues flee, but ${currentEventContext.boldCat} takes a bad scratch before it\'s over.`,
          consequences: { honor: -10, health: -15, morale: -5, flag: 'fought_rogues' },
        },
      ],
    },
    {
      id: 'forest_herb',
      text: () => `${healerName()} suddenly freezes, nose twitching. "Marigold." A pause. "And catmint. Just off the path." ${healerName()} turns to you with a hopeful look. The sun is getting low and you\'re behind schedule.\n\nThe herbs could be lifesaving later. But stopping now means pushing through the dark — always dangerous in unfamiliar territory.`,
      choices: [
        {
          text: 'Stop and collect the herbs. We may need them.',
          roleOnly: 'Medicine Cat',
          result: 'You gather the herbs quickly, your practiced paws working fast. The delay is worth it — you can feel it.',
          consequences: { honor: +5, health: +15, flag: 'collected_herbs' },
        },
        {
          text: 'Stop and collect the herbs. We may need them.',
          result: () => `You stop and gather what you can, though none of you are sure which plants are which. Still, ${healerName()} seems relieved.`,
          consequences: { honor: +3, health: +8, flag: 'collected_herbs' },
        },
        {
          text: 'Keep moving. We can\'t afford to fall behind.',
          result: 'The group presses on. The herbs are left behind. No one says anything, but the mood is quieter.',
          consequences: { honor: -3, morale: -8 },
        },
      ],
    },
    {
      prepare: () => {
        const names = gameState.clanmates.map(c => c.name);
        currentEventContext.scaredy = names[Math.floor(Math.random() * names.length)];
        currentEventContext.gruff = names.find(n => n !== currentEventContext.scaredy) || names[0];
      },
      id: 'forest_storm',
      text: () => `Without warning the sky turns the color of stone. Thunder rolls across the forest canopy and rain hammers down in sheets. ${currentEventContext.scaredy} lets out a frightened squeak as lightning splits a tree nearby.\n\n"We need shelter NOW," ${currentEventContext.gruff} growls. Ahead you can see two options: a shallow mossy hollow, or a dark abandoned badger set.`,
      choices: [
        {
          text: 'Take shelter in the mossy hollow — safer and open.',
          result: 'The hollow is cramped but the overhang keeps the worst of the rain off. You huddle together through the storm, emerging damp but unharmed.',
          consequences: { honor: +3, morale: +5 },
        },
        {
          text: 'Use the badger set — it will keep you completely dry.',
          result: () => `The set is indeed dry — but it reeks of old badger. ${randomClanmateName()} is jumpy the whole time. You make it through, but nobody sleeps.`,
          consequences: { morale: -10, health: +5 },
        },
        {
          text: 'Push on through the storm. We don\'t have time to stop.',
          roleOnly: 'Leader',
          result: 'You lead your group through the storm with fierce determination. You arrive at the next landmark soaked and exhausted, but ahead of schedule. Your clanmates are awed — and a little shaken.',
          consequences: { honor: +10, health: -10, morale: -5 },
        },
      ],
    },
  ],

  1: [ // The Thunderpath
    {
      prepare: () => {
        const names = gameState.clanmates.map(c => c.name);
        currentEventContext.stumbler = names[0];
        currentEventContext.steadier = names[1] || names[0];
      },
      id: 'thunderpath_crossing',
      text: () => `The Thunderpath stretches before you — a grey river of stone. Monsters scream past in both directions, their lights blinding in the dusk. The roar is deafening.\n\n${currentEventContext.stumbler} presses against the ground, eyes wide. Across the path you can see the route you need. There\'s no going around. You have to cross.\n\n"Together or one at a time?" ${currentEventContext.steadier} asks.`,
      choices: [
        {
          text: 'Cross one at a time — safer if something goes wrong.',
          result: 'One by one you dart across during gaps in the monsters. It takes time and shredded nerves, but everyone makes it across safely.',
          consequences: { honor: +8, morale: -5 },
        },
        {
          text: 'Cross all at once — faster and we don\'t get separated.',
          result: () => `You sprint together in a tight group. ${currentEventContext.stumbler} nearly stumbles but ${currentEventContext.steadier} steadies them. Heart pounding, you reach the other side.`,
          consequences: { honor: +3, health: -5, morale: +5 },
        },
        {
          text: 'Wait until full dark — fewer monsters then.',
          roleOnly: 'Medicine Cat',
          result: 'You wait, using the time to tend to blistered paws. When you finally cross in the dead of night, the Thunderpath is nearly silent. A wise call.',
          consequences: { honor: +12, health: +10, morale: +5, flag: 'cautious_crossing' },
        },
      ],
    },
    {
      id: 'thunderpath_kittypet',
      text: `A well-fed kittypet watches you from behind a fence, her collar jingling. "You look hungry," she says kindly, pushing a bowl of food under the fence. "There\'s plenty. My housefolk always leave too much."\n\nThe food smells wonderful. Your clanmates are exhausted and their bellies are empty. But taking kittypet food... what would the warrior code say?`,
      choices: [
        {
          text: 'Refuse politely. Warriors do not take charity.',
          result: '"Thank you, but we hunt for ourselves," you say. She looks puzzled but nods. Your clanmates are hungry — but proud.',
          consequences: { honor: +12, morale: -8, flag: 'refused_kittypet' },
        },
        {
          text: 'Accept the food. Your clanmates are hungry and she offered freely.',
          result: 'You eat quickly and gratefully. The kittypet seems pleased to have helped. You feel a little guilty, but everyone\'s strength is restored.',
          consequences: { honor: -5, health: +20, morale: +10 },
        },
        {
          text: 'Ask if you can hunt on the open land nearby instead.',
          result: 'She shrugs and gestures to the field. You spend half an hour hunting and catch enough for everyone. Best of both worlds.',
          consequences: { honor: +6, health: +15 },
        },
      ],
    },
    {
      id: 'thunderpath_lost_kit',
      text: `Crouching near the Thunderpath\'s edge, you hear a thin, reedy sound above the monster-roar. A small tortoiseshell kit — barely old enough to walk — is huddled against the stone barrier, mewing pitifully.\n\nShe doesn\'t belong to any clan you recognize. Her eyes are glazed with exhaustion.`,
      choices: [
        {
          text: 'Bring her with you. You can\'t leave a kit in danger.',
          result: 'You carry the kit gently across. She\'s confused and frightened but safe. Your clanmates are moved. Someone will have to carry her from here.',
          consequences: { honor: +15, health: -5, morale: +15, flag: 'saved_kit' },
        },
        {
          text: 'Leave her — she is not of your clan and you cannot afford the delay.',
          result: 'You press on. No one looks back. The sound of her mewing follows you longer than it should. Morale drops and a heavy silence settles over the group.',
          consequences: { honor: -15, morale: -20, flag: 'abandoned_kit' },
        },
        {
          text: 'Find the nearest Twoleg nest and leave her where she\'ll be found.',
          result: 'You take a short detour to leave the kit near a Twoleg door. Not ideal, but she will be found and cared for. Your conscience is eased.',
          consequences: { honor: +8, morale: +8 },
        },
      ],
    },
  ],

  2: [ // The Abandoned Twoleg Nest
    {
      prepare: () => { currentEventContext.startled = randomClanmateName(); },
      id: 'nest_rats',
      text: () => `You take shelter inside the crumbling nest as night falls. The walls are damp and smell of rot. Then you hear it — a scratching, skittering sound in the walls. Rats. Many of them.\n\nThen one drops from a beam above and lands near ${currentEventContext.startled}, who yowls in alarm. Within moments they\'re everywhere.`,
      choices: [
        {
          text: 'Fight back — drive them out together.',
          result: 'The battle is chaotic but short. Your group works together brilliantly, driving the rats out the far wall. A few bites and scratches, but you hold the shelter.',
          consequences: { honor: +5, health: -10, morale: +10 },
        },
        {
          text: 'Retreat outside — not worth the risk.',
          result: 'You abandon the shelter. The night is cold and wet, but the rats don\'t follow. You sleep in shifts under a fallen branch.',
          consequences: { health: -15, morale: -10 },
        },
        {
          text: 'Treat any wounds immediately before fighting.',
          roleOnly: 'Medicine Cat',
          result: () => `You quickly treat ${currentEventContext.startled}\'s shock, then organize a calm, precise defense. The rats are driven out with minimal injury. Your training saves the day.`,
          consequences: { honor: +10, health: -5, morale: +15, flag: 'healer_shines' },
        },
      ],
    },
    {
      id: 'nest_twoleg',
      text: `Just as you settle in for the night, lights sweep across the walls. A Twoleg monster has stopped outside. Two tall Twolegs peer in through a gap, pointing and making their rumbling noises.\n\nThey haven\'t spotted you yet. But they\'re coming closer.`,
      choices: [
        {
          text: 'Stay absolutely still and silent. Don\'t move a whisker.',
          result: 'You freeze. The Twolegs search the outer rooms but never find you in the shadows. After an agonizing wait, they leave. Perfect stillness saved you.',
          consequences: { honor: +5, morale: -5 },
        },
        {
          text: 'Hiss and make yourselves seem dangerous — scare them off.',
          result: 'Your group erupts in hisses and yowls. The Twolegs stumble back, shouting in alarm, and flee to their monster. It works — but now you\'re all too wound up to sleep.',
          consequences: { morale: -15, flag: 'scared_twolegs' },
        },
        {
          text: 'Slip quietly out the back before they enter.',
          roleOnly: 'Warrior',
          result: 'You signal the retreat with a flick of your tail. Your group moves like smoke through the back gap. The Twolegs never know you were there. Smooth.',
          consequences: { honor: +8, morale: +5 },
        },
      ],
    },
    {
      prepare: () => {
        const nonHealer = gameState.clanmates.find(c => c.role !== 'Medicine Cat') || gameState.clanmates[0];
        currentEventContext.sickCat = nonHealer ? nonHealer.name : randomClanmateName();
        currentEventContext.healer = healerName();
      },
      id: 'nest_illness',
      text: () => `In the early morning, ${currentEventContext.sickCat} won\'t get up. Their eyes are dull and their nose is warm and dry. Fever. The damp nest has gotten to them. They look up at you, ashamed. "I\'m sorry," they rasp. "I can keep going."\n\nBut you can all see they\'re not well. ${currentEventContext.healer} watches you carefully, waiting for your call.`,
      choices: [
        {
          text: 'Rest here for half a day. Their health matters more than the schedule.',
          result: () => `You let ${currentEventContext.sickCat} rest while ${currentEventContext.healer} tends to them. By midday they\'re on their paws again, thin and pale but moving. The delay was worth it.`,
          consequences: { honor: +10, health: +15, morale: +10, flag: 'cared_for_sick' },
        },
        {
          text: 'Push on. They said they can keep going, and you\'re running out of time.',
          result: () => `${currentEventContext.sickCat} walks, but slowly. By nightfall they\'re worse, and now two others are showing signs of fatigue from caring for them. The pace costs everyone.`,
          consequences: { honor: -8, health: -20, morale: -15 },
        },
        {
          text: 'Use the herbs you collected to treat him now.',
          flag_required: 'collected_herbs',
          result: () => `${currentEventContext.healer} mixes a poultice from the herbs you gathered earlier. It\'s exactly what was needed. ${currentEventContext.sickCat} is on their paws within hours. Foresight saved them.`,
          consequences: { honor: +12, health: +25, morale: +20 },
        },
      ],
    },
  ],

  3: [ // The Mountains
    {
      id: 'mountain_tribe',
      text: `Out of the mist, shapes emerge — lean, wild-looking cats with feathers and bones woven into their fur. The Tribe of Rushing Water. Their stonesight — a grey she-cat with pale eyes — regards you without warmth.\n\n"Why do forest cats walk our mountains?" she asks. Her warriors fan out behind her.`,
      choices: [
        {
          text: 'Explain the prophecy honestly and ask for safe passage.',
          result: '"StarClan speaks to the Tribe as well," the stonesight says, after a long pause. She steps aside. "Go with care." A rare gift of trust.',
          consequences: { honor: +12, morale: +15, flag: 'tribe_allied' },
        },
        {
          text: 'Say nothing about the prophecy. Just ask to pass through.',
          result: 'The tribe lets you pass but watches your every step. They don\'t trust you, and you can\'t quite trust them either.',
          consequences: { honor: -3, morale: -5 },
        },
        {
          text: 'Offer to help with whatever threat the Tribe is facing.',
          roleOnly: 'Leader',
          result: '"You lead with courage," the stonesight says, impressed. The tribe shares their shelter and food for the night. You leave as allies.',
          consequences: { honor: +18, health: +15, morale: +20, flag: 'tribe_allied' },
        },
      ],
    },
    {
      prepare: () => { currentEventContext.ledgeCat = randomClanmateName(); },
      id: 'mountain_ledge',
      text: () => `The path narrows to a ledge no wider than a cat\'s length, with a sheer drop into cloud on the left. ${currentEventContext.ledgeCat} is directly behind you when a loose stone gives way under their paw.\n\nThey scrabble desperately at the crumbling edge. There\'s only a heartbeat to react.`,
      choices: [
        {
          text: () => `Lunge and grab ${currentEventContext.ledgeCat} — pull them up yourself.`,
          result: () => `You dig your claws into the rock and seize ${currentEventContext.ledgeCat}\'s scruff. Every muscle screams. But you haul them back. They look at you with something new in their eyes.`,
          consequences: { honor: +15, health: -10, morale: +20, flag: 'saved_companion' },
        },
        {
          text: 'Form a chain — everyone grabs onto the next cat.',
          result: () => `Working together, you all pull ${currentEventContext.ledgeCat} to safety. It takes longer and everyone ends up shaking, but no one falls.`,
          consequences: { honor: +10, health: -5, morale: +15 },
        },
        {
          text: 'Shout to them to find their own footing — you can\'t risk others.',
          result: () => `${currentEventContext.ledgeCat} manages to scramble up on their own — just barely. They don\'t say anything. But they walk at the back of the group for the rest of the day.`,
          consequences: { honor: -10, morale: -20, flag: 'abandoned_companion' },
        },
      ],
    },
    {
      id: 'mountain_storm',
      prepare: () => {
        const names = gameState.clanmates.map(c => c.name);
        currentEventContext.clinger  = names[Math.floor(Math.random() * names.length)];
        currentEventContext.caller   = names.find(n => n !== currentEventContext.clinger) || names[0];
      },
      text: () => `A white blizzard rolls in with terrifying speed. Within moments you can\'t see your tail in front of your face. The wind howls like a wounded wolf. ${currentEventContext.clinger} presses against you, trembling.\n\n"We won\'t survive this in the open," ${currentEventContext.caller} calls over the roar. You spot a shallow cave to the left — but it will mean leaving the path.`,
      choices: [
        {
          text: 'Take the cave. Surviving matters more than staying on track.',
          result: 'You all pile into the cave, pressed tight against each other for warmth. The storm rages all night. By morning it has passed and you find the path again.',
          consequences: { honor: +5, health: -5, morale: +5 },
        },
        {
          text: 'Push forward — the destination must be close.',
          result: 'The blizzard tears at you mercilessly. Two cats suffer from cold by the time you find shelter. You reach the next landmark, but at a cost.',
          consequences: { honor: -5, health: -25, morale: -15 },
        },
        {
          text: 'Build a windbreak from rocks and branches right here.',
          roleOnly: 'Warrior',
          result: 'Your training kicks in. You organize the group to stack rocks into a barrier in minutes. It\'s not warm, but it blocks the wind. Everyone survives the night with minimal harm.',
          consequences: { honor: +10, health: -8, morale: +10 },
        },
      ],
    },
  ],

  4: [ // The Final Trial
    {
      id: 'final_vision',
      prepare: () => { currentEventContext.asker = randomClanmateName(); },
      text: () => `You reach the sacred place — a stone hollow where moonlight pools on the ground like water. The air smells of something ancient and holy.\n\nYou close your eyes and immediately a vision floods in: your clan\'s camp, in flames. Your clanmates\' faces. Then the flames go out — and whether they go out because you succeeded or because there is nothing left to burn... StarClan does not say.\n\nYou open your eyes. Your group watches you. "What did you see?" ${currentEventContext.asker} asks softly.`,
      choices: [
        {
          text: 'Tell them the truth — all of it, including the flames.',
          result: () => `Silence. Then ${currentEventContext.asker} straightens up. "Then we don\'t fail," they say simply. The truth has shaken them — but it has also focused them like a claw.`,
          consequences: { honor: +15, morale: -5, flag: 'told_truth' },
        },
        {
          text: 'Tell them only the hopeful part of the vision.',
          result: 'They seem reassured — but you feel the weight of what you held back pressing on your chest. The warrior code asks for honesty.',
          consequences: { honor: -8, morale: +10 },
        },
        {
          text: 'Say you saw your clan safe and waiting for you.',
          result: 'Their faces light up. But the lie sits like a stone in your belly. You chose comfort over truth.',
          consequences: { honor: -15, morale: +15, flag: 'lied_about_vision' },
        },
      ],
    },
    {
      id: 'final_sacrifice',
      prepare: () => { currentEventContext.volunteer = randomClanmateName(); },
      text: () => `At the heart of the sacred hollow stands a single silver-barked tree. Scratched into its bark is the final task of the prophecy: "One must remain behind to anchor the path home for the others."\n\nRemaining means spending the night alone in the dark, channeling StarClan\'s energy so the others can complete the ritual and return safely. It is dangerous. It is frightening. But it must be done.\n\n"I\'ll do it," says ${currentEventContext.volunteer}, stepping forward immediately. "Let me prove myself."`,
      choices: [
        {
          text: () => `Let ${currentEventContext.volunteer} stay. They volunteered and it\'s their choice.`,
          result: () => `${currentEventContext.volunteer} squares their shoulders. When you return with the dawn, they are sitting exactly where you left them, exhausted but unbroken. "Did it work?" they ask.`,
          consequences: { honor: +8, morale: +10, flag: 'stonepaw_sacrifice' },
        },
        {
          text: 'Volunteer yourself to stay instead.',
          result: 'You hold your ground at the tree as the others move forward into the dark. The night is long and full of sounds. But you do not move. You do not break.',
          consequences: { honor: +20, health: -15, flag: 'player_sacrifice' },
        },
        {
          text: 'Send the most expendable cat — it should be whoever is weakest.',
          result: 'The cat you choose looks at you without protest. But the others notice. Morale crumbles. You\'ve treated a clanmate as a tool, not a warrior.',
          consequences: { honor: -20, morale: -25, flag: 'forced_sacrifice' },
        },
      ],
    },
    {
      id: 'final_choice',
      text: `The ritual is almost complete. The silver light of StarClan shimmers all around you. But then the vision shifts — and you see the source of the darkness that sent you on this journey.\n\nIt isn\'t a monster or a rival clan. It\'s a choice your clan\'s leader made moons ago, in fear, that opened a wound in the code. StarClan shows it to you plainly.\n\nTo complete the prophecy, you must promise — before all of StarClan — that when you return, you will bring this truth to your leader. No matter the cost.`,
      choices: [
        {
          text: 'Make the vow. Whatever it costs, you will speak the truth.',
          result: 'The light blazes white. StarClan\'s voices rise all around you like wind. You feel something settle into your bones — purpose, and the weight of a promise kept.',
          consequences: { honor: +20, morale: +15, flag: 'made_vow' },
        },
        {
          text: 'Hesitate — you\'ll try, but you can\'t promise.',
          result: 'The light dims slightly. StarClan does not punish you. But they do not fully answer either. You return home with the prophecy half-fulfilled.',
          consequences: { honor: -5, flag: 'hesitated_vow' },
        },
        {
          text: 'Refuse. The truth will tear your clan apart.',
          result: 'The light goes cold. Something closes. You feel the prophecy slip away, incomplete. The wound remains open. But your clan will not have to face it — not yet.',
          consequences: { honor: -20, morale: -10, flag: 'refused_vow' },
        },
      ],
    },
  ],
};

// ── Clanmate Roster ──
// ── Name generator ──
const NAME_PREFIXES = [
  'Ash','Birch','Blaze','Boulder','Bracken','Bramble','Briar','Brook',
  'Cedar','Cinder','Cloud','Copper','Crow','Dawn','Dusk','Dust',
  'Ember','Fern','Fire','Flame','Frost','Gorse','Haze','Heather',
  'Hollow','Ivy','Jay','Lake','Leaf','Lightning','Maple','Marsh',
  'Mint','Mist','Moss','Mud','Night','Oak','Owl','Pebble',
  'Pine','Pool','Poppy','Rain','Reed','Ridge','River','Robin',
  'Rush','Sand','Shadow','Silver','Slate','Smoke','Snow','Spark',
  'Spider','Stone','Storm','Sun','Swift','Thorn','Thunder','Tiger',
  'Tumble','Vine','Whisper','Wild','Willow','Wind','Wren',
];
const NAME_SUFFIXES_WARRIOR = [
  'bark','blaze','breeze','claw','cloud','creek','dapple','dawn',
  'dream','dusk','fang','feather','fire','flight','flower','foot',
  'fur','gaze','heart','hollow','jaw','leap','light','mist',
  'moon','nose','pelt','pool','ripple','run','rush','shade',
  'shine','sky','slash','song','spark','spirit','splash','spring',
  'star','step','storm','stream','strike','stripe','swipe','tail',
  'thistle','throat','tuft','whisker','willow','wing','wish',
];
const NAME_SUFFIXES_APPRENTICE = ['paw'];

const PERSONALITIES = {
  Warrior: [
    ['Fierce and hot-headed', 'charges into danger without hesitation — sometimes without thinking.'],
    ['Quiet and deadly', 'moves without sound and strikes without warning. Other cats find them unsettling.'],
    ['Boastful but brave', 'talks big and usually delivers, though it gets them into trouble sometimes.'],
    ['Steady and reliable', 'has never broken a promise and never left a clanmate behind.'],
    ['Reckless and bold', 'takes risks no sensible cat would take — and somehow keeps surviving them.'],
    ['Battle-scarred and wise', 'has crossed more dangerous territory than anyone else here, and carries the scars to prove it.'],
    ['Cheerful and sharp', 'cracks jokes to ease tension, but when claws are needed, they\'re first to act.'],
    ['Stubborn and loyal', 'doesn\'t trust easily, but once they trust you, nothing will shake it.'],
    ['Calm under fire', 'becomes quieter the more dangerous things get. It\'s almost frightening how focused they are.'],
    ['Impulsive and warm-hearted', 'always acts on feeling first. It gets them in trouble, but it also wins them deep loyalty.'],
  ],
  'Medicine Cat': [
    ['Gentle and precise', 'knows the name and use of every herb in the forest. Rarely raises their voice.'],
    ['Deeply spiritual', 'has walked in StarClan\'s dreams more than once. They speak of it quietly, like a secret.'],
    ['Calm under pressure', 'the worse things get, the steadier their paws become. It\'s a gift you\'re grateful for.'],
    ['Soft-spoken but firm', 'will not let you make a foolish decision without saying something about it.'],
    ['Intuitive and careful', 'often senses danger before it arrives. Not prophecy — just attention. Sharp, deep attention.'],
    ['Warm but blunt', 'will sit with you when you\'re suffering, and also tell you exactly what caused it.'],
  ],
  Apprentice: [
    ['Eager and a little clumsy', 'wants to prove themselves more than anything. Sometimes tries too hard.'],
    ['Quick-witted and curious', 'asks a thousand questions but almost always finds a use for the answers.'],
    ['Nervous but determined', 'jumps at sudden sounds but has never once turned back when it counted.'],
    ['Surprisingly calm', 'doesn\'t act like an apprentice at all. There\'s something old behind those eyes.'],
    ['Excitable and brave', 'hasn\'t learned to be afraid yet, which is both inspiring and terrifying.'],
    ['Watchful and quiet', 'observes everything and says little. When they do speak, you\'d better listen.'],
  ],
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateWarriorName(usedNames, role) {
  let name, attempts = 0;
  do {
    const prefix = pick(NAME_PREFIXES);
    const suffix = role === 'Apprentice'
      ? pick(NAME_SUFFIXES_APPRENTICE)
      : pick(NAME_SUFFIXES_WARRIOR);
    name = prefix + suffix;
    attempts++;
  } while (usedNames.has(name) && attempts < 50);
  usedNames.add(name);
  return name;
}

function generatePersonality(name, role) {
  const [trait, detail] = pick(PERSONALITIES[role]);
  return `${trait}. ${name} ${detail}`;
}

// Fixed slots: role + fur stay the same each game so there's always a good mix to choose from.
// Names and personalities are generated fresh every playthrough.
const ROSTER_SLOTS = [
  { id: 'slot0', role: 'Warrior',      fur: 'ginger',        icon: '⚔' },
  { id: 'slot1', role: 'Medicine Cat', fur: 'gray',          icon: '✿' },
  { id: 'slot2', role: 'Apprentice',   fur: 'tabby',         icon: '◈' },
  { id: 'slot3', role: 'Warrior',      fur: 'black',         icon: '⚔' },
  { id: 'slot4', role: 'Warrior',      fur: 'white',         icon: '⚔' },
  { id: 'slot5', role: 'Warrior',      fur: 'tabby',         icon: '⚔' },
  { id: 'slot6', role: 'Apprentice',   fur: 'tortoiseshell', icon: '◈' },
  { id: 'slot7', role: 'Medicine Cat', fur: 'gray',          icon: '✿' },
];

let CLANMATE_ROSTER = [];

function generateRoster() {
  const usedNames = new Set([gameState.catName]);
  CLANMATE_ROSTER = ROSTER_SLOTS.map(slot => {
    const name = generateWarriorName(usedNames, slot.role);
    return {
      ...slot,
      name,
      personality: generatePersonality(name, slot.role),
    };
  });
}

// ── Endings ──
const ENDINGS = [
  {
    id: 'hero',
    title: 'A Legend Returns',
    condition: s => s.honor >= 70 && avgHealth(s) >= 60,
    text: (s) => `The clans fall silent as you and your clanmates walk back into camp. You are thinner. Your paws are worn. But you carry yourselves like warriors who have seen something true.\n\nThe elder cats study your eyes and nod slowly. They know. The prophecy is fulfilled.\n\n${s.storyFlags.made_vow ? 'You speak the truth to your leader that same night. It is hard. But it is right. And in the moons to come, the clan is stronger for it.' : 'You take your place among the warriors, knowing you kept the code when it was hardest to do so.'}\n\nSongs will be sung about ${s.catName} of ${s.clan}.`,
  },
  {
    id: 'honored',
    title: 'The Code Holds',
    condition: s => s.honor >= 50 && avgHealth(s) >= 40,
    text: (s) => `You return battered and bone-tired, but you return together. The prophecy is complete. The darkness that threatened the clans has been sealed.\n\nNot everything went perfectly. There were choices you wish you could take back. But when it truly mattered, you held to the warrior code.\n\nYour clanmates will remember this journey for the rest of their lives. So will you.`,
  },
  {
    id: 'broken',
    title: 'The Wound Remains',
    condition: s => s.honor < 50 && avgHealth(s) >= 40,
    text: (s) => `The prophecy is technically fulfilled — the destination reached, the ritual done. But something feels hollow.\n\n${s.storyFlags.abandoned_kit ? 'You still hear the kit\'s mewing sometimes, in the moments before sleep.' : ''}${s.storyFlags.lied_about_vision ? ' The lie you told at the sacred hollow sits in your belly like a cold stone.' : ''}\n\nYour clanmates follow you home in silence. The elder cats look at you carefully. They see something changed in you — and they are not sure it changed for the better.\n\nPerhaps next time, ${s.catName}, you will choose differently.`,
  },
  {
    id: 'lost',
    title: 'The Trail Goes Cold',
    condition: s => avgHealth(s) < 40,
    text: (s) => `Your group limps back to the clans' territory. Wounds fester. Morale is in ruins. ${s.storyFlags.fought_rogues ? 'The fight with the rogues cost you more than you realized.' : 'The journey ground you down, choice by choice.'}\n\nThe prophecy was completed — barely — but at a terrible cost to those who trusted you. The clans are safe for now. But whispers follow you through camp.\n\nLeadership is not just about reaching the destination, ${s.catName}. It is about who arrives with you, and in what shape.`,
  },
];

function avgHealth(s) {
  if (!s.clanmates.length) return 100;
  return s.clanmates.reduce((sum, c) => sum + c.health, 0) / s.clanmates.length;
}

// ── SVG cat faces ──
function catSVG(fur, size = 70) {
  const colors = {
    ginger:        { body: '#d4622a', stripe: null,    eye: '#2a1a0a' },
    gray:          { body: '#7a8a8a', stripe: null,    eye: '#2a1a0a' },
    black:         { body: '#1a1a2a', stripe: null,    eye: '#4a8a6a' },
    tabby:         { body: '#b8853a', stripe: '#7a5520', eye: '#2a1a0a' },
    white:         { body: '#ece8de', stripe: null,    eye: '#5a8aaa' },
    tortoiseshell: { body: '#c47a30', stripe: '#1a1a2a', eye: '#2a1a0a' },
  };
  const c = colors[fur] || colors.ginger;
  const stripes = c.stripe
    ? `<line x1="22" y1="20" x2="18" y2="32" stroke="${c.stripe}" stroke-width="2"/>
       <line x1="28" y1="18" x2="26" y2="32" stroke="${c.stripe}" stroke-width="2"/>
       <line x1="38" y1="20" x2="42" y2="32" stroke="${c.stripe}" stroke-width="2"/>`
    : '';
  const tortPatch = fur === 'tortoiseshell'
    ? `<ellipse cx="22" cy="30" rx="7" ry="9" fill="#1a1a2a" opacity="0.5"/>
       <ellipse cx="38" cy="22" rx="5" ry="7" fill="#1a1a2a" opacity="0.5"/>`
    : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60">
    <ellipse cx="30" cy="38" rx="18" ry="14" fill="${c.body}"/>
    <ellipse cx="30" cy="26" rx="13" ry="15" fill="${c.body}"/>
    <polygon points="20,14 16,4 24,12" fill="${c.body}"/>
    <polygon points="40,14 44,4 36,12" fill="${c.body}"/>
    ${stripes}${tortPatch}
    <ellipse cx="24" cy="24" rx="3" ry="4" fill="${c.eye}"/>
    <ellipse cx="36" cy="24" rx="3" ry="4" fill="${c.eye}"/>
  </svg>`;
}

// ── Screen navigation ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Cat Creator ──
function selectFur(el) {
  document.querySelectorAll('.fur-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  gameState.fur = el.dataset.fur;
}
function selectRole(el) {
  document.querySelectorAll('.role-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  gameState.role = el.dataset.role;
}
function selectClan(el) {
  document.querySelectorAll('.clan-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  gameState.clan = el.dataset.clan;
}
function submitCatCreator() {
  const name = document.getElementById('cat-name').value.trim();
  const errorEl = document.getElementById('create-error');
  if (!name || !gameState.fur || !gameState.role || !gameState.clan) {
    errorEl.classList.remove('hidden');
    return;
  }
  errorEl.classList.add('hidden');
  gameState.catName = name;
  generateRoster();
  buildClanmateRoster();
  showScreen('screen-clanmates');
}

// ── Clanmate Selection ──
function buildClanmateRoster() {
  const container = document.getElementById('clanmate-roster');
  container.innerHTML = '';
  CLANMATE_ROSTER.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'clanmate-card';
    card.dataset.id = cat.id;
    card.innerHTML = `
      <div class="clanmate-art">${catSVG(cat.fur)}</div>
      <div class="clanmate-info">
        <div class="clanmate-name">${cat.name}</div>
        <div class="clanmate-role">${cat.icon} ${cat.role}</div>
        <div class="clanmate-personality">${cat.personality}</div>
      </div>
      <div class="clanmate-check">✓</div>
    `;
    card.onclick = () => toggleClanmate(card, cat);
    container.appendChild(card);
  });
}
function toggleClanmate(card, cat) {
  const alreadySelected = card.classList.contains('selected');
  if (alreadySelected) {
    card.classList.remove('selected');
    gameState.clanmates = gameState.clanmates.filter(c => c.id !== cat.id);
  } else {
    if (gameState.clanmates.length >= 3) return;
    card.classList.add('selected');
    gameState.clanmates.push({ ...cat, health: 100, morale: 100 });
  }
  document.getElementById('selected-count').textContent = gameState.clanmates.length;
  document.getElementById('clanmate-error').classList.add('hidden');
  const atMax = gameState.clanmates.length >= 3;
  document.querySelectorAll('.clanmate-card').forEach(c => {
    if (!c.classList.contains('selected')) c.classList.toggle('dimmed', atMax);
  });
}
function submitClanmates() {
  if (gameState.clanmates.length !== 3) {
    document.getElementById('clanmate-error').classList.remove('hidden');
    return;
  }
  startJourney();
}

// ── Journey ──
let currentEvent = null;

function startJourney() {
  gameState.stage = 0;
  gameState.honor = 50;
  gameState.storyFlags = {};
  gameState.clanmates.forEach(c => { c.health = 100; c.morale = 100; });
  usedTravelEvents.clear();
  showScreen('screen-journey');
  loadStage();
}

function loadStage() {
  const stage = STAGES[gameState.stage];
  document.getElementById('hud-stage-num').textContent = gameState.stage + 1;
  document.getElementById('hud-stage-name').textContent = stage.name;
  updateHonorBar();
  updateClanmateStatus();

  // Pick a random event for this stage
  const pool = EVENTS[gameState.stage];
  currentEvent = pool[Math.floor(Math.random() * pool.length)];

  // Run the event's prepare function to populate currentEventContext
  currentEventContext = {};
  if (currentEvent.prepare) currentEvent.prepare();

  // Stage intro text then event
  const eventText = resolveText(currentEvent.text);
  document.getElementById('event-text').innerHTML =
    `<p class="stage-intro-text"><em>${stage.desc}</em></p>` +
    `<p>${eventText.replace(/\n/g, '</p><p>')}</p>`;

  buildChoices();
  document.getElementById('result-area').classList.add('hidden');
  document.getElementById('choice-area').classList.remove('hidden');
}

function buildChoices() {
  const area = document.getElementById('choice-area');
  area.innerHTML = '';
  currentEvent.choices.forEach((choice, i) => {
    // Skip choices that need a flag the player doesn't have
    if (choice.flag_required && !gameState.storyFlags[choice.flag_required]) return;
    // Show role-only choices only for that role (but also show a generic version if there is one)
    if (choice.roleOnly && choice.roleOnly !== gameState.role) return;

    const choiceText = resolveText(choice.text);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    if (choice.roleOnly) {
      btn.innerHTML = `<span class="choice-role-tag">${choice.roleOnly} only</span>${choiceText}`;
    } else {
      btn.textContent = choiceText;
    }
    btn.onclick = () => makeChoice(choice);
    area.appendChild(btn);
  });
}

function makeChoice(choice) {
  const c = choice.consequences;

  // Apply honor
  if (c.honor) gameState.honor = Math.max(0, Math.min(100, gameState.honor + c.honor));

  // Apply health/morale to all clanmates
  gameState.clanmates.forEach(cat => {
    if (c.health) cat.health = Math.max(0, Math.min(100, cat.health + c.health));
    if (c.morale) cat.morale = Math.max(0, Math.min(100, cat.morale + c.morale));
  });

  // Set story flag if any
  if (c.flag) gameState.storyFlags[c.flag] = true;

  // Show result
  document.getElementById('choice-area').classList.add('hidden');
  document.getElementById('result-area').classList.remove('hidden');
  document.getElementById('result-text').textContent = resolveText(choice.result);

  // Build stat change summary
  const changes = [];
  if (c.honor) changes.push(`${c.honor > 0 ? '+' : ''}${c.honor} Honor`);
  if (c.health) changes.push(`${c.health > 0 ? '+' : ''}${c.health} Health`);
  if (c.morale) changes.push(`${c.morale > 0 ? '+' : ''}${c.morale} Morale`);
  document.getElementById('stat-changes').innerHTML = changes
    .map(ch => `<span class="stat-tag ${ch.startsWith('+') ? 'pos' : 'neg'}">${ch}</span>`)
    .join('');

  updateHonorBar();
  updateClanmateStatus();

  // Change "Continue" button label on last stage
  const continueBtn = document.querySelector('#result-area .btn-main');
  if (gameState.stage >= STAGES.length - 1) {
    continueBtn.textContent = 'See Your Ending →';
  } else {
    continueBtn.textContent = 'Continue →';
  }
}

// ── Travel Events (passive — no choices, just fortune and misfortune) ──
const TRAVEL_EVENTS = [
  // ── Bad fortune ──
  {
    type: 'bad',
    text: () => `The ground grows damp and treacherous as evening falls. ${randomClanmateName()} steps wrong on a hidden root and lets out a sharp cry. A twisted paw — not broken, but bad enough. They limp through the next stretch of trail, jaw set, refusing to be carried. It slows the whole group down, and the worry in everyone's eyes is hard to hide.`,
    consequences: { health: -12, morale: -8 },
    summary: 'A twisted paw slows the group.',
  },
  {
    type: 'bad',
    text: () => `You wake in the grey pre-dawn to find your carefully cached prey gone. Paw prints in the mud tell the story — a fox, bold and quick, raided the camp while everyone slept. Bellies stay empty through the morning march. The group grows quiet and irritable as the sun climbs higher.`,
    consequences: { health: -15, morale: -12 },
    summary: 'A fox raided your camp in the night.',
  },
  {
    type: 'bad',
    text: () => `The rain begins without warning — not a gentle shower but a cold, relentless downpour that soaks through fur all the way to skin. Thunder rolls overhead for hours. The group huddles under a spruce tree, shivering and miserable, waiting for a gap that barely comes. You travel half the distance you planned. Everything aches.`,
    consequences: { health: -10, morale: -15 },
    summary: 'A cold rainstorm pinned the group down for hours.',
  },
  {
    type: 'bad',
    text: () => `${randomClanmateName()} drank from a stream that looked clean enough. By midmorning their stomach is in knots. They walk with their head low and don't speak. There's nothing to do but keep moving and hope it passes. It mostly does — but it costs them, and it costs the whole group's mood to watch.`,
    consequences: { health: -18, morale: -8 },
    summary: 'Bad water made a clanmate ill.',
  },
  {
    type: 'bad',
    text: () => `Without warning, a swarm of bees erupts from a hollow log someone stepped too close to. The group scatters, crashing through brambles and ditches in blind, stinging panic. When you finally regroup, everyone is panting and bleeding from scratches. Several stings swell hot under fur. It takes a long time before anyone stops looking over their shoulder.`,
    consequences: { health: -14, morale: -10 },
    summary: 'A bee swarm sent the group scattering through the brambles.',
  },
  {
    type: 'bad',
    text: () => {
      const name = randomClanmateName();
      return `${name} went to scout ahead and came back an hour later, pale beneath their fur. They won't say exactly what they saw — just that the trail ahead "felt wrong." They're not given to fear. Whatever it was, it has shaken them deeply, and their unease spreads to the others like fog.`;
    },
    consequences: { morale: -18 },
    summary: 'A clanmate returned from scouting shaken and won\'t say why.',
  },
  {
    type: 'bad',
    text: () => `The night is so cold that no one truly sleeps. You all press together for warmth, waking every hour to the sound of wind. By morning every cat is hollow-eyed and stiff-legged. A hard day's travel on almost no rest. The world seems sharper and more dangerous when you haven't slept.`,
    consequences: { health: -8, morale: -14 },
    summary: 'A freezing night left the group exhausted.',
  },

  // ── Good fortune ──
  {
    type: 'good',
    text: () => `Just when spirits are lowest, ${randomClanmateName()} picks up a scent and darts into the undergrowth. They return minutes later dragging a fat rabbit, then another. The group eats properly for the first time in days. Full bellies and a small fire's warmth change everything. The conversation flows again. For a little while, the journey feels possible.`,
    consequences: { health: +15, morale: +15 },
    summary: 'A lucky hunt filled everyone\'s belly.',
  },
  {
    type: 'good',
    text: () => `You stumble onto a sheltered hollow with a clean stream running through it — soft moss underfoot, no predator scent, and enough cover to sleep safely. The group barely speaks. They just curl up and rest, really rest, for the first time since the journey began. You all wake feeling almost like yourselves again.`,
    consequences: { health: +14, morale: +12 },
    summary: 'A perfect sheltered resting spot lifted everyone\'s spirits.',
  },
  {
    type: 'good',
    text: () => `The skies clear overnight and a full, blazing moon floods the forest path with silver light. You push on through the dark, covering twice the ground you expected. By the time dawn comes, you're ahead of where you thought you'd be. There's a lightness in everyone's step. Progress feels like its own kind of medicine.`,
    consequences: { health: -5, morale: +18 },
    summary: 'A full moon let the group travel through the night.',
  },
  {
    type: 'good',
    text: () => `${healerName()} spots something almost missed — a tight cluster of marigold and borage growing in a rocky crack. They gather quickly and quietly, and spend the evening treating paw blisters and small wounds no one had mentioned. By morning the limps are gone. It's easy to forget how much small hurts weigh on you — until they don't.`,
    consequences: { health: +18 },
    summary: `${healerName()} found healing herbs and treated the group's wounds.`,
  },
  {
    type: 'good',
    text: () => `That night, drifting in a half-sleep, you see a flash of silver-white in the dark behind your eyes. A StarClan warrior — you can't make out who — simply stands with you in the dream and says nothing. But when you wake, the dread that has been sitting in your chest since the journey started is gone. You feel watched over. Accompanied. It carries you further than any prey could.`,
    consequences: { honor: +8, morale: +15 },
    summary: 'A StarClan vision in the night restored courage.',
  },
  {
    type: 'good',
    text: () => `You cross a low ridge and the landscape opens up — a wide valley, green and pale gold, stretching out below. For a moment everyone just stops and stares. It doesn't solve anything. It doesn't change the journey. But it's beautiful, and beauty turns out to matter more than you remembered. No one speaks for a long time. Then ${randomClanmateName()} says quietly, "Worth it." And somehow — yes.`,
    consequences: { morale: +16 },
    summary: 'A stunning view reminded the group why they were fighting.',
  },

  // ── Neutral / eerie ──
  {
    type: 'neutral',
    text: () => `Howling drifts through the trees at dusk — low, long, and very close. Every cat freezes. You wait, perfectly still, for what feels like a full moon's worth of time. The howling fades. Whatever was out there either moved on or was never coming your way. But the silence it leaves behind has teeth, and no one sleeps easily that night.`,
    consequences: { morale: -6 },
    summary: 'Wolves howled close by at dusk.',
  },
  {
    type: 'neutral',
    text: () => `You cross a scent marker that belongs to no clan any of you recognize. Old — days or maybe weeks — but carefully placed, deliberate. Whoever laid it knew what they were doing. You give the territory a wide berth and say little about it. But the question follows you for the rest of the day: who was here, and where did they go?`,
    consequences: { morale: -5 },
    summary: 'You crossed the scent markers of an unknown clan.',
  },
];

let usedTravelEvents = new Set();

function showTravelEvent() {
  // Pick a travel event not yet used this run
  const available = TRAVEL_EVENTS.filter((_, i) => !usedTravelEvents.has(i));
  if (!available.length) { usedTravelEvents.clear(); }
  const pool = TRAVEL_EVENTS.filter((_, i) => !usedTravelEvents.has(i));
  const idx  = TRAVEL_EVENTS.indexOf(pick(pool));
  usedTravelEvents.add(idx);
  const ev = TRAVEL_EVENTS[idx];

  // Apply consequences
  const c = ev.consequences;
  if (c.honor)  gameState.honor  = Math.max(0, Math.min(100, gameState.honor  + c.honor));
  if (c.health) gameState.clanmates.forEach(cat => cat.health  = Math.max(0, Math.min(100, cat.health  + c.health)));
  if (c.morale) gameState.clanmates.forEach(cat => cat.morale  = Math.max(0, Math.min(100, cat.morale  + c.morale)));

  // Display in the story panel
  const eventText = typeof ev.text === 'function' ? ev.text() : ev.text;
  document.getElementById('choice-area').classList.add('hidden');
  document.getElementById('result-area').classList.add('hidden');

  const travelEl = document.getElementById('travel-area');
  travelEl.classList.remove('hidden');
  travelEl.querySelector('.travel-text').textContent = eventText;

  const changes = [];
  if (c.honor)  changes.push(`${c.honor  > 0 ? '+' : ''}${c.honor}  Honor`);
  if (c.health) changes.push(`${c.health > 0 ? '+' : ''}${c.health} Health`);
  if (c.morale) changes.push(`${c.morale > 0 ? '+' : ''}${c.morale} Morale`);
  travelEl.querySelector('.travel-stat-changes').innerHTML = changes
    .map(ch => `<span class="stat-tag ${ch.startsWith('+') ? 'pos' : 'neg'}">${ch.trim()}</span>`)
    .join('');

  travelEl.querySelector('.btn-main').textContent =
    gameState.stage >= STAGES.length - 1 ? 'See Your Ending →' : 'Press On →';

  updateHonorBar();
  updateClanmateStatus();
}

function advanceStage() {
  if (gameState.stage >= STAGES.length - 1) {
    showEnding();
  } else {
    gameState.stage++;
    showTravelEvent();
  }
}

function advanceFromTravel() {
  document.getElementById('travel-area').classList.add('hidden');
  loadStage();
}

function updateHonorBar() {
  document.getElementById('hud-honor-fill').style.width = gameState.honor + '%';
  document.getElementById('hud-honor-value').textContent = gameState.honor;
  const fill = document.getElementById('hud-honor-fill');
  if (gameState.honor >= 60) fill.style.background = '#7ec8a0';
  else if (gameState.honor >= 35) fill.style.background = '#c8a857';
  else fill.style.background = '#c86060';
}

function updateClanmateStatus() {
  const row = document.getElementById('clanmate-status-row');
  row.innerHTML = gameState.clanmates.map(cat => `
    <div class="status-card">
      <div class="status-art">${catSVG(cat.fur, 44)}</div>
      <div class="status-info">
        <div class="status-name">${cat.name}</div>
        <div class="status-bars">
          <div class="bar-row">
            <span class="bar-label">HP</span>
            <div class="bar-track"><div class="bar-fill hp-fill" style="width:${cat.health}%"></div></div>
          </div>
          <div class="bar-row">
            <span class="bar-label">Morale</span>
            <div class="bar-track"><div class="bar-fill morale-fill" style="width:${cat.morale}%"></div></div>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// ── Ending ──
function showEnding() {
  const ending = ENDINGS.find(e => e.condition(gameState)) || ENDINGS[1];
  document.getElementById('ending-title').textContent = ending.title;
  document.getElementById('ending-text').innerHTML = ending.text(gameState)
    .split('\n').map(p => p.trim() ? `<p>${p}</p>` : '').join('');

  const avg = Math.round(avgHealth(gameState));
  document.getElementById('ending-stats').innerHTML = `
    <div class="stat-tag ${gameState.honor >= 50 ? 'pos' : 'neg'}">Honor: ${gameState.honor}</div>
    <div class="stat-tag ${avg >= 60 ? 'pos' : avg >= 40 ? '' : 'neg'}">Avg. Health: ${avg}</div>
  `;
  showScreen('screen-ending');
}

function restartGame() {
  gameState.catName = '';
  gameState.fur = '';
  gameState.role = '';
  gameState.clan = '';
  gameState.clanmates = [];
  gameState.honor = 50;
  gameState.stage = 0;
  gameState.storyFlags = {};
  showScreen('screen-title');
}
