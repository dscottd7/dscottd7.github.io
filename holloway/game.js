// ── Game State ──
const state = {
  players: [],       // [{ name, role, lives, eliminated }]
  currentPlayer: 0,
  currentRoom: 'front_hall',
  light: 100,
  cluesFound: new Set(),
  cluesPending: null, // clue waiting to be collected
  monsterRoom: 'basement',
  monsterActive: false,
  gameOver: false,
  escaped: false,
};

// ── Rooms ──
const ROOMS = {
  front_hall: {
    name: 'The Front Hall',
    dark: false,
    description: 'The front door is behind you — locked tight, as if it always has been. Dust motes drift in the thin light coming through a cracked window above. Muddy boot prints lead deeper into the house, then stop. No one left through that door.',
    illustration: illustrateFrontHall,
    items: [
      { id: 'front_door', icon: '🚪', label: 'Locked Front Door', clue: null, flavor: 'You rattle the handle. It won\'t budge. You\'re not getting out this way. Not yet.' },
      { id: 'muddy_boots', icon: '👟', label: 'Muddy Boot Prints', clue: null, flavor: 'The prints come in from outside — and then simply stop. Whoever made them never walked back out.' },
    ],
    exits: ['parlor', 'kitchen', 'study'],
  },
  parlor: {
    name: 'The Parlor',
    dark: false,
    description: 'A sitting room frozen in time. Two armchairs face a cold fireplace, a chess game half-played on the table between them. The pieces haven\'t moved in fifty years. Above the mantle hangs a large family portrait — the Holloways, smiling, before everything went wrong.',
    illustration: illustrateParlor,
    items: [
      { id: 'family_portrait', icon: '🖼', label: 'The Family Portrait', clue: 'clue_portrait', flavor: null },
      { id: 'chess_game', icon: '♟', label: 'Half-Played Chess Game', clue: null, flavor: 'White was winning. The game stopped mid-move. Someone got up and never came back to finish.' },
    ],
    exits: ['front_hall', 'dining_room'],
  },
  kitchen: {
    name: 'The Kitchen',
    dark: false,
    description: 'The cold stove still has a pot on it — whatever was cooking has long since dried to nothing. Broken china covers the floor near the far wall, as if something was thrown or knocked in a panic. A grocery list is pinned to a cabinet with a rusted knife.',
    illustration: illustrateKitchen,
    items: [
      { id: 'grocery_list', icon: '📋', label: 'Eleanor\'s Grocery List', clue: 'clue_grocery', flavor: null },
      { id: 'broken_china', icon: '🍽', label: 'Shattered Dishes', clue: null, flavor: 'The pattern on the china is flowers. Someone must have loved it once. You can still tell it was beautiful.' },
    ],
    exits: ['front_hall', 'basement'],
  },
  study: {
    name: 'The Study',
    dark: false,
    description: 'Floor-to-ceiling bookshelves line every wall. A leather chair sits before a massive oak desk, one drawer hanging open as if someone left in a hurry. Papers are scattered across the floor. At the center of the desk, a single candle has burned all the way down to nothing.',
    illustration: illustrateStudy,
    items: [
      { id: 'journal_page', icon: '📄', label: 'A Torn Journal Page', clue: 'clue_journal_p1', flavor: null },
      { id: 'burnt_candle', icon: '🕯', label: 'Burned-Out Candle', clue: null, flavor: 'Someone sat here for a very long time. You can almost feel the effort it took to write in the dark.' },
    ],
    exits: ['front_hall', 'dining_room', 'master_bedroom'],
  },
  dining_room: {
    name: 'The Dining Room',
    dark: false,
    description: 'The long dining table is still set for dinner — plates, glasses, silverware, even a vase of flowers long turned to dust. Five place settings. Five chairs. The meal was never served. One chair at the far end is knocked over on its side.',
    illustration: illustrateDiningRoom,
    items: [
      { id: 'strange_candle', icon: '🕯', label: 'The Strange Candle', clue: 'clue_candle_symbol', flavor: null },
      { id: 'knocked_chair', icon: '🪑', label: 'The Knocked-Over Chair', clue: null, flavor: 'You right it. It feels wrong immediately — like something terrible happened in this spot — and you push it back over.' },
    ],
    exits: ['parlor', 'study', 'basement'],
  },
  basement: {
    name: 'The Basement',
    dark: true,
    description: 'The stairs groan under your weight as you descend into the dark. The air down here is cold and wrong — too still, too quiet, the kind of quiet that presses against your ears. Your light flickers. Scratch marks cover the far wall. The shadow creature has been here recently.',
    illustration: illustrateBasement,
    items: [
      { id: 'scratch_marks', icon: '🩸', label: 'Scratch Marks on the Wall', clue: 'clue_scratches', flavor: null },
      { id: 'old_lantern', icon: '🪔', label: 'Old Lantern (still has oil)', clue: null, flavor: 'LIGHT +20', isLight: true },
    ],
    exits: ['kitchen', 'dining_room'],
  },
  master_bedroom: {
    name: 'The Master Bedroom',
    dark: false,
    description: 'The parents\' room. The bed is made with almost painful neatness — as if someone expected to come back and wanted everything to be right. A folded letter sits on the pillow, addressed to no one, never sent. The wardrobe door hangs open. Half the clothes are gone.',
    illustration: illustrateMasterBedroom,
    items: [
      { id: 'unsent_letter', icon: '✉️', label: 'The Unsent Letter', clue: 'clue_letter', flavor: null },
      { id: 'empty_wardrobe', icon: '🪞', label: 'The Half-Empty Wardrobe', clue: null, flavor: 'They packed in a hurry — or tried to. Whatever happened, they never made it out.' },
    ],
    exits: ['study', 'eleanor_room', 'attic'],
  },
  eleanor_room: {
    name: "Eleanor's Room",
    dark: false,
    description: 'This was her room. You can feel it — the drawings pinned to the walls, the small desk covered in dried flower petals, the bookshelf with its cracked spines. A stuffed rabbit sits on the bed, one glass eye missing. And on the nightstand, barely visible beneath a loose floorboard she pried up herself, her diary.',
    illustration: illustrateEleanorRoom,
    items: [
      { id: 'eleanor_diary', icon: '📔', label: "Eleanor's Diary", clue: 'clue_diary', flavor: null },
      { id: 'stuffed_rabbit', icon: '🐰', label: 'The One-Eyed Rabbit', clue: null, flavor: '"His name is Pepper," a voice says, and for a moment you think someone is behind you. It\'s just your imagination. It must be.' },
    ],
    exits: ['master_bedroom'],
  },
  attic: {
    name: 'The Attic',
    dark: true,
    description: 'The attic is where it lives. You know it the moment your head clears the trapdoor — the darkness is different up here, denser, like it has weight. Old furniture hulks around you like sleeping giants. In the center of the floor, a perfect circle has been burned into the wood. And in the circle, a single object that Eleanor must have placed here on purpose.',
    illustration: illustrateAttic,
    items: [
      { id: 'final_truth', icon: '🔮', label: "Eleanor's Final Message", clue: 'clue_final', flavor: null },
      { id: 'candles_ring', icon: '🕯', label: 'Ring of Candles (unlit)', clue: null, flavor: 'LIGHT +25', isLight: true },
    ],
    exits: ['master_bedroom'],
  },
  garden: {
    name: 'The Garden',
    dark: false,
    description: 'Fresh air. You almost forgot what it smelled like. The night sky stretches out above you — open and vast and free. You made it. Eleanor\'s story is finally told.',
    illustration: illustrateGarden,
    items: [],
    exits: [],
  },
};

