// ¿Quién soy?: animal riddles.
//
// Papá reads a clue and the boys tap the animal. A wrong tap plays the
// second, easier clue; a second wrong tap makes the right animal wiggle.
//   easy: 3 pictures to choose from (for the 4-year-old)
//   hard: 4 pictures, then a counting question: "¿Cuántos hay?" over a
//         few copies of the animal, answered with a number (for the 6-year-old)
// A game is 5 riddles and earns a sticker. With turn avatars set in
// Ajustes, the turn passes after each riddle.
"use strict";

const RIDDLE_LEVELS = { easy: { choices: 3, count: false }, hard: { choices: 4, count: true } };
const RIDDLES_PER_GAME = 5;
let riddle = null;

const riddleGone = (game) => riddle !== game;

// ---------- Menu ----------

function showRiddleMenu() {
  riddle = null;
  $("riddle-menu").classList.remove("hidden");
  $("riddle-play").classList.add("hidden");
  $("riddle-again").classList.add("hidden");
  $("riddle-score").textContent = "";
  renderTurnBadge("riddle-turn");
}

function startRiddles(level) {
  // Animals the boys have opened come first, then the rest.
  const open = shuffle(ANIMALS.filter((a) => isUnlocked(a.id)));
  const closed = shuffle(ANIMALS.filter((a) => !isUnlocked(a.id)));
  const answers = [...open, ...closed].slice(0, RIDDLES_PER_GAME);
  riddle = { level, answers, i: 0, misses: 0, phase: "guess", count: 0 };
  $("riddle-menu").classList.add("hidden");
  $("riddle-play").classList.remove("hidden");
  logEvent("riddle_start", level);
  saveProgress();
  askRiddle();
}

const riddleAnswer = () => riddle.answers[riddle.i];

function renderRiddleScore() {
  $("riddle-score").textContent = "⭐".repeat(riddle.i) + "☆".repeat(RIDDLES_PER_GAME - riddle.i);
}

// ---------- Guess the animal ----------

function askRiddle(first = riddle.i === 0) {
  const a = riddleAnswer();
  riddle.misses = 0;
  riddle.phase = "guess";
  renderRiddleScore();
  renderTurnBadge("riddle-turn");
  $("riddle-q").textContent = "🤔";

  // The answer plus other animals, shuffled.
  const others = shuffle(ANIMALS.filter((x) => x.id !== a.id)).slice(0, RIDDLE_LEVELS[riddle.level].choices - 1);
  const box = $("riddle-choices");
  box.innerHTML = "";
  box.classList.remove("counting");
  shuffle([a, ...others]).forEach((x) => {
    const b = el("button", "who-btn story-choice");
    b.dataset.id = x.id;
    b.setAttribute("aria-label", x.name);
    const pic = el("div", "story-pic");
    pic.innerHTML = animalSvg(x.id, false);
    pic.style.background = x.color;
    b.append(pic);
    b.onclick = () => onRiddleGuess(x.id, b);
    box.append(b);
  });

  const lines = [];
  if (!first && kidsOn()) lines.push(["general", "turn", GENERAL.lines.turn]);
  lines.push([a.id, "riddle1", a.lines.riddle1], ["general", "whoAmI", GENERAL.lines.whoAmI]);
  speaker.sayAll(lines);
}

// 👂: hear the clues again (both, once the second one has been given).
function riddleReplay() {
  if (!riddle) return;
  if (riddle.phase === "count") { speaker.sayAll([["general", "countAsk", GENERAL.lines.countAsk]]); return; }
  const a = riddleAnswer();
  const lines = [[a.id, "riddle1", a.lines.riddle1]];
  if (riddle.misses > 0) lines.push([a.id, "riddle2", a.lines.riddle2]);
  lines.push(["general", "whoAmI", GENERAL.lines.whoAmI]);
  speaker.sayAll(lines);
}

