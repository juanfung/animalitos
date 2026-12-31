// Eco: the boys hear papá's line, record it back, then hear both.
//
//   easy: the animal's name line ("¡Es un perro!"), for the 4-year-old
//   hard: the sound line ("El perro hace guau, guau."), for the 6-year-old
//
// A game is 3 animals. When turn avatars are set in Ajustes, the turn
// passes after each animal. Finishing earns a sticker.
//
// "¿Quién habla?" plays a voice the app has heard (papá, a brother, or the
// phone's own voice) and they tap who it is. 5 right answers earn a sticker.
//
// The boys' recordings go in the same on-device store as papá's, under keys
// like "eco:0:perro:name" (kid 0 or 1, or "x" when no avatars are set).
"use strict";

const ECO_LEVELS = { easy: { line: "name", maxMs: 5000 }, hard: { line: "sound", maxMs: 8000 } };
const ECO_ANIMALS = 3;
const WHO_ROUNDS = 5;
const PAPA = "🧔";
const ROBOT = "🤖";
let eco = null;

const kidSlot = () => (kidsOn() ? String(progress.turn) : "x");
const ecoKey = (slot, animalId, line) => `eco:${slot}:${animalId}:${line}`;
const isEcoKey = (k) => /^eco:[01x]:[a-z]+:(name|sound)$/.test(k);
const kidEmoji = (slot) => (slot === "x" ? "🧒" : settings.kids[slot] || "🧒");

// ---------- Recording a short clip ----------

// Starts the microphone. Returns { stop, done } where done resolves to the
// recorded Blob (or null). It also stops by itself after maxMs.
async function startClip(maxMs) {
  if (!navigator.mediaDevices || !window.MediaRecorder) return null;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    return null;
  }
  const mime = pickMime();
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((resolve) => {
    mr.onstop = () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      resolve(chunks.length ? new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" }) : null);
    };
  });
  const timer = setTimeout(() => mr.state === "recording" && mr.stop(), maxMs);
  mr.start();
  return { stop: () => mr.state === "recording" && mr.stop(), done };
}

// ---------- Menu ----------

function showEcoMenu() {
  eco = null;
  $("eco-menu").classList.remove("hidden");
  $("eco-play").classList.add("hidden");
  $("eco-who").classList.add("hidden");
  $("eco-again").classList.add("hidden");
  $("eco-score").textContent = "";
  renderTurnBadge("eco-turn");
}

const ecoGone = (game) => eco !== game;

// ---------- Eco: listen, record, hear both ----------

function startEco(level) {
  // Animals the boys have opened come first, then the rest (as in Memoria).
  const open = shuffle(ANIMALS.filter((a) => isUnlocked(a.id)));
  const closed = shuffle(ANIMALS.filter((a) => !isUnlocked(a.id)));
  const animals = [...open, ...closed].slice(0, ECO_ANIMALS);
  eco = { mode: "eco", level, animals, i: 0, rec: null };
  $("eco-menu").classList.add("hidden");
  $("eco-play").classList.remove("hidden");
  logEvent("eco_start", level);
  saveProgress();
  ecoListen();
}

function ecoAnimal() { return eco.animals[eco.i]; }

function setEcoButtons(mode) {
  // mode: "wait" (nothing), "mic", "recording", "after" (try again / next)
  $("btn-eco-mic").classList.toggle("hidden", mode !== "mic" && mode !== "recording");
  $("btn-eco-mic").classList.toggle("recording", mode === "recording");
  $("btn-eco-mic").textContent = mode === "recording" ? "■" : "🎤";
  $("eco-after").classList.toggle("hidden", mode !== "after");
}

// Shows who is talking: papá's drawn face, or an emoji for anyone else.
function setFace(elm, who) {
  if (who === PAPA) elm.innerHTML = papaSvg();
  else elm.textContent = who || "";
}

function showSpeaker(emoji) {
  setFace($("eco-who-talks"), emoji);
}