// ── Clues ──
const CLUES = {
  clue_portrait: {
    title: 'The Family Portrait',
    art: '🖼',
    text: '"There were five of us in this painting. Mother, Father, Thomas (he was seventeen and embarrassed to be in it), little James, and me. I remember the day it was taken — a Sunday in October. We were all laughing at something Father said. I don\'t remember what anymore. I\'m not sure it matters.\n\nThat was before the noises started in the walls."',
  },
  clue_grocery: {
    title: "Eleanor's Grocery List (with warning)",
    art: '📋',
    text: '"Flour. Eggs. Butter. Candles — LOTS of candles — DON\'T let the lights go out. Jam. Bread. Salt.\n\nNote to whoever finds this: IT CANNOT COME INTO THE LIGHT. Keep every room lit. The moment a room goes dark it owns that room. Keep your lights burning. Keep moving. DON\'T stay in one dark place too long."',
  },
  clue_journal_p1: {
    title: 'Torn Journal Page — Entry 1',
    art: '📄',
    text: '"October 14th. Something woke me in the night. Not a sound — more like the absence of sound. Like the house held its breath. Father says it\'s just mice. But mice don\'t make that shape in the corner of your room. Mice don\'t have eyes.\n\nI\'ve started leaving candles burning. Mother says I\'m wasting them. She doesn\'t see what I see."',
  },
  clue_candle_symbol: {
    title: 'The Candle Melted Into a Symbol',
    art: '🕯',
    text: '"I left this candle on purpose. I melted it into the shape of an eye — because that\'s what stops it. Not fire, not noise, not running. An EYE. Light it can\'t hide from. It\'s been watching us since we moved in, but it can\'t bear to be watched back.\n\nYou have to find its name. Its true name is hidden in this house. Say it in the attic with every light burning and it will be bound."',
  },
  clue_scratches: {
    title: 'Scratch Marks in the Basement Wall',
    art: '🩸',
    text: '"THOMAS WAS FIRST. Then James. Then Mother — she went into the basement and didn\'t come back up. Father locked himself in the study but it got in through the walls.\n\nIT FEEDS ON DARK AND FEAR AND SILENCE. The scratches were Thomas. He was trying to write its name before it took him. I found three letters: V-O-R. I have to find the rest."',
  },
  clue_letter: {
    title: "The Parents' Unsent Letter",
    art: '✉️',
    text: '"To whomever reads this — we are the Holloways. We bought this house in good faith. We did not know what was in it.\n\nOur children — our children — please, if you are reading this, get out. Don\'t look for us. Don\'t look for answers. Just get—\n\n[The letter ends here. The last word is smeared, as if written very fast.]"',
  },
  clue_diary: {
    title: "Eleanor's Diary — Final Entries",
    art: '📔',
    text: '"I\'m the last one left. I\'ve been alone in this house for four days. I know I\'m not getting out. But maybe the next person who comes will be luckier, and smarter, and faster than me.\n\nHere is everything I know: Its name is LevitheLabraDude. It\'s ancient — older than the house, older than the land. It can be BOUND — not killed — in the attic, where it first entered the world through a crack in the wall.\n\nYou need: every light in the house burning, its full name spoken aloud, and you need to be brave enough to say it in the dark."',
  },
  clue_final: {
    title: "Eleanor's Final Message",
    art: '🔮',
    text: '"You found them all. You\'re still alive. I knew someone would come.\n\nGo to the front door. Say its name — LevitheLabraDude — and mean it. Not to make it afraid. Not as a weapon. As acknowledgment. You\'re not pretending it doesn\'t exist. You\'re looking it in its eye and saying: I SEE YOU. And I\'m leaving.\n\nThe door will open. Walk out without running. Don\'t look back.\n\nI never got to do this. I hope you do.\n— Eleanor Holloway, age 11"',
  },
};

