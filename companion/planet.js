// What the memory of the game means. The names come from its source: data/globe.68k and src-68k/objects.68k.

const MAP_AT = 0xff0786, MAP_SIZE = 256;            // GlobeMap: 16 rows of 16 squares
const OBJECTS_AT = 0xff0894, OBJECTS_SIZE = 48 * 4; // ObjectList: type, x, y, data
const SQUARES = 16;                                 // on each side of the planet
const SQUARE = 16;                                  // steps of Qisha in a square
const AROUND = SQUARES * SQUARE;                    // steps to walk around the planet

const STAGES_IN_ROM = 0x655ca;                      // StageList: 8 bytes a stage, the address of its plan first

// The look of each square, by its number. False springs, black walls and pits look here as they do in the game: the map keeps its secrets.
const KINDS = [
  "dirt", "hedge", "flower", "water", "goal", "raft", "raft", "wall", "wood", "spring", "spring",
  "belt", "belt", "belt", "belt", "dark", "dark", "dark", "fire", "metal", "plate", "glass", "marble",
  "raft", "raft", "raft", "raft", "raft", "raft", "raft", "raft", "raft", "raft", "raft", "raft",
];
const BLOCKING = ["hedge", "flower", "wall", "metal", "glass", "marble"]; // no way through, even by jumping

// The kind of each object, by its number. What is not here is not drawn.
const OBJECTS = {
  1: "key", 24: "key", 25: "child", 9: "switch", 8: "bomb",
  6: "mace", 7: "mace", 10: "beam", 11: "beam",
  12: "ball", 13: "ball", 14: "ball", 15: "ball",
  16: "orb", 17: "orb", 18: "orb", 19: "orb",
  20: "ball", 21: "ball", 22: "ball", 23: "ball",
};

/** The two digits of a number the game keeps as it shows it: 0x59 is 59. */
const digits = (byte) => (byte >> 4) * 10 + (byte & 15);

/** The squares of a stage as the game holds them before anything moves. */
async function readPlan(number) {
  const [a, b, c, d] = await game.rom(STAGES_IN_ROM + number * 8, 4);
  return game.rom(((a << 24) | (b << 16) | (c << 8) | d) >>> 0, MAP_SIZE);
}

/** Whether the map in memory is the one of the plan. Rafts and bombs change some squares. In its menus, the game uses this memory for something else. */
function isPlanet(map, plan) {
  const same = map.filter((square, i) => square === plan[i]).length;
  return same > MAP_SIZE * 0.7 && map.every((square) => square < KINDS.length);
}

function objectsOf(bytes) {
  const found = [];
  for (let i = 0; i < bytes.length; i += 4) {
    const kind = OBJECTS[bytes[i]];
    if (kind) found.push({ kind, x: bytes[i + 1], y: bytes[i + 2] });
  }
  return found;
}

/** The shortest way from one place to another on a round planet: from -128 to 127 steps. */
const way = (from, to) => ((to - from + AROUND * 1.5) % AROUND) - AROUND / 2;

/** Where to go next: the nearest key or crystal, then the nearest square of the goal. */
function nextPlace(map, objects, { x, y }) {
  let places = objects.filter((object) => object.kind === "key");
  if (!places.length) places = goalsOf(map);
  const far = (place) => Math.hypot(way(x, place.x), way(y, place.y));
  return places.sort((a, b) => far(a) - far(b))[0];
}

/** The middle of each square of the goal. */
function goalsOf(map) {
  const goals = [];
  map.forEach((square, i) => {
    if (KINDS[square] === "goal") goals.push({ x: (i % SQUARES + 0.5) * SQUARE, y: (Math.floor(i / SQUARES) + 0.5) * SQUARE });
  });
  return goals;
}
