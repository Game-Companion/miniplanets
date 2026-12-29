// Draws the planet laid flat. Qisha stays in the middle; what leaves by one side comes back by the other.

const COLOURS = {
  dirt: "#d39a60", hedge: "#4fae4a", flower: "#4fae4a", water: "#2f7fd6", goal: "#ffffff", raft: "#8f5a2b",
  wall: "#a3566a", wood: "#e0bb80", spring: "#e0bb80", belt: "#8d93a8", dark: "#0b0d1f",
  fire: "#ff6a2b", metal: "#7d87a3", plate: "#bcc3d6", glass: "#3c6f8f", marble: "#e4dff0",
};
const SHADE = "rgb(10 14 46 / 45%)";
const canvas = document.getElementById("map");
const pen = canvas.getContext("2d");
const planet = document.createElement("canvas"); // the ground, 8 points a square
planet.width = planet.height = SQUARES * 8;

function paintGround(map) {
  const ground = planet.getContext("2d");
  const paint = (colour, ...box) => { ground.fillStyle = colour; ground.fillRect(...box); };
  map.forEach((square, i) => {
    const kind = KINDS[square], x = (i % SQUARES) * 8, y = Math.floor(i / SQUARES) * 8;
    paint(COLOURS[kind], x, y, 8, 8);
    if (kind === "goal") { paint("#2a2f6b", x, y, 4, 4); paint("#2a2f6b", x + 4, y + 4, 4, 4); }
    if (kind === "flower") { paint("#ffe9f2", x + 1, y + 1, 2, 2); paint("#ffe9f2", x + 5, y + 3, 2, 2); }
    if (kind === "spring") paint("#e8322f", x + 2, y + 2, 4, 4);
    // What blocks the way stands up: its side shows where the square below is open.
    const below = KINDS[map[(i + SQUARES) % MAP_SIZE]];
    if (BLOCKING.includes(kind) && !BLOCKING.includes(below)) paint(SHADE, x, y + 5, 8, 3);
  });
}

function disc(radius, colour) {
  pen.beginPath();
  pen.arc(0, 0, radius, 0, Math.PI * 2);
  pen.fillStyle = colour;
  pen.fill();
  pen.stroke();
}

function shape(points, colour) {
  pen.beginPath();
  points.forEach(([x, y]) => pen.lineTo(x, y));
  pen.closePath();
  pen.fillStyle = colour;
  pen.fill();
  pen.stroke();
}

const DRAW = {
  key() { shape([[0, -9], [8, 0], [0, 9], [-8, 0]], "#ffe03a"); },
  child() { disc(7, "#ff9ed0"); },
  switch() { shape([[-6, -6], [6, -6], [6, 6], [-6, 6]], "#7ff0e0"); },
  bomb() { disc(6, "#20222e"); },
  mace() { disc(7, "#e8322f"); disc(2, "#fff"); },
  beam() { shape([[2, -9], [-6, 2], [0, 2], [-2, 9], [6, -2], [0, -2]], "#e8322f"); },
  ball() { disc(5, "#e8322f"); },
  orb() { disc(6, "#e8322f"); },
};

/** Draws with the pen on a place of the planet, in steps from its middle. */
function at(x, y, drawing) {
  pen.save();
  pen.translate(x, y);
  drawing();
  pen.restore();
}

function drawMap(map, objects, qisha) {
  const { x, y, angle } = qisha;
  const size = canvas.clientWidth, points = Math.round(size * devicePixelRatio);
  if (!points) return;
  if (canvas.width !== points) canvas.width = canvas.height = points;
  // From here, one unit is one step of Qisha, and she stands at 0, 0.
  const scale = points / AROUND;
  pen.setTransform(scale, 0, 0, scale, points / 2, points / 2);
  pen.imageSmoothingEnabled = false;
  // On whole points of the screen, so that the copies of the planet meet without a seam.
  const left = Math.round(-x * scale) / scale, top = Math.round(-y * scale) / scale;
  for (const across of [-AROUND, 0, AROUND]) {
    for (const down of [-AROUND, 0, AROUND]) pen.drawImage(planet, left + across, top + down, AROUND, AROUND);
  }

  pen.strokeStyle = "#10142e";
  pen.lineWidth = 2;
  pen.lineJoin = "round";
  // Keys last: nothing hides them.
  for (const object of [...objects].sort((a, b) => (a.kind === "key") - (b.kind === "key"))) {
    at(way(x, object.x), way(y, object.y), DRAW[object.kind]);
  }

  const next = nextPlace(map, objects, qisha);
  if (next) {
    const toX = way(x, next.x), toY = way(y, next.y);
    if (Math.hypot(toX, toY) > 40) {
      at(0, 0, () => { pen.rotate(Math.atan2(toY, toX)); shape([[34, 0], [22, -7], [22, 7]], "#ffe03a"); });
    }
  }
  at(0, 0, () => {
    // 0 is east, then an eighth of a turn each, by the north. -1 is no direction.
    pen.rotate((-angle * Math.PI) / 4);
    if (angle >= 0) shape([[15, 0], [4, -8], [4, 8]], "#fff");
    disc(8, "#ff5fa8");
  });
}