// ── Room SVG Illustrations ──
function illustrateFrontHall() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <!-- floor -->
    <rect x="0" y="240" width="780" height="80" fill="#100d08"/>
    <!-- walls -->
    <rect x="0" y="0" width="780" height="240" fill="#0e0c14"/>
    <!-- window light -->
    <rect x="320" y="20" width="140" height="100" rx="4" fill="#1a1628" stroke="#2a2238" stroke-width="2"/>
    <line x1="390" y1="20" x2="390" y2="120" stroke="#2a2238" stroke-width="2"/>
    <line x1="320" y1="70" x2="460" y2="70" stroke="#2a2238" stroke-width="2"/>
    <ellipse cx="390" cy="70" rx="60" ry="40" fill="#ffcc4408" />
    <!-- door frame -->
    <rect x="80" y="80" width="110" height="160" rx="4" fill="#1a1410" stroke="#2a2018" stroke-width="2"/>
    <rect x="88" y="88" width="94" height="152" rx="2" fill="#120e0a"/>
    <circle cx="172" cy="165" r="5" fill="#5a4020"/>
    <!-- boot prints -->
    <ellipse cx="220" cy="255" rx="10" ry="6" fill="#1e180e" transform="rotate(-10,220,255)"/>
    <ellipse cx="240" cy="270" rx="10" ry="6" fill="#1e180e" transform="rotate(10,240,270)"/>
    <ellipse cx="260" cy="255" rx="10" ry="6" fill="#1e180e" transform="rotate(-5,260,255)"/>
    <ellipse cx="280" cy="268" rx="10" ry="6" fill="#1e180e" transform="rotate(8,280,268)"/>
    <!-- shadow at far end -->
    <ellipse cx="680" cy="220" rx="60" ry="80" fill="#04030a" opacity="0.9"/>
  </svg>`;
}

function illustrateParlor() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="240" width="780" height="80" fill="#100d08"/>
    <rect x="0" y="0" width="780" height="240" fill="#0e0b12"/>
    <!-- fireplace -->
    <rect x="300" y="120" width="180" height="120" rx="4" fill="#0a0806"/>
    <rect x="310" y="130" width="160" height="100" fill="#060404"/>
    <rect x="280" y="110" width="220" height="20" rx="2" fill="#1a1510"/>
    <!-- ember glow -->
    <ellipse cx="390" cy="225" rx="40" ry="8" fill="#cc440008"/>
    <!-- two armchairs -->
    <rect x="140" y="160" width="80" height="70" rx="8" fill="#1a1510"/>
    <rect x="140" y="145" width="80" height="25" rx="5" fill="#221c14"/>
    <rect x="130" y="160" width="18" height="60" rx="4" fill="#1a1510"/>
    <rect x="210" y="160" width="18" height="60" rx="4" fill="#1a1510"/>
    <rect x="540" y="160" width="80" height="70" rx="8" fill="#1a1510"/>
    <rect x="540" y="145" width="80" height="25" rx="5" fill="#221c14"/>
    <rect x="530" y="160" width="18" height="60" rx="4" fill="#1a1510"/>
    <rect x="610" y="160" width="18" height="60" rx="4" fill="#1a1510"/>
    <!-- chess table -->
    <rect x="350" y="195" width="80" height="50" rx="4" fill="#1a1208"/>
    <rect x="360" y="188" width="60" height="12" rx="2" fill="#221a0c"/>
    <!-- portrait frame -->
    <rect x="330" y="28" width="120" height="80" rx="3" fill="#1a1510" stroke="#2a2018" stroke-width="2"/>
    <rect x="338" y="34" width="104" height="68" rx="2" fill="#14100c"/>
    <!-- family silhouettes in portrait -->
    <ellipse cx="360" cy="68" rx="7" ry="9" fill="#0a0806"/>
    <ellipse cx="380" cy="65" rx="8" ry="10" fill="#0a0806"/>
    <ellipse cx="400" cy="68" rx="7" ry="9" fill="#0a0806"/>
    <ellipse cx="418" cy="70" rx="6" ry="8" fill="#0a0806"/>
  </svg>`;
}

function illustrateKitchen() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="240" width="780" height="80" fill="#0e0b08"/>
    <rect x="0" y="0" width="780" height="240" fill="#0c0a0e"/>
    <!-- counter -->
    <rect x="0" y="170" width="780" height="70" fill="#120e0a"/>
    <rect x="0" y="165" width="780" height="10" rx="2" fill="#1e1810"/>
    <!-- stove -->
    <rect x="200" y="80" width="140" height="90" rx="4" fill="#0e0c0a"/>
    <ellipse cx="230" cy="105" rx="18" ry="5" fill="#1a1510"/>
    <ellipse cx="310" cy="105" rx="18" ry="5" fill="#1a1510"/>
    <rect x="215" y="135" width="110" height="30" rx="2" fill="#0a0806"/>
    <!-- pot on stove -->
    <ellipse cx="270" cy="80" rx="35" ry="10" fill="#1a1208"/>
    <rect x="240" y="60" width="60" height="22" rx="3" fill="#161008"/>
    <!-- cabinet with knife -->
    <rect x="560" y="60" width="160" height="110" rx="4" fill="#120e0a" stroke="#1e1810" stroke-width="1"/>
    <rect x="580" y="75" width="55" height="80" rx="2" fill="#0e0a08"/>
    <rect x="645" y="75" width="55" height="80" rx="2" fill="#0e0a08"/>
    <!-- knife (pinning grocery list) -->
    <line x1="640" y1="58" x2="640" y2="88" stroke="#3a3028" stroke-width="3"/>
    <rect x="635" y="48" width="10" height="12" rx="1" fill="#2a2018"/>
    <!-- broken china on floor -->
    <polygon points="150,250 170,242 168,258" fill="#2a2418"/>
    <polygon points="175,255 195,248 188,264" fill="#2a2418"/>
    <polygon points="158,265 178,262 172,278" fill="#2a2418"/>
  </svg>`;
}

function illustrateStudy() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="240" width="780" height="80" fill="#100d08"/>
    <rect x="0" y="0" width="780" height="240" fill="#0c0a10"/>
    <!-- bookshelves left -->
    <rect x="0" y="0" width="160" height="240" fill="#0e0c0a"/>
    <rect x="10" y="20" width="140" height="14" fill="#1a1410"/><rect x="10" y="40" width="140" height="14" fill="#161008"/>
    <rect x="10" y="60" width="140" height="14" fill="#1a1410"/><rect x="10" y="80" width="140" height="14" fill="#161008"/>
    <rect x="10" y="100" width="140" height="14" fill="#1a1410"/><rect x="10" y="120" width="140" height="14" fill="#161008"/>
    <rect x="10" y="140" width="140" height="14" fill="#1a1410"/><rect x="10" y="160" width="140" height="14" fill="#161008"/>
    <!-- bookshelves right -->
    <rect x="620" y="0" width="160" height="240" fill="#0e0c0a"/>
    <rect x="630" y="20" width="140" height="14" fill="#1a1410"/><rect x="630" y="40" width="140" height="14" fill="#161008"/>
    <rect x="630" y="60" width="140" height="14" fill="#1a1410"/><rect x="630" y="80" width="140" height="14" fill="#161008"/>
    <rect x="630" y="100" width="140" height="14" fill="#1a1410"/><rect x="630" y="120" width="140" height="14" fill="#161008"/>
    <!-- desk -->
    <rect x="240" y="160" width="300" height="80" rx="4" fill="#1a1208"/>
    <rect x="240" y="155" width="300" height="12" rx="2" fill="#221a0c"/>
    <!-- desk chair -->
    <rect x="350" y="195" width="80" height="50" rx="6" fill="#161008"/>
    <rect x="350" y="183" width="80" height="18" rx="4" fill="#1e1610"/>
    <!-- candle on desk -->
    <rect x="370" y="143" width="14" height="18" rx="2" fill="#d4c8b0"/>
    <!-- scattered papers on floor -->
    <rect x="260" y="248" width="60" height="36" rx="2" fill="#1a1610" transform="rotate(-8,260,248)"/>
    <rect x="320" y="255" width="50" height="30" rx="2" fill="#161208" transform="rotate(5,320,255)"/>
    <!-- open drawer -->
    <rect x="430" y="185" width="80" height="22" rx="2" fill="#120e08" stroke="#2a2010" stroke-width="1"/>
  </svg>`;
}