// again: the 🔁 button, so skip the opening lines.
async function ecoListen(again) {
  const game = eco;
  const a = ecoAnimal();
  const line = ECO_LEVELS[eco.level].line;
  const art = $("eco-animal");
  art.innerHTML = animalSvg(a.id, false);
  art.style.background = a.color;
  $("eco-score").textContent = "⭐".repeat(eco.i) + "☆".repeat(eco.animals.length - eco.i);
  $("eco-words").textContent = a.lines[line];
  renderTurnBadge("eco-turn");
  setEcoButtons("wait");

  const lines = [];
  if (!again && eco.i === 0) lines.push(["general", "ecoIntro", GENERAL.lines.ecoIntro]);
  else if (!again && kidsOn()) lines.push(["general", "turn", GENERAL.lines.turn]);
  showSpeaker(PAPA);
  const ok = await speaker.sayAll([...lines, [a.id, line, a.lines[line]]]);
  showSpeaker("");
  if (!ok || ecoGone(game)) return;
  setEcoButtons("mic");
  await speaker.sayAll([["general", "ecoYou", GENERAL.lines.ecoYou]]);
}

async function onEcoMic() {
  if (!eco || eco.mode !== "eco" || !ecoAnimal()) return;
  if (eco.rec) { eco.rec.stop(); return; }
  const game = eco;
  speaker.stop();
  const rec = await startClip(ECO_LEVELS[eco.level].maxMs);
  if (ecoGone(game)) { if (rec) rec.stop(); return; }
  if (!rec) {
    alert("No pude usar el micrófono. Revisa el permiso del micrófono para esta página.");
    return;
  }
  eco.rec = rec;
  setEcoButtons("recording");
  showSpeaker(kidEmoji(kidSlot()));
  const blob = await rec.done;
  if (ecoGone(game)) return;
  eco.rec = null;
  showSpeaker("");
  if (!blob || blob.size < 1000) { setEcoButtons("mic"); return; } // too short, try again
  const a = ecoAnimal();
  const line = ECO_LEVELS[eco.level].line;
  await clips.put(ecoKey(kidSlot(), a.id, line), blob);
  logEvent("eco_record", a.id);
  saveProgress();
  ecoPlayBoth(blob);
}

// Papá's line, then the child's, with whoever is talking shown on screen.
async function ecoPlayBoth(blob) {
  const game = eco;
  const a = ecoAnimal();
  const line = ECO_LEVELS[eco.level].line;
  setEcoButtons("wait");
  showSpeaker(PAPA);
  const ok = await speaker.sayAll([[a.id, line, a.lines[line]]]);
  if (!ok || ecoGone(game)) return;
  showSpeaker(kidEmoji(kidSlot()));
  await speaker.playBlob(blob);
  if (ecoGone(game)) return;
  showSpeaker("");
  burstAt($("eco-animal"), ["🎤", "✨", "💚"]);
  if (navigator.vibrate) navigator.vibrate(30);
  setEcoButtons("after");
}

async function ecoNext() {
  if (!eco || eco.mode !== "eco" || !ecoAnimal()) return;
  if (kidsOn()) { progress.turn = 1 - progress.turn; saveProgress(); }
  eco.i++;
  if (eco.i < eco.animals.length) { ecoListen(); return; }

  const last = eco.animals[eco.animals.length - 1];
  $("eco-score").textContent = "⭐".repeat(eco.animals.length);
  setEcoButtons("wait");
  $("eco-again").classList.remove("hidden");
  const unlockedNew = addSticker(last.id);
  logEvent("eco_done", eco.level);
  saveProgress();
  burstAt($("eco-animal"), ["⭐", "✨", "🌟"]);
  const lines = [["general", "ecoWin", GENERAL.lines.ecoWin], ["general", "sticker", GENERAL.lines.sticker]];
  if (unlockedNew) lines.push(["general", "unlock", GENERAL.lines.unlock]);
  await speaker.sayAll(lines);
}

// ---------- ¿Quién habla? ----------

// Every voice the app can play, grouped by who it is.
async function voicePool() {
  const keys = [...(await clips.keys())];
  const pool = {};
  const add = (who, item) => (pool[who] = pool[who] || []).push(item);
  ANIMALS.forEach((a) => Object.entries(a.lines).forEach(([k, text]) => {
    if (keys.includes(clipKey(a.id, k))) add(PAPA, { key: clipKey(a.id, k), animal: a.id });
    add(ROBOT, { text, animal: a.id });
  }));
  keys.filter(isEcoKey).forEach((k) => {
    const [, slot, animal] = k.split(":");
    if (byId[animal]) add(kidEmoji(slot), { key: k, animal }); // skip swapped-out animals
  });
  return pool;
}

