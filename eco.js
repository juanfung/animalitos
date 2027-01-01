// Eco: the boys hear papá's line, say it back, and hear themselves right away.
// The mic turns on by itself after papá and stops when they stop talking.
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

const kidSlot = () => (kidsSet() ? String(progress.turn) : "x");
const ecoKey = (slot, animalId, line) => `eco:${slot}:${animalId}:${line}`;
const isEcoKey = (k) => /^eco:[01x]:[a-z]+:(name|sound)$/.test(k);
const kidEmoji = (slot) => (slot === "x" ? "🧒" : settings.kids[slot] || "🧒");

// ---------- Recording a short clip ----------

// Watches the mic level. Calls onQuiet about a second after the child stops
// talking, or after 5 seconds if nobody talks at all. Returns
// { heard, close }, where heard() says whether anyone spoke.
// Phones without the Web Audio API just rely on the time limit.
function listenForQuiet(stream, onQuiet) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return { heard: () => true, close: () => {} };
  const ctx = new Ctx();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const data = new Float32Array(analyser.fftSize);
  const start = Date.now();
  let spoke = false, lastLoud = 0;
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(data);
    const rms = Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length);
    const now = Date.now();
    if (rms > 0.02) { spoke = true; lastLoud = now; }
    if ((spoke && now - lastLoud > 1000) || (!spoke && now - start > 5000)) onQuiet();
  }, 100);
  return { heard: () => spoke, close: () => { clearInterval(timer); ctx.close(); } };
}

// Starts the microphone. Returns { stop, done } where done resolves to
// { blob, heard }: the recording (or null), and whether anyone spoke.
// It stops by itself when they go quiet, or after maxMs.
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
  const stop = () => mr.state === "recording" && mr.stop();
  const level = listenForQuiet(stream, stop);
  let tapped = false; // a child who taps ■ said something, even if softly
  const done = new Promise((resolve) => {
    mr.onstop = () => {
      clearTimeout(timer);
      level.close();
      stream.getTracks().forEach((t) => t.stop());
      const blob = chunks.length ? new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" }) : null;
      resolve({ blob, heard: (level.heard() || tapped) && !!blob && blob.size >= 1000 });
    };
  });
  const timer = setTimeout(stop, maxMs);
  mr.start();
  return { stop: () => { tapped = true; stop(); }, done };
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
  $("eco-animal").classList.toggle("tap-me", mode === "after"); // tap it to hear both voices
}

// Shows who is talking: the grown-up's face (Ajustes), or an emoji for anyone else.
function setFace(elm, who) {
  if (who === PAPA) elm.innerHTML = parentFace();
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
  eco.clip = null;
  $("eco-score").textContent = "⭐".repeat(eco.i) + "☆".repeat(eco.animals.length - eco.i);
  $("eco-words").textContent = a.lines[line];
  renderTurnBadge("eco-turn");
  setEcoButtons("wait");

  const lines = [];
  if (!again && eco.i === 0) lines.push(["general", "ecoIntro", GENERAL.lines.ecoIntro]);
  else if (!again && kidsOn()) lines.push(["general", "turn", GENERAL.lines.turn]);
  showSpeaker(PAPA);
  const ok = await speaker.sayAll([...lines, [a.id, line, a.lines[line]], ["general", "ecoYou", GENERAL.lines.ecoYou]]);
  showSpeaker("");
  if (!ok || ecoGone(game)) return;
  onEcoMic(); // the mic turns on by itself
}

async function onEcoMic() {
  if (!eco || eco.mode !== "eco" || !ecoAnimal()) return;
  if (eco.rec) { eco.rec.stop(); return; }
  const game = eco;
  speaker.stop();
  const rec = await startClip(ECO_LEVELS[eco.level].maxMs);
  if (ecoGone(game)) { if (rec) rec.stop(); return; }
  if (!rec) {
    setEcoButtons("mic");
    alert("No pude usar el micrófono. Revisa el permiso del micrófono para esta página.");
    return;
  }
  eco.rec = rec;
  setEcoButtons("recording");
  showSpeaker(kidEmoji(kidSlot()));
  const { blob, heard } = await rec.done;
  if (ecoGone(game)) return;
  eco.rec = null;
  showSpeaker("");
  if (!heard) { // nobody spoke: ask again, and the 🎤 tries again
    setEcoButtons("mic");
    speaker.sayAll([["general", "noHear", GENERAL.lines.noHear]]);
    return;
  }
  const a = ecoAnimal();
  const line = ECO_LEVELS[eco.level].line;
  await clips.put(ecoKey(kidSlot(), a.id, line), blob);
  logEvent("eco_record", a.id);
  saveProgress();
  ecoPlayBack(blob);
}

// The echo: their own voice, right away.
async function ecoPlayBack(blob) {
  const game = eco;
  eco.clip = blob;
  setEcoButtons("wait");
  showSpeaker(kidEmoji(kidSlot()));
  await speaker.playBlob(blob);
  if (ecoGone(game)) return;
  showSpeaker("");
  burstAt($("eco-animal"), ["🎤", "✨", "💚"]);
  if (navigator.vibrate) navigator.vibrate(30);
  setEcoButtons("after");
}

// Tapping the animal after a recording: papá's line, then the child's, back to back.
async function ecoPlayBoth() {
  if (!eco || eco.mode !== "eco" || !eco.clip || eco.rec) return;
  const game = eco;
  const a = ecoAnimal();
  const line = ECO_LEVELS[eco.level].line;
  showSpeaker(PAPA);
  const ok = await speaker.sayAll([[a.id, line, a.lines[line]]]);
  if (!ok || ecoGone(game)) return;
  showSpeaker(kidEmoji(kidSlot()));
  await speaker.playBlob(game.clip);
  if (!ecoGone(game)) showSpeaker("");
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
$("btn-eco-who").innerHTML = `<span class="who-q">${parentFace()}❓</span>`;

$("btn-eco-easy").onclick = () => startEco("easy");
$("btn-eco-hard").onclick = () => startEco("hard");
$("btn-eco-who").onclick = startWho;
$("btn-eco-mic").onclick = onEcoMic;
$("eco-animal").onclick = ecoPlayBoth;
$("btn-eco-retry").onclick = () => { if (eco && eco.mode === "eco") ecoListen(true); };
$("btn-eco-next").onclick = ecoNext;
$("btn-who-replay").onclick = whoPlay;
$("btn-eco-again").onclick = showEcoMenu;
$("btn-eco-home").onclick = () => {
  if (eco && eco.rec) eco.rec.stop();
  eco = null;
  show("home");
};