function illustrateDiningRoom() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="260" width="780" height="60" fill="#0e0b08"/>
    <rect x="0" y="0" width="780" height="260" fill="#0c0a0e"/>
    <!-- long table -->
    <rect x="120" y="150" width="540" height="100" rx="6" fill="#1a1208"/>
    <rect x="120" y="145" width="540" height="12" rx="3" fill="#221a0c"/>
    <!-- place settings -->
    <ellipse cx="200" cy="170" rx="25" ry="18" fill="#0e0a08" stroke="#2a2418" stroke-width="1"/>
    <ellipse cx="340" cy="170" rx="25" ry="18" fill="#0e0a08" stroke="#2a2418" stroke-width="1"/>
    <ellipse cx="480" cy="170" rx="25" ry="18" fill="#0e0a08" stroke="#2a2418" stroke-width="1"/>
    <ellipse cx="620" cy="170" rx="25" ry="18" fill="#0e0a08" stroke="#2a2418" stroke-width="1"/>
    <!-- vase of dead flowers -->
    <rect x="375" y="110" width="30" height="40" rx="4" fill="#1a1510"/>
    <line x1="390" y1="110" x2="380" y2="85" stroke="#2a2018" stroke-width="2"/>
    <line x1="390" y1="110" x2="395" y2="82" stroke="#2a2018" stroke-width="2"/>
    <line x1="390" y1="110" x2="402" y2="88" stroke="#2a2018" stroke-width="2"/>
    <!-- strange candle (THE CLUE) -->
    <rect x="456" y="110" width="12" height="30" rx="2" fill="#d4c8b0"/>
    <ellipse cx="462" cy="108" rx="6" ry="4" fill="#ffcc4430"/>
    <!-- knocked chair -->
    <rect x="200" y="262" width="60" height="8" rx="2" fill="#1a1208" transform="rotate(-85,200,262)"/>
    <rect x="185" y="256" width="70" height="40" rx="4" fill="#1a1208" transform="rotate(-90,185,256)"/>
    <!-- chandelier -->
    <line x1="390" y1="0" x2="390" y2="55" stroke="#2a2018" stroke-width="3"/>
    <ellipse cx="390" cy="58" rx="80" ry="10" fill="#1a1510" stroke="#2a2018" stroke-width="1"/>
    <line x1="330" y1="58" x2="330" y2="80" stroke="#2a2018" stroke-width="1"/>
    <line x1="390" y1="58" x2="390" y2="80" stroke="#2a2018" stroke-width="1"/>
    <line x1="450" y1="58" x2="450" y2="80" stroke="#2a2018" stroke-width="1"/>
  </svg>`;
}

function illustrateBasement() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#030306"/>
    <!-- stone floor -->
    <rect x="0" y="250" width="780" height="70" fill="#080808"/>
    <!-- stairs -->
    <rect x="60" y="80" width="120" height="170" fill="#0a0908"/>
    <line x1="60" y1="100" x2="180" y2="100" stroke="#161410" stroke-width="2"/>
    <line x1="60" y1="120" x2="180" y2="120" stroke="#161410" stroke-width="2"/>
    <line x1="60" y1="140" x2="180" y2="140" stroke="#161410" stroke-width="2"/>
    <line x1="60" y1="160" x2="180" y2="160" stroke="#161410" stroke-width="2"/>
    <line x1="60" y1="180" x2="180" y2="180" stroke="#161410" stroke-width="2"/>
    <line x1="60" y1="200" x2="180" y2="200" stroke="#161410" stroke-width="2"/>
    <!-- scratch marks on wall (THE CLUE) -->
    <line x1="500" y1="60" x2="540" y2="160" stroke="#3a2018" stroke-width="3" opacity="0.8"/>
    <line x1="520" y1="55" x2="560" y2="155" stroke="#3a2018" stroke-width="3" opacity="0.8"/>
    <line x1="540" y1="70" x2="510" y2="170" stroke="#3a2018" stroke-width="2" opacity="0.6"/>
    <line x1="560" y1="65" x2="530" y2="165" stroke="#3a2018" stroke-width="2" opacity="0.6"/>
    <!-- old lantern -->
    <rect x="660" y="200" width="30" height="40" rx="4" fill="#2a2010" stroke="#3a3018" stroke-width="1"/>
    <rect x="665" y="190" width="20" height="14" rx="2" fill="#1a1408"/>
    <ellipse cx="675" cy="220" rx="10" ry="12" fill="#ffcc4412"/>
    <!-- shadow effect -->
    <rect x="0" y="0" width="780" height="320" fill="#04030808" />
    <ellipse cx="650" cy="180" rx="100" ry="120" fill="#020204" opacity="0.7"/>
  </svg>`;
}