async function startWho() {
  const pool = await voicePool();
  const people = Object.keys(pool).filter((w) => w !== ROBOT);
  if (!people.length) {
    // Nobody has recorded yet, so there's no one to guess.
    const b = $("btn-eco-who");
    b.classList.remove("wiggle"); void b.offsetWidth; b.classList.add("wiggle");
    speaker.sayAll([["general", "whoEmpty", GENERAL.lines.whoEmpty]]);
    return;
  }
  eco = { mode: "who", pool, right: 0, current: null };
  $("eco-menu").classList.add("hidden");
  $("eco-who").classList.remove("hidden");
  logEvent("who_start", "");
  saveProgress();
  const game = eco;
  const first = firstHelp("who");
  if (first) await first;
  if (!ecoGone(game)) whoAsk(true);
}

function renderWho() {
  $("eco-score").textContent = "⭐".repeat(eco.right) + "☆".repeat(WHO_ROUNDS - eco.right);
  const box = $("who-choices");
  box.innerHTML = "";
  Object.keys(eco.pool).forEach((who) => {
    const b = el("button", "who-btn");
    setFace(b, who);
    b.setAttribute("aria-label", who === PAPA ? "papá" : who);
    b.onclick = () => whoAnswer(who, b);
    box.append(b);
  });
}

async function whoAsk(first) {
  const game = eco;
  const people = Object.keys(eco.pool);
  const who = people[Math.floor(Math.random() * people.length)];
  const clipsFor = eco.pool[who];
  eco.current = { who, item: clipsFor[Math.floor(Math.random() * clipsFor.length)] };
  renderWho();
  if (first) await speaker.sayAll([["general", "whoAsk", GENERAL.lines.whoAsk]]);
  if (!ecoGone(game)) whoPlay();
}

async function whoPlay() {
  if (!eco || !eco.current) return;
  const { item } = eco.current;
  speaker.stop();
  if (item.text) { await speaker.tts(item.text); return; }
  const blob = await clips.get(item.key);
  if (blob) await speaker.playBlob(blob);
}

async function whoAnswer(who, btn) {
  if (!eco || eco.mode !== "who" || !eco.current) return;
  const game = eco;
  if (who !== eco.current.who) {
    btn.classList.remove("wiggle"); void btn.offsetWidth; btn.classList.add("wiggle");
    await speaker.sayAll([["general", "almost", GENERAL.lines.almost]]);
    if (!ecoGone(game)) whoPlay();
    return;
  }
  eco.right++;
  const animal = eco.current.item.animal;
  eco.current = null;
  burstAt($("who-choices"), ["✨", "💚", "⭐"]);
  if (navigator.vibrate) navigator.vibrate(30);
  renderWho();
  await speaker.sayAll([["general", "great", GENERAL.lines.great]]);
  if (ecoGone(game)) return;
  if (eco.right < WHO_ROUNDS) { whoAsk(false); return; }

  const unlockedNew = addSticker(animal);
  logEvent("who_done", "");
  saveProgress();
  $("eco-again").classList.remove("hidden");
  const lines = [["general", "sticker", GENERAL.lines.sticker]];
  if (unlockedNew) lines.push(["general", "unlock", GENERAL.lines.unlock]);
  await speaker.sayAll(lines);
}

// ---------- Wiring ----------

$("btn-eco-easy").innerHTML = '<span class="mic">🎤</span>' + animalSvg("perro", false);
$("btn-eco-hard").innerHTML = '<span class="mic">🎤</span>' + animalSvg("perro", false) + '<span class="aa">Aa</span>';
$("btn-eco-who").innerHTML = `<span class="who-q">${papaSvg()}❓</span>`;

$("btn-eco-easy").onclick = () => startEco("easy");
$("btn-eco-hard").onclick = () => startEco("hard");
$("btn-eco-who").onclick = startWho;
$("btn-eco-mic").onclick = onEcoMic;
$("btn-eco-retry").onclick = () => { if (eco && eco.mode === "eco") ecoListen(true); };
$("btn-eco-next").onclick = ecoNext;
$("btn-who-replay").onclick = whoPlay;
$("btn-eco-again").onclick = showEcoMenu;
$("btn-eco-home").onclick = () => {
  if (eco && eco.rec) eco.rec.stop();
  eco = null;
  show("home");
};
