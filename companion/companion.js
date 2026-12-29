let values = null;
let map = null;
let objects = [];
let stage = -1; // the number of the stage whose plan is read
let plan = null;

const show = (id, text) => { document.querySelector(`#${id} dd`).textContent = text; };

function redraw() {
  if (!values || !map) return;
  const landed = plan !== null && isPlanet(map, plan);
  document.body.classList.toggle("waiting", !landed);
  if (!landed) return;
  paintGround(map);
  drawMap(map, objects, values);
}

async function follow(number) {
  if (number === stage) return;
  stage = number;
  plan = null;
  try {
    const read = await readPlan(number);
    if (number === stage) plan = read;
  } catch (error) {
    console.log(`The plan of the stage cannot be read: ${error.message}`);
  }
  redraw();
}

game.watch(["lives", "number", "stage", "keys", "time", "x", "y", "angle"], (now) => {
  values = now;
  follow(now.number);
  // Stages that end in 0 or 9 are the ones of a boss, where crystals replace the keys.
  const boss = [0, 9].includes(now.stage & 15);
  document.querySelector("#keys dt").textContent = boss ? "Crystals" : "Keys";
  show("keys", now.keys);
  show("time", digits(now.time));
  show("lives", digits(now.lives));
  show("stage", `${now.stage >> 4}-${now.stage & 15}`);
  document.getElementById("time").classList.toggle("low", digits(now.time) <= 10);
  redraw();
}, { rate: 30 });

game.watchMemory([[MAP_AT, MAP_SIZE], [OBJECTS_AT, OBJECTS_SIZE]], ([squares, list]) => {
  map = [...squares];
  objects = objectsOf(list);
  redraw();
}, { rate: 30 });

addEventListener("resize", redraw);
game.on("pause", () => document.body.classList.add("asleep"));
game.on("resume", () => document.body.classList.remove("asleep"));