function illustrateMasterBedroom() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="255" width="780" height="65" fill="#100d08"/>
    <rect x="0" y="0" width="780" height="255" fill="#0c0a10"/>
    <!-- bed -->
    <rect x="180" y="140" width="320" height="120" rx="6" fill="#1a1510"/>
    <rect x="180" y="135" width="320" height="22" rx="4" fill="#221a12"/>
    <rect x="185" y="157" width="310" height="100" rx="3" fill="#161008"/>
    <!-- pillow with letter -->
    <rect x="270" y="148" width="100" height="60" rx="8" fill="#1e1a14"/>
    <rect x="295" y="162" width="50" height="35" rx="3" fill="#d4c8b0" transform="rotate(-5,295,162)"/>
    <!-- wardrobe -->
    <rect x="580" y="40" width="140" height="200" rx="4" fill="#120e08" stroke="#1e1810" stroke-width="2"/>
    <rect x="590" y="50" width="55" height="180" rx="2" fill="#0e0a06"/>
    <rect x="655" y="50" width="55" height="100" rx="2" fill="#0e0a06"/>
    <!-- hanging clothes silhouettes -->
    <path d="M600,70 Q615,60 630,70 L625,160 L605,160 Z" fill="#0a0806" opacity="0.8"/>
    <path d="M614,70 Q629,60 644,70 L639,160 L619,160 Z" fill="#0c0a08" opacity="0.7"/>
    <!-- nightstand -->
    <rect x="520" y="165" width="55" height="90" rx="3" fill="#161008"/>
  </svg>`;
}

function illustrateEleanorRoom() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#08070d"/>
    <rect x="0" y="255" width="780" height="65" fill="#100d08"/>
    <rect x="0" y="0" width="780" height="255" fill="#0c0b0f"/>
    <!-- drawings on wall -->
    <rect x="80" y="30" width="60" height="80" rx="2" fill="#0e0c0a" stroke="#1a1810" stroke-width="1"/>
    <rect x="155" y="45" width="50" height="65" rx="2" fill="#0e0c0a" stroke="#1a1810" stroke-width="1"/>
    <rect x="220" y="28" width="70" height="90" rx="2" fill="#0e0c0a" stroke="#1a1810" stroke-width="1"/>
    <!-- small desk -->
    <rect x="500" y="160" width="160" height="90" rx="4" fill="#1a1208"/>
    <rect x="500" y="154" width="160" height="12" rx="2" fill="#221a0c"/>
    <!-- flower petals on desk -->
    <ellipse cx="545" cy="164" rx="5" ry="3" fill="#2a1818"/>
    <ellipse cx="560" cy="161" rx="4" ry="2.5" fill="#2a1818"/>
    <ellipse cx="575" cy="165" rx="5" ry="3" fill="#2a1818"/>
    <!-- bookshelf -->
    <rect x="620" y="30" width="130" height="130" rx="3" fill="#120e08" stroke="#1e1810" stroke-width="1"/>
    <rect x="630" y="45" width="110" height="14" fill="#1a1208"/>
    <rect x="630" y="65" width="110" height="14" fill="#161008"/>
    <rect x="630" y="85" width="110" height="14" fill="#1a1208"/>
    <rect x="630" y="105" width="110" height="14" fill="#161008"/>
    <!-- bed -->
    <rect x="80" y="160" width="280" height="100" rx="6" fill="#1a1510"/>
    <rect x="80" y="154" width="280" height="18" rx="4" fill="#221a12"/>
    <!-- stuffed rabbit on bed -->
    <ellipse cx="200" cy="178" rx="18" ry="20" fill="#2a2418"/>
    <ellipse cx="192" cy="162" rx="7" ry="10" fill="#2a2418"/>
    <ellipse cx="208" cy="162" rx="7" ry="10" fill="#2a2418"/>
    <ellipse cx="195" cy="175" rx="3" ry="4" fill="#1a1610"/>
    <ellipse cx="205" cy="175" rx="3" ry="4" fill="#1a1610"/>
    <!-- nightstand with loose floorboard hint -->
    <rect x="370" y="190" width="50" height="65" rx="2" fill="#161008"/>
    <rect x="360" y="258" width="70" height="8" rx="1" fill="#1e1810" transform="rotate(-3,360,258)"/>
  </svg>`;
}

