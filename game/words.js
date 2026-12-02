// Compound Clash — the compound-word list.
// Every entry is [first part, second part]; the forged word is their
// concatenation. Parts are reused across many words, so the same falling
// tile (e.g. LIGHT) can complete several different compounds.
// ~230 real English compound words, all two parts.
(function (root) {
  'use strict';
  var PAIRS = [
    ['SUN', 'LIGHT'], ['SUN', 'SHINE'], ['SUN', 'FLOWER'], ['SUN', 'FISH'],
    ['SUN', 'RISE'], ['SUN', 'SET'], ['SUN', 'DAY'], ['SUN', 'BEAM'],
    ['SUN', 'BURN'], ['SUN', 'GLASS'], ['SUN', 'SPOT'], ['SUN', 'TAN'],
    ['MOON', 'LIGHT'], ['MOON', 'SHINE'], ['MOON', 'BEAM'], ['MOON', 'STONE'],
    ['MOON', 'CAKE'], ['MOON', 'WALK'],
    ['STAR', 'FISH'], ['STAR', 'LIGHT'], ['STAR', 'BOARD'], ['STAR', 'DUST'],
    ['STAR', 'GAZE'], ['STAR', 'SHIP'],
    ['FIRE', 'FLY'], ['FIRE', 'WORK'], ['FIRE', 'BALL'], ['FIRE', 'HOUSE'],
    ['FIRE', 'WOOD'], ['FIRE', 'MAN'], ['FIRE', 'PLACE'], ['FIRE', 'STONE'],
    ['WATER', 'FALL'], ['WATER', 'MELON'], ['WATER', 'WAY'], ['WATER', 'LINE'],
    ['WATER', 'PROOF'], ['WATER', 'PARK'], ['WATER', 'COLOR'],
    ['SNOW', 'MAN'], ['SNOW', 'FLAKE'], ['SNOW', 'BALL'], ['SNOW', 'BOARD'],
    ['SNOW', 'STORM'], ['SNOW', 'DROP'], ['SNOW', 'SHOE'], ['SNOW', 'PLOW'],
    ['RAIN', 'BOW'], ['RAIN', 'FALL'], ['RAIN', 'COAT'], ['RAIN', 'STORM'],
    ['RAIN', 'DROP'], ['RAIN', 'CHECK'],
    ['WIND', 'FALL'], ['WIND', 'MILL'], ['WIND', 'PIPE'], ['WIND', 'SHIELD'],
    ['WIND', 'SURF'], ['WIND', 'BLOWN'],
    ['SEA', 'SHORE'], ['SEA', 'SIDE'], ['SEA', 'BIRD'], ['SEA', 'FOOD'],
    ['SEA', 'SHELL'], ['SEA', 'WATER'], ['SEA', 'PORT'], ['SEA', 'GULL'],
    ['LAND', 'MARK'], ['LAND', 'SLIDE'], ['LAND', 'LINE'], ['LAND', 'SCAPE'],
    ['LAND', 'LORD'], ['LAND', 'FILL'],
    ['BLACK', 'BIRD'], ['BLACK', 'BOARD'], ['BLACK', 'BERRY'], ['BLACK', 'SMITH'],
    ['BLACK', 'OUT'], ['BLACK', 'JACK'],
    ['FOOT', 'BALL'], ['FOOT', 'PRINT'], ['FOOT', 'STEP'], ['FOOT', 'PATH'],
    ['FOOT', 'STOOL'], ['FOOT', 'HILL'], ['FOOT', 'LOOSE'],
    ['BUTTER', 'FLY'], ['BUTTER', 'MILK'], ['BUTTER', 'CUP'], ['BUTTER', 'SCOTCH'],
    ['BOOK', 'WORM'], ['BOOK', 'SHOP'], ['BOOK', 'MARK'], ['BOOK', 'CASE'],
    ['BOOK', 'SHELF'], ['BOOK', 'STORE'], ['BOOK', 'LET'],
    ['PLAY', 'GROUND'], ['PLAY', 'HOUSE'], ['PLAY', 'TIME'], ['PLAY', 'MATE'],
    ['PLAY', 'BOOK'], ['PLAY', 'ROOM'], ['PLAY', 'THING'],
    ['BIRD', 'CAGE'], ['BIRD', 'HOUSE'], ['BIRD', 'SONG'], ['BIRD', 'WATCH'],
    ['FISH', 'BOWL'], ['FISH', 'HOOK'], ['FISH', 'CAKE'], ['FISH', 'NET'],
    ['FISH', 'TANK'],
    ['TREE', 'HOUSE'], ['TREE', 'TOP'], ['TREE', 'LINE'], ['TREE', 'TRUNK'],
    ['HOUSE', 'BOAT'], ['HOUSE', 'WORK'], ['HOUSE', 'HOLD'], ['HOUSE', 'FLY'],
    ['HOUSE', 'TOP'], ['HOUSE', 'WIFE'],
    ['WORK', 'SHOP'], ['WORK', 'DAY'], ['WORK', 'PLACE'], ['WORK', 'BOOK'],
    ['WORK', 'OUT'], ['WORK', 'LOAD'], ['WORK', 'HORSE'],
    ['SHOP', 'KEEPER'], ['SHOP', 'LIFT'],
    ['CAKE', 'WALK'], ['CAKE', 'POP'],
    ['CUP', 'CAKE'], ['CUP', 'BOARD'],
    ['KEY', 'BOARD'], ['KEY', 'HOLE'], ['KEY', 'STONE'], ['KEY', 'RING'],
    ['TOOTH', 'BRUSH'], ['TOOTH', 'PASTE'], ['TOOTH', 'ACHE'], ['TOOTH', 'PICK'],
    ['LIGHT', 'HOUSE'], ['LIGHT', 'YEAR'], ['LIGHT', 'BULB'], ['LIGHT', 'WEIGHT'],
    ['LIGHT', 'SHOW'],
    ['FLOWER', 'POT'], ['FLOWER', 'BED'], ['FLOWER', 'GIRL'],
    ['THUNDER', 'STORM'], ['THUNDER', 'BOLT'], ['THUNDER', 'CLAP'], ['THUNDER', 'HEAD'],
    ['SAND', 'CASTLE'], ['SAND', 'BOX'], ['SAND', 'STORM'], ['SAND', 'BAR'],
    ['ICE', 'BERG'], ['ICE', 'BOX'], ['ICE', 'CREAM'], ['ICE', 'LAND'],
    ['GOLD', 'FISH'], ['GOLD', 'MINE'], ['GOLD', 'SMITH'], ['GOLD', 'RUSH'],
    ['WOOD', 'WORK'], ['WOOD', 'LAND'], ['WOOD', 'PECKER'], ['WOOD', 'CHUCK'],
    ['STONE', 'WORK'], ['STONE', 'WALL'], ['STONE', 'AGE'],
    ['GRASS', 'HOPPER'], ['GRASS', 'LAND'], ['GRASS', 'ROOT'],
    ['CORN', 'BREAD'], ['CORN', 'FIELD'], ['CORN', 'FLOWER'], ['CORN', 'FLAKE'],
    ['POP', 'CORN'], ['POP', 'STAR'],
    ['PAN', 'CAKE'], ['PAN', 'TRY'],
    ['TEA', 'POT'], ['TEA', 'CUP'], ['TEA', 'SPOON'], ['TEA', 'TIME'],
    ['HONEY', 'MOON'], ['HONEY', 'COMB'], ['HONEY', 'DEW'], ['HONEY', 'BEE'],
    ['MILK', 'SHAKE'], ['MILK', 'MAN'], ['MILK', 'WEED'],
    ['EGG', 'SHELL'], ['EGG', 'CUP'], ['EGG', 'HEAD'], ['EGG', 'PLANT'],
    ['APPLE', 'SAUCE'], ['APPLE', 'JACK'],
    ['GRAPE', 'FRUIT'], ['GRAPE', 'VINE'],
    ['LEMON', 'ADE'],
    ['PEA', 'NUT'],
    ['PEANUT', 'BUTTER'],
    ['STRAW', 'BERRY'],
    ['JELLY', 'FISH'], ['JELLY', 'BEAN'],
    ['CANDY', 'BAR'], ['CANDY', 'CANE'],
    ['COW', 'BOY'], ['COW', 'GIRL'],
    ['HORSE', 'SHOE'], ['HORSE', 'FLY'], ['HORSE', 'BACK'],
    ['DOG', 'HOUSE'], ['DOG', 'WOOD'],
    ['CAT', 'FISH'], ['CAT', 'NAP'],
    ['HEART', 'BEAT'], ['HEART', 'ACHE'], ['HEART', 'BREAK'],
    ['HAND', 'SHAKE'], ['HAND', 'CUFF'], ['HAND', 'BAG'], ['HAND', 'WORK'],
    ['HAND', 'MADE'], ['HAND', 'BALL'],
    ['AIR', 'PORT'], ['AIR', 'LINE'], ['AIR', 'PLANE'], ['AIR', 'BAG'],
    ['AIR', 'MAIL'], ['AIR', 'SHOW'],
    ['DAY', 'LIGHT'], ['DAY', 'DREAM'], ['DAY', 'TIME'], ['DAY', 'BREAK'],
    ['NIGHT', 'FALL'], ['NIGHT', 'MARE'], ['NIGHT', 'CLUB'], ['NIGHT', 'TIME'],
    ['TIME', 'OUT'], ['TIME', 'LINE'], ['TIME', 'TABLE'], ['TIME', 'WORK'],
    ['BACK', 'PACK'], ['BACK', 'YARD'], ['BACK', 'BONE'], ['BACK', 'DROP'],
    ['BACK', 'LOG'], ['BACK', 'FIRE'],
    ['WHEEL', 'CHAIR'], ['WHEEL', 'BARROW'],
    ['LIFE', 'BOAT'], ['LIFE', 'TIME'], ['LIFE', 'GUARD'],
    ['EARTH', 'QUAKE'], ['EARTH', 'WORM'],
    ['JUMP', 'ROPE'],
    ['SKY', 'LINE'], ['SKY', 'SCRAPER'], ['SKY', 'LIGHT'],
    ['SIDE', 'WALK'], ['SIDE', 'LINE'], ['SIDE', 'KICK'], ['SIDE', 'TRACK'],
    ['OVER', 'COAT'], ['OVER', 'TIME'], ['OVER', 'PASS'], ['OVER', 'LOOK'],
    ['OVER', 'FLOW'], ['OVER', 'HEAD'], ['OVER', 'BOARD'],
    ['UNDER', 'GROUND'], ['UNDER', 'WEAR'], ['UNDER', 'PASS'], ['UNDER', 'DOG'],
    ['OUT', 'SIDE'], ['OUT', 'LAW'], ['OUT', 'BACK'], ['OUT', 'HOUSE'],
    ['OUT', 'DOOR'], ['OUT', 'CAST'],
    ['IN', 'SIDE'], ['IN', 'BOX'], ['IN', 'DOOR'],
    ['UP', 'TOWN'], ['UP', 'STAIR'], ['UP', 'HILL'],
    ['DOWN', 'TOWN'], ['DOWN', 'FALL'], ['DOWN', 'STAIR'], ['DOWN', 'POUR'],
    ['DOWN', 'LOAD'],
    ['CROSS', 'BOW'], ['CROSS', 'ROAD'], ['CROSS', 'WORD'], ['CROSS', 'FIRE'],
    ['HIGH', 'WAY'], ['HIGH', 'LIGHT'], ['HIGH', 'SCHOOL'], ['HIGH', 'RISE'],
    ['HIGH', 'LAND'],
    ['WILD', 'FIRE'], ['WILD', 'LIFE'], ['WILD', 'FLOWER'], ['WILD', 'CAT'],
    ['SILVER', 'FISH'], ['SILVER', 'WARE'], ['SILVER', 'LINE'],
    ['IRON', 'MAN'], ['IRON', 'WORK'], ['IRON', 'WOOD'],
    ['PAPER', 'BACK'], ['PAPER', 'CUT'], ['PAPER', 'WORK'], ['PAPER', 'CLIP'],
    ['PAPER', 'BOY'],
    ['NEWS', 'PAPER'], ['NEWS', 'STAND'], ['NEWS', 'CAST'],
    ['BASKET', 'BALL'],
    ['BASE', 'BALL'], ['BASE', 'MENT'],
    ['SOFT', 'BALL'], ['SOFT', 'WARE'], ['SOFT', 'SPOT'],
    ['HARD', 'WARE'], ['HARD', 'HAT'], ['HARD', 'WOOD'],
    ['NOTE', 'BOOK'], ['NOTE', 'PAD'],
    ['WASH', 'ROOM'], ['WASH', 'CLOTH'], ['WASH', 'BASIN'],
    ['BATH', 'ROOM'], ['BATH', 'TUB'], ['BATH', 'HOUSE'],
    ['BED', 'ROOM'], ['BED', 'TIME'], ['BED', 'BUG'],
    ['CLASS', 'ROOM'], ['CLASS', 'MATE'],
    ['DINING', 'ROOM'],
    ['DRESS', 'MAKER'], ['DRESS', 'CODE'],
    ['DOOR', 'BELL'], ['DOOR', 'STEP'], ['DOOR', 'WAY'], ['DOOR', 'MAT'],
    ['DOOR', 'KNOB'],
    ['WINDOW', 'SILL'], ['WINDOW', 'PANE'], ['WINDOW', 'SHOP'],
    ['STAIR', 'CASE'], ['STAIR', 'WAY'],
    ['FINGER', 'NAIL'], ['FINGER', 'PRINT'], ['FINGER', 'TIP'],
    ['EYE', 'BALL'], ['EYE', 'BROW'], ['EYE', 'LASH'], ['EYE', 'GLASS'],
    ['EYE', 'SIGHT'],
    ['EAR', 'RING'], ['EAR', 'DRUM'], ['EAR', 'WAX'],
    ['HAIR', 'CUT'], ['HAIR', 'BRUSH'], ['HAIR', 'LINE'], ['HAIR', 'DO'],
    ['ARM', 'CHAIR'], ['ARM', 'PIT'],
    ['SHOE', 'LACE'], ['SHOE', 'BOX'], ['SHOE', 'HORN'],
    ['COAT', 'ROOM'],
    ['BALL', 'ROOM'], ['BALL', 'PARK'], ['BALL', 'GAME'],
    ['CARD', 'BOARD'], ['CARD', 'GAME'],
    ['CHESS', 'BOARD'], ['CHESS', 'MAN'],
    ['DART', 'BOARD'],
    ['SKATE', 'BOARD'], ['SKATE', 'PARK'],
    ['SURF', 'BOARD'],
    ['WHITE', 'BOARD'], ['WHITE', 'OUT'],
    ['CHALK', 'BOARD'],
    ['SWITCH', 'BOARD'],
    ['DASH', 'BOARD'],
    ['HEAD', 'BOARD'], ['HEAD', 'PHONE'], ['HEAD', 'LINE'], ['HEAD', 'ACHE'],
    ['HEAD', 'BAND'], ['HEAD', 'LIGHT'],
    ['SEED', 'LING'],
    ['JACK', 'POT'],
    ['FIRE', 'CRACKER'],
  ];

  // Dedupe (a few pairs appear twice on purpose above for weighting is
  // avoided: keep the first occurrence only).
  var seen = {};
  var WORDS = [];
  var PARTS_SET = {};
  var i, w;
  for (i = 0; i < PAIRS.length; i++) {
    w = PAIRS[i][0] + PAIRS[i][1];
    if (!seen[w]) {
      seen[w] = true;
      WORDS.push({ word: w, parts: [PAIRS[i][0], PAIRS[i][1]] });
      PARTS_SET[PAIRS[i][0]] = true;
      PARTS_SET[PAIRS[i][1]] = true;
    }
  }
  var PARTS = Object.keys(PARTS_SET).sort();

  // word -> parts, for validation and hints.
  var WORD_MAP = {};
  for (i = 0; i < WORDS.length; i++) WORD_MAP[WORDS[i].word] = WORDS[i].parts;

  var api = { WORDS: WORDS, PARTS: PARTS, WORD_MAP: WORD_MAP };
  root.COMPOUND_WORDS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