async function onRiddleGuess(id, btn) {
  if (!riddle || riddle.phase !== "guess") return;
  const game = riddle;
  const a = riddleAnswer();
  if (id !== a.id) {
    riddle.misses++;
    btn.classList.remove("wiggle"); void btn.offsetWidth; btn.classList.add("wiggle");
    if (riddle.misses >= 2) {
      // Show which one it is.
      const right = $("riddle-choices").querySelector(`[data-id="${a.id}"]`);
      right.classList.remove("wiggle"); void right.offsetWidth; right.classList.add("wiggle");
    }
    await speaker.sayAll([["general", "almost", GENERAL.lines.almost], [a.id, "riddle2", a.lines.riddle2]]);
    return;
  }
  riddle.phase = "wait";
  $("riddle-q").textContent = "";
  burstAt($("riddle-choices"), ["✨", "💚", "⭐"]);
  if (navigator.vibrate) navigator.vibrate(30);
  await speaker.sayAll([["general", "great", GENERAL.lines.great], [a.id, "name", a.lines.name]]);
  if (riddleGone(game)) return;
  if (RIDDLE_LEVELS[riddle.level].count) askCount(); else riddleNext();
}

// ---------- Hard level: count the animals ----------

function askCount() {
  const a = riddleAnswer();
  const n = 2 + Math.floor(Math.random() * 5); // 2 to 6
  riddle.phase = "count";
  riddle.count = n;
  $("riddle-q").textContent = "🔢❓";
  const box = $("riddle-choices");
  box.innerHTML = "";
  box.classList.add("counting");
  const herd = el("div", n > 4 ? "riddle-herd big" : "riddle-herd");
  for (let k = 0; k < n; k++) {
    const p = el("div", "story-pic");
    p.innerHTML = animalSvg(a.id, false);
    p.style.background = a.color;
    herd.append(p);
  }
  box.append(herd);
  // Three number buttons: the right one and two neighbors.
  const options = new Set([n]);
  while (options.size < 3) {
    const m = n + [-2, -1, 1, 2][Math.floor(Math.random() * 4)];
    if (m >= 1 && m <= 6) options.add(m);
  }
  const row = el("div", "who-choices");
  [...options].sort((x, y) => x - y).forEach((m) => {
    const b = el("button", "who-btn riddle-num", String(m));
    b.setAttribute("aria-label", NUMBERS.lines["n" + m]);
    b.onclick = () => onCountAnswer(m, b);
    row.append(b);
  });
  box.append(row);
  speaker.sayAll([["general", "countAsk", GENERAL.lines.countAsk]]);
}

async function onCountAnswer(m, btn) {
  if (!riddle || riddle.phase !== "count") return;
  const game = riddle;
  const say = [NUMBERS.id, "n" + m, NUMBERS.lines["n" + m]];
  if (m !== riddle.count) {
    btn.classList.remove("wiggle"); void btn.offsetWidth; btn.classList.add("wiggle");
    await speaker.sayAll([say, ["general", "almost", GENERAL.lines.almost]]);
    return;
  }
  riddle.phase = "wait";
  burstAt($("riddle-choices"), ["✨", "💚", "⭐"]);
  await speaker.sayAll([say, ["general", "great", GENERAL.lines.great]]);
  if (riddleGone(game)) return;
  riddleNext();
}

// ---------- Next riddle, or the end ----------

async function riddleNext() {
  if (kidsOn()) { progress.turn = 1 - progress.turn; saveProgress(); }
  riddle.i++;
  if (riddle.i < RIDDLES_PER_GAME) { askRiddle(); return; }

  const last = riddle.answers[RIDDLES_PER_GAME - 1];
  renderRiddleScore();
  $("riddle-q").textContent = "";
  $("riddle-choices").innerHTML = "";
  $("riddle-again").classList.remove("hidden");
  const unlockedNew = addSticker(last.id);
  logEvent("riddle_done", riddle.level);
  saveProgress();
  burstAt($("riddle-choices"), ["⭐", "✨", "🌟"]);
  const lines = [["general", "sticker", GENERAL.lines.sticker]];
  if (unlockedNew) lines.push(["general", "unlock", GENERAL.lines.unlock]);
  await speaker.sayAll(lines);
}

// ---------- Wiring ----------

$("btn-riddle-easy").innerHTML = '<span class="who-q">🤔</span>';
$("btn-riddle-hard").innerHTML = '<span class="who-q">🤔</span><span class="aa">123</span>';
$("btn-riddle-easy").onclick = () => startRiddles("easy");
$("btn-riddle-hard").onclick = () => startRiddles("hard");
$("btn-riddle-replay").onclick = riddleReplay;
$("btn-riddle-again").onclick = showRiddleMenu;
$("btn-riddle-home").onclick = () => { riddle = null; show("home"); };