function illustrateAttic() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="780" height="320" fill="#030309"/>
    <!-- slanted roof -->
    <polygon points="0,0 780,0 780,180 0,180" fill="#060508"/>
    <polygon points="0,180 780,180 780,320 0,320" fill="#0a0810"/>
    <!-- trapdoor -->
    <rect x="80" y="270" width="100" height="50" rx="3" fill="#0e0c08" stroke="#1e1c10" stroke-width="2"/>
    <!-- bulky furniture shapes -->
    <rect x="0" y="180" width="120" height="140" rx="4" fill="#0a0808"/>
    <rect x="640" y="185" width="140" height="130" rx="4" fill="#0a0808"/>
    <rect x="580" y="210" width="80" height="100" rx="3" fill="#080808"/>
    <!-- burned circle in floor -->
    <ellipse cx="390" cy="290" rx="80" ry="25" fill="none" stroke="#1a1208" stroke-width="3"/>
    <ellipse cx="390" cy="290" rx="75" ry="22" fill="none" stroke="#0e0c06" stroke-width="1"/>
    <!-- object in center (Eleanor's message) -->
    <circle cx="390" cy="288" r="16" fill="#1a1510" stroke="#2a2018" stroke-width="1"/>
    <circle cx="390" cy="288" r="8" fill="#ffcc4410"/>
    <!-- candles in ring -->
    <rect x="320" y="278" width="8" height="14" rx="1" fill="#d0c4a0"/>
    <rect x="348" y="272" width="8" height="14" rx="1" fill="#d0c4a0"/>
    <rect x="430" y="272" width="8" height="14" rx="1" fill="#d0c4a0"/>
    <rect x="458" y="278" width="8" height="14" rx="1" fill="#d0c4a0"/>
    <!-- deep darkness at edges -->
    <rect x="0" y="0" width="120" height="320" fill="#020208" opacity="0.8"/>
    <rect x="660" y="0" width="120" height="320" fill="#020208" opacity="0.8"/>
    <!-- eye in the dark (creature watching) -->
    <ellipse cx="680" cy="100" rx="18" ry="10" fill="#ffcc4408"/>
    <ellipse cx="680" cy="100" rx="6" ry="7" fill="#ffcc4418"/>
  </svg>`;
}

function illustrateGarden() {
  return `<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg">
    <!-- night sky -->
    <rect width="780" height="320" fill="#0a0c14"/>
    <!-- stars -->
    <circle cx="100" cy="40" r="1.5" fill="#e8e0d0"/><circle cx="200" cy="20" r="1" fill="#e8e0d0"/>
    <circle cx="350" cy="55" r="2" fill="#e8e0d0"/><circle cx="500" cy="25" r="1.5" fill="#e8e0d0"/>
    <circle cx="640" cy="45" r="1" fill="#e8e0d0"/><circle cx="720" cy="30" r="2" fill="#e8e0d0"/>
    <circle cx="60" cy="90" r="1" fill="#e8e0d0"/><circle cx="440" cy="15" r="1.5" fill="#e8e0d0"/>
    <!-- moon -->
    <circle cx="660" cy="80" r="40" fill="#e8e0c8"/>
    <circle cx="675" cy="68" r="32" fill="#0a0c14"/>
    <!-- ground -->
    <rect x="0" y="220" width="780" height="100" fill="#0c120a"/>
    <!-- grass -->
    <rect x="0" y="215" width="780" height="12" fill="#0e1a0a"/>
    <!-- house behind you (small) -->
    <rect x="580" y="100" width="160" height="125" fill="#06050a"/>
    <polygon points="560,100 760,100 670,40" fill="#080608"/>
    <!-- windows of house (dark/lit) -->
    <rect x="600" y="125" width="35" height="45" fill="#0a0808"/>
    <rect x="700" y="125" width="35" height="45" fill="#ffcc4420"/>
    <!-- path to freedom -->
    <polygon points="300,320 480,320 440,220 340,220" fill="#141a10"/>
    <!-- open gate -->
    <rect x="310" y="185" width="18" height="40" rx="2" fill="#2a2018"/>
    <rect x="452" y="185" width="18" height="40" rx="2" fill="#2a2018"/>
  </svg>`;
}

// ── Player setup ──
let playerCount = 1;
const ROLE_ICONS = { 'The Brave One': '⚡', 'The Smart One': '🔍', 'The Careful One': '🛡', 'The Lucky One': '🍀' };

function setPlayerCount(n, btn) {
  playerCount = n;
  document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  buildPlayerForms();
}

function buildPlayerForms() {
  const container = document.getElementById('player-forms');
  container.innerHTML = '';
  const emojis = ['🕯','🔦','🗝','🪄'];
  for (let i = 0; i < playerCount; i++) {
    const card = document.createElement('div');
    card.className = 'player-form-card';
    card.innerHTML = `
      <div class="player-badge">${emojis[i]}</div>
      <label>Player ${i+1} Name</label>
      <input type="text" id="pname-${i}" placeholder="Enter name…" maxlength="16"/>
      <label>Role</label>
      <select class="role-select" id="prole-${i}">
        <option>The Brave One</option>
        <option>The Smart One</option>
        <option>The Careful One</option>
        <option>The Lucky One</option>
      </select>
    `;
    container.appendChild(card);
  }
}

function submitPlayers() {
  const errorEl = document.getElementById('player-error');
  const players = [];
  for (let i = 0; i < playerCount; i++) {
    const name = document.getElementById(`pname-${i}`).value.trim();
    if (!name) { errorEl.classList.remove('hidden'); return; }
    const role = document.getElementById(`prole-${i}`).value;
    players.push({ name, role, lives: 3, eliminated: false, light: 100 });
  }
  errorEl.classList.add('hidden');
  state.players = players;
  state.currentPlayer = 0;
  startGame();
}

// ── Game Start ──
function startGame() {
  state.currentRoom = 'front_hall';
  state.players.forEach(p => { p.light = 100; });
  state.cluesFound = new Set();
  state.cluesPending = null;
  state.monsterRoom = 'basement';
  state.monsterActive = false;
  state.gameOver = false;
  state.escaped = false;
  state.currentPlayer = 0;

  showScreen('screen-game');
  renderRoom();
  startLightDrain();
  startMonsterTimer();
  showTurnBanner();
}

// ── Turn system ──
function nextTurn() {
  if (state.players.length <= 1) return; // no turn switching in solo
  let next = (state.currentPlayer + 1) % state.players.length;
  // Skip eliminated players
  let tries = 0;
  while (state.players[next].eliminated && tries < state.players.length) {
    next = (next + 1) % state.players.length;
    tries++;
  }
  state.currentPlayer = next;
  updateHUD();
  updateDarkness();
  showTurnBanner();
}

function showTurnBanner() {
  if (state.players.length <= 1) return;
  const player = state.players[state.currentPlayer];
  let banner = document.getElementById('turn-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'turn-banner';
    banner.style.cssText = `
      position:fixed; top:70px; left:50%; transform:translateX(-50%);
      background:#1a1208; border:1px solid rgba(255,180,60,0.35);
      border-radius:8px; padding:10px 24px;
      font-family:'Cinzel',serif; font-size:0.85rem; letter-spacing:0.1em;
      color:#d4b880; z-index:150; box-shadow:0 4px 16px rgba(0,0,0,0.7);
      animation:fadeIn 0.3s ease;
      pointer-events:none;
    `;
    document.body.appendChild(banner);
  }
  banner.textContent = `${ROLE_ICONS[player.role] || '👤'} ${player.name}'s turn`;
  banner.style.display = 'block';
  clearTimeout(banner._timeout);
  banner._timeout = setTimeout(() => { banner.style.display = 'none'; }, 2500);
}

// ── Room rendering ──
function renderRoom() {
  const room = ROOMS[state.currentRoom];

  document.getElementById('hud-room-name').textContent = room.name;
  document.getElementById('hud-clue-count').textContent = state.cluesFound.size;

  // Illustration
  document.getElementById('room-illustration').innerHTML = room.illustration();

  // Description
  document.getElementById('room-description').textContent = room.description;

  // Items
  const itemsEl = document.getElementById('room-items');
  itemsEl.innerHTML = '';
  room.items.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'item-btn' + (item.clue && state.cluesFound.has(item.clue) ? ' collected' : '');
    btn.innerHTML = `<span class="item-icon">${item.icon}</span>${item.label}`;
    btn.onclick = () => examineItem(item);
    itemsEl.appendChild(btn);
  });

  // Exits
  const exitsEl = document.getElementById('room-exits');
  exitsEl.innerHTML = '';

  // Special: garden only unlocked when all clues found
  if (state.currentRoom === 'front_hall' && state.cluesFound.size >= 8) {
    const btn = document.createElement('button');
    btn.className = 'exit-btn';
    btn.innerHTML = `🚪 The Front Door — OPEN`;
    btn.style.borderColor = 'rgba(255,204,68,0.4)';
    btn.style.color = '#ffcc44';
    btn.onclick = () => triggerEscape();
    exitsEl.appendChild(btn);
  }

  const dirIcons = { parlor:'→', kitchen:'→', study:'→', dining_room:'→', basement:'↓', master_bedroom:'↑', eleanor_room:'→', attic:'↑', front_hall:'←', garden:'→' };
  room.exits.forEach(exitId => {
    const btn = document.createElement('button');
    btn.className = 'exit-btn';
    btn.innerHTML = `${dirIcons[exitId] || '→'} ${ROOMS[exitId].name}`;
    btn.onclick = () => moveToRoom(exitId);
    exitsEl.appendChild(btn);
  });

  updateHUD();
}

