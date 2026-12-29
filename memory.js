// Memoria: a memory card game.
//
// Two levels, picked with two big buttons (no words needed):
//   easy: 4 pairs, picture + picture (for the 4-year-old)
//   hard: 6 pairs, picture + word card such as "el perro" (for the 6-year-old)
//
// Flipping a card says the animal's name. A match keeps the turn, a miss
// passes it to the brother (when turn avatars are set in Ajustes).
// The boys share one score: finding every pair earns a sticker.
"use strict";

const MEMORY_LEVELS = { easy: { pairs: 4 }, hard: { pairs: 6 } };
const MEM_GAP = 10;

// Pick the number of columns that gives the biggest cards on this screen.
function memoryLayout(count) {
  const W = Math.max(240, $("mem-body").clientWidth - 28);
  const H = Math.max(300, window.innerHeight - 190);
  let best = { cols: 2, cardW: 0 };
  for (const cols of [2, 3, 4]) {
    if (count % cols) continue;
    const rows = count / cols;
    const byWidth = (W - MEM_GAP * (cols - 1)) / cols;
    const byHeight = ((H - MEM_GAP * (rows - 1)) / rows) * 0.75; // cards are 3:4
    const cardW = Math.floor(Math.min(byWidth, byHeight));
    if (cardW > best.cardW) best = { cols, cardW };
  }
  return best;
}
let mem = null;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showMemoryLevels() {
  mem = null;
  $("mem-levels").classList.remove("hidden");
  $("mem-grid").classList.add("hidden");
  $("mem-again").classList.add("hidden");
  $("mem-score").textContent = "";
  renderTurnBadge("mem-turn");
}

function startMemory(level) {
  const { pairs } = MEMORY_LEVELS[level];
  // Animals the boys have opened come first, then the rest.
  const open = shuffle(ANIMALS.filter((a) => isUnlocked(a.id)));
  const closed = shuffle(ANIMALS.filter((a) => !isUnlocked(a.id)));
  const chosen = [...open, ...closed].slice(0, pairs);
  const cards = chosen.flatMap((a) => [
    { id: a.id, kind: "pic" },
    { id: a.id, kind: level === "hard" ? "word" : "pic" },
  ]);
  mem = { level, cards: shuffle(cards), open: [], found: 0, pairs, busy: false };
  mem.cards.forEach((c) => { c.up = false; c.done = false; });
  $("mem-levels").classList.add("hidden");
  $("mem-again").classList.add("hidden");
  $("mem-grid").classList.remove("hidden");
  logEvent("memory_start", level);
  saveProgress();
  renderMemory();
}

function renderMemory() {
  const grid = $("mem-grid");
  grid.innerHTML = "";
  const { cols, cardW } = memoryLayout(mem.cards.length);
  grid.style.gridTemplateColumns = `repeat(${cols}, ${cardW}px)`;
  mem.cards.forEach((c, i) => {
    const a = byId[c.id];
    const b = el("button", "mcard" + (c.up || c.done ? " up" : "") + (c.done ? " done" : ""));
    b.setAttribute("aria-label", c.up || c.done ? a.name : "carta");
    b.dataset.id = c.id;
    const inner = el("div", "mcard-inner");
    const back = el("div", "mface mback", "🐾");
    const front = el("div", "mface mfront");
    front.style.background = a.color;
    if (c.kind === "pic") front.innerHTML = animalSvg(a.id, false);
    else front.append(el("span", "mword", a.name));
    inner.append(back, front);
    b.append(inner);
    b.onclick = () => flipCard(i);
    grid.append(b);
  });
  $("mem-score").textContent = "⭐".repeat(mem.found) + "☆".repeat(mem.pairs - mem.found);
  renderTurnBadge("mem-turn");
}

async function flipCard(i) {
  const c = mem && mem.cards[i];
  if (!c || mem.busy || c.up || c.done) return;
  c.up = true;
  mem.open.push(i);
  renderMemory();
  const a = byId[c.id];
  speaker.sayAll([[a.id, "name", a.lines.name]]);
  if (mem.open.length < 2) return;

  const [i1, i2] = mem.open;
  mem.open = [];
  if (mem.cards[i1].id === mem.cards[i2].id) {
    mem.cards[i1].done = mem.cards[i2].done = true;
    mem.found++;
    if (navigator.vibrate) navigator.vibrate(30);
    renderMemory();
    if (mem.found === mem.pairs) finishMemory(c.id);
  } else {
    // Leave both cards up long enough to see them, then turn them back over.
    mem.busy = true;
    await new Promise((r) => setTimeout(r, 1400));
    if (!mem) return;
    mem.cards[i1].up = mem.cards[i2].up = false;
    mem.busy = false;
    if (kidsOn()) { progress.turn = 1 - progress.turn; saveProgress(); }
    renderMemory();
  }
}

async function finishMemory(lastId) {
  const unlockedNew = addSticker(lastId);
  logEvent("memory_done", mem.level);
  saveProgress();
  burstAt($("mem-grid"), ["⭐", "✨", "🌟"]);
  const lines = [["general", "memoryWin", GENERAL.lines.memoryWin], ["general", "sticker", GENERAL.lines.sticker]];
  if (unlockedNew) lines.push(["general", "unlock", GENERAL.lines.unlock]);
  $("mem-again").classList.remove("hidden");
  await speaker.sayAll(lines);
}

// Same confetti as a round, but over any element.
function burstAt(target, emojis) {
  const box = el("div", "burst");
  target.parentElement.append(box);
  for (let i = 0; i < 16; i++) {
    const p = el("i", "", emojis[i % emojis.length]);
    const ang = (Math.PI * 2 * i) / 16;
    p.style.setProperty("--dx", Math.cos(ang) * 170 + "px");
    p.style.setProperty("--dy", Math.sin(ang) * 170 + "px");
    box.append(p);
  }
  setTimeout(() => box.remove(), 1200);
}

// The level buttons show pictures, not words: two dogs, or a dog and "Aa".
$("btn-mem-easy").innerHTML = animalSvg("perro", false) + animalSvg("perro", false);
$("btn-mem-hard").innerHTML = animalSvg("perro", false) + '<span class="aa">Aa</span>';

$("btn-mem-easy").onclick = () => startMemory("easy");
$("btn-mem-hard").onclick = () => startMemory("hard");
$("btn-mem-again").onclick = () => startMemory(mem ? mem.level : "easy");
$("btn-mem-home").onclick = () => { mem = null; show("home"); };