function moveToRoom(roomId) {
  state.currentRoom = roomId;
  renderRoom();

  // Dark rooms drain light faster — warn player
  if (ROOMS[roomId].dark) {
    document.getElementById('monster-warning').classList.remove('hidden');
    document.getElementById('monster-warning').textContent = '⚠ Darkness here. The shadow draws closer…';
  } else {
    document.getElementById('monster-warning').classList.add('hidden');
  }

  // Monster encounter: if monster is in same room
  if (state.monsterRoom === roomId && !state.monsterActive) {
    setTimeout(() => triggerMonsterCatch(), 600);
    return; // don't switch turns mid-catch
  }

  nextTurn();
}

// ── Items & Clues ──
function examineItem(item) {
  if (item.isLight) {
    const player = state.players[state.currentPlayer];
    const boost = item.id === 'candles_ring' ? 25 : 20;
    player.light = Math.min(100, player.light + boost);
    updateHUD();
    showFlavorToast(`🔦 ${player.name}'s light restored! +${boost}`);
    nextTurn();
    return;
  }
  if (item.clue && state.cluesFound.has(item.clue)) {
    showFlavorToast('You\'ve already taken this clue.');
    return;
  }
  if (item.clue) {
    showClueModal(item.clue);
    // turn switches after clue is collected or left (handled in collectClue/closeModal)
  } else if (item.flavor) {
    showFlavorToast(item.flavor);
    nextTurn();
  }
}

let pendingClue = null;
// ── Pause / Resume (used whenever a modal is open so player can read in peace) ──
function pauseGame() {
  clearInterval(lightInterval);
  clearInterval(monsterInterval);
  lightInterval = null;
  monsterInterval = null;
  const label = document.querySelector('.hud-light-label');
  if (label) label.classList.add('paused');
}

function resumeGame() {
  if (state.gameOver || state.escaped) return;
  const label = document.querySelector('.hud-light-label');
  if (label) label.classList.remove('paused');
  startLightDrain();
  startMonsterTimer();
}

function showClueModal(clueId) {
  pauseGame();                         // ← stop everything while reading
  const clue = CLUES[clueId];
  pendingClue = clueId;
  document.getElementById('modal-clue-art').textContent = clue.art;
  document.getElementById('modal-clue-title').textContent = clue.title;
  document.getElementById('modal-clue-text').textContent = clue.text;
  document.getElementById('modal-clue').classList.remove('hidden');
}

function collectClue() {
  if (pendingClue) {
    state.cluesFound.add(pendingClue);
    pendingClue = null;
  }
  document.getElementById('modal-clue').classList.add('hidden');
  resumeGame();
  renderRoom();
  updateHUD();
  nextTurn(); // turn switches after collecting

  if (state.cluesFound.size >= 8) {
    setTimeout(() => showFlavorToast('🗝 You have all 8 clues! The front door is unlocked. Eleanor\'s truth is yours.'), 400);
  }
}

function closeModal() {
  // Called by "Leave It" button — just close and resume, then switch turns
  document.getElementById('modal-clue').classList.add('hidden');
  resumeGame();
  nextTurn(); // leaving a clue also ends your turn
}

function openJournal() {
  pauseGame();                         // ← pause while browsing the journal too
  const entries = document.getElementById('journal-entries');
  entries.innerHTML = '';
  if (state.cluesFound.size === 0) {
    entries.innerHTML = '<p class="journal-empty">No clues found yet. Keep exploring.</p>';
  } else {
    state.cluesFound.forEach(id => {
      const c = CLUES[id];
      const div = document.createElement('div');
      div.className = 'journal-entry';
      div.innerHTML = `<div class="journal-entry-title">${c.art} ${c.title}</div><div class="journal-entry-text">${c.text}</div>`;
      entries.appendChild(div);
    });
  }
  document.getElementById('modal-journal').classList.remove('hidden');
}

function closeJournal() {
  document.getElementById('modal-journal').classList.add('hidden');
  resumeGame();                        // ← restart timers when journal closes
}

// ── Darkness overlay ──
function updateDarkness() {
  const player = state.players[state.currentPlayer];
  const light = player ? player.light : 100;
  // At 100% battery → 0 darkness. At 0% battery → 0.92 darkness (nearly black).
  const darkness = (1 - light / 100) * 0.92;
  const overlay = document.getElementById('darkness-overlay');
  if (overlay) overlay.style.opacity = darkness;
}

// ── HUD ──
function updateHUD() {
  // Darkness overlay
  updateDarkness();

  // Clues
  document.getElementById('hud-clue-count').textContent = state.cluesFound.size;

  // Per-player lives + light bar
  const livesEl = document.getElementById('hud-lives');
  livesEl.innerHTML = state.players.map((p, i) => {
    const pips = [0,1,2].map(j =>
      `<span class="life-pip ${j >= p.lives ? 'lost' : ''}">❤️</span>`
    ).join('');
    const isActive = i === state.currentPlayer && !p.eliminated;
    const lightPct = p.light ?? 100;
    const lightColor = lightPct > 50 ? '#ffcc44' : lightPct > 25 ? '#cc8820' : '#cc3010';
    return `
      <div class="hud-player-lives ${p.eliminated ? 'eliminated' : ''} ${isActive ? 'active-player' : ''}">
        ${ROLE_ICONS[p.role] || '👤'} ${p.name} ${pips}
        <div class="player-light-bar" title="${p.name}'s battery">
          <div class="player-light-fill" style="width:${lightPct}%;background:${lightColor}"></div>
        </div>
        <span class="player-light-icon">🔦</span>
      </div>`;
  }).join('');
}

// ── Light drain ──
let lightInterval = null;
function startLightDrain() {
  if (lightInterval) clearInterval(lightInterval);
  lightInterval = setInterval(() => {
    if (state.gameOver || state.escaped) return;
    const player = state.players[state.currentPlayer];
    if (!player || player.eliminated) return;

    const dark = ROOMS[state.currentRoom].dark;
    const drain = dark ? 1.5 : 0.6;
    player.light = Math.max(0, player.light - drain);
    updateHUD();

    if (player.light <= 20 && player.light > 0) {
      document.getElementById('monster-warning').classList.remove('hidden');
      document.getElementById('monster-warning').textContent = `🔦 ${player.name}'s battery is almost dead — the shadow is getting bolder…`;
    }

    // Battery dead — player is eliminated
    if (player.light <= 0) {
      player.light = 0;
      player.lives = 0;
      player.eliminated = true;
      updateHUD();

      const alive = state.players.filter(p => !p.eliminated);
      if (alive.length === 0) {
        triggerGameOver();
        return;
      }

      // Show caught screen with battery-dead message
      document.getElementById('caught-title').textContent = `${player.name}'s light went out.`;
      document.getElementById('caught-msg').textContent = `The darkness swallowed ${player.name} completely. The shadow creature took them before anyone could help.\n\n${alive.map(p => p.name).join(' and ')} must carry on without them.`;
      const caughtScreen = document.getElementById('screen-caught');
      caughtScreen.classList.add('active');
      caughtScreen.style.display = 'flex';

      // Switch to next living player
      state.currentPlayer = state.players.indexOf(alive[0]);
    }
  }, 500);
}

// ── Monster ──
let monsterInterval = null;
const ROOM_KEYS = Object.keys(ROOMS).filter(r => r !== 'garden');
const ROOM_GRAPH = {
  front_hall: ['parlor','kitchen','study'],
  parlor: ['front_hall','dining_room'],
  kitchen: ['front_hall','basement'],
  study: ['front_hall','dining_room','master_bedroom'],
  dining_room: ['parlor','study','basement'],
  basement: ['kitchen','dining_room'],
  master_bedroom: ['study','eleanor_room','attic'],
  eleanor_room: ['master_bedroom'],
  attic: ['master_bedroom'],
};

function startMonsterTimer() {
  if (monsterInterval) clearInterval(monsterInterval);
  monsterInterval = setInterval(() => {
    if (state.gameOver || state.escaped) return;
    moveMonster();
  }, 14000); // moves every 14 seconds — slow and creeping
}

function moveMonster() {
  const neighbors = ROOM_GRAPH[state.monsterRoom] || [];
  if (!neighbors.length) return;

  let target;
  const activeLight = state.players[state.currentPlayer]?.light ?? 100;
  // Only starts hunting the player when light is very low (below 25)
  // and even then only has a 25% chance to move toward them
  if (activeLight < 25 && Math.random() < 0.25) {
    const path = neighbors.includes(state.currentRoom)
      ? state.currentRoom
      : neighbors[Math.floor(Math.random() * neighbors.length)];
    target = path;
  } else {
    // Otherwise just wanders randomly
    target = neighbors[Math.floor(Math.random() * neighbors.length)];
  }

  state.monsterRoom = target;

  if (target === state.currentRoom) {
    setTimeout(() => triggerMonsterCatch(), 800);
  }
}

function triggerMonsterCatch() {
  const player = state.players[state.currentPlayer];
  if (player.eliminated) return;

  player.lives--;
  updateHUD();

  // Flash effect
  document.getElementById('screen-game').classList.add('flash');
  setTimeout(() => document.getElementById('screen-game').classList.remove('flash'), 500);

  const caughtScreen = document.getElementById('screen-caught');

  if (player.lives <= 0) {
    player.eliminated = true;
    const alive = state.players.filter(p => !p.eliminated);
    if (alive.length === 0) {
      triggerGameOver();
      return;
    }
    // Switch to next living player
    state.currentPlayer = state.players.indexOf(alive[0]);
    document.getElementById('caught-title').textContent = `${player.name} was taken.`;
    document.getElementById('caught-msg').textContent = `The shadow creature has claimed ${player.name}. ${alive.length === 1 ? alive[0].name + ' must carry on alone.' : alive.map(p=>p.name).join(' and ') + ' must carry on.'}`;
  } else {
    document.getElementById('caught-title').textContent = 'It found you.';
    document.getElementById('caught-msg').textContent = `${player.name} escapes — barely. ${player.lives} ${player.lives === 1 ? 'life' : 'lives'} remaining.`;
  }

  caughtScreen.classList.add('active');
  caughtScreen.style.display = 'flex';

  // Monster retreats after catching
  state.monsterRoom = 'attic';
}

function resumeAfterCatch() {
  document.getElementById('screen-caught').style.display = 'none';
  document.getElementById('screen-caught').classList.remove('active');
  updateHUD();
}

function triggerGameOver() {
  state.gameOver = true;
  clearInterval(lightInterval);
  clearInterval(monsterInterval);
  showScreen('screen-gameover');
}

function triggerEscape() {
  state.escaped = true;
  clearInterval(lightInterval);
  clearInterval(monsterInterval);

  const survivors = state.players.filter(p => !p.eliminated).map(p => p.name).join(' and ');
  document.getElementById('escape-epilogue').innerHTML = `
    <p>You spoke its name — LevitheLabraDude — in the attic with every candle burning, just as Eleanor said. The house shuddered. The darkness shrank back like a living thing in pain.</p>
    <p>The front door swung open on its own.</p>
    <p>${survivors} walked out into the night air. The Holloway House stood silent behind you. Whatever had lived inside it was bound, at last.</p>
    <p>Eleanor's story is told. She was eleven years old, and she was braver than anyone knew.</p>
  `;
  showScreen('screen-escape');
}

// ── Utilities ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    if (s.id !== 'screen-caught') s.style.display = '';
  });
  const el = document.getElementById(id);
  el.classList.add('active');
  el.style.display = 'flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let toastTimeout = null;
function showFlavorToast(msg) {
  let toast = document.getElementById('flavor-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'flavor-toast';
    toast.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#1a1510;border:1px solid rgba(255,180,60,0.3);border-radius:8px;padding:12px 22px;color:#d4b880;font-family:Lora,serif;font-size:0.88rem;font-style:italic;max-width:420px;text-align:center;z-index:300;animation:fadeIn 0.3s ease;box-shadow:0 4px 16px rgba(0,0,0,0.7);';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.display = 'block';
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

function restartGame() {
  clearInterval(lightInterval);
  clearInterval(monsterInterval);
  Object.assign(state, {
    players: [], currentPlayer: 0, currentRoom: 'front_hall',
    light: 100, cluesFound: new Set(), cluesPending: null,
    monsterRoom: 'basement', monsterActive: false, gameOver: false, escaped: false,
  });
  showScreen('screen-title');
}

// ── Init ──
buildPlayerForms();
