// Animalitos: a Spanish-practice prototype for two brothers.
// Plain JavaScript, no build step. Progress lives in localStorage,
// recordings in IndexedDB, both on this device only.
"use strict";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const byId = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));
const KID_AVATARS = ["", "👦", "👦🏻", "👦🏽", "🧒", "🧒🏻", "🧒🏽", "🦖", "🚀", "🦈", "⚽", "🐉", "🚒", "🌟", "🐙"];

// ---------- Saved state ----------

const memoryStore = {};
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch (e) {
    return memoryStore[key] ? { ...memoryStore[key] } : { ...fallback };
  }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { memoryStore[key] = value; }
}

let progress = loadJSON("progress", { stickers: {}, stars: [], log: [], turn: 0, seen: [] });
const firstRun = (() => { try { return localStorage.getItem("settings") === null; } catch (e) { return true; } })();
let settings = loadJSON("settings", { showWords: false, kids: ["", ""], names: ["", ""], voiceURI: "", rate: 0.9 });
const saveProgress = () => saveJSON("progress", progress);

// Animals papá swapped out (Dec 31): their stickers, stars and "seen" marks
// move to the new animal in the same place. Old recordings just go unused.
const SWAPPED = { rana: "murcielago", elefante: "serpiente" };
Object.entries(SWAPPED).forEach(([from, to]) => {
  if (progress.stickers[from]) {
    progress.stickers[to] = (progress.stickers[to] || 0) + progress.stickers[from];
    delete progress.stickers[from];
  }
  progress.stars.forEach((x) => { if (x.animal === from) x.animal = to; });
  progress.seen = progress.seen.map((id) => (id === from ? to : id));
});
saveProgress();
const saveSettings = () => saveJSON("settings", settings);

// The grown-up's face in Eco, Cuentos and the help: the drawn papá face or a plain emoji.
// A new phone starts with a plain face; a phone that already had the app keeps the drawing.
const PARENT_FACES = ["🧑", "🧑🏻", "🧑🏽", "🧔", "🧔🏻", "🧔🏽", "👨", "👨🏻", "👨🏽", "👩", "👩🏻", "👩🏽", "dibujo"];
if (!PARENT_FACES.includes(settings.parentFace)) {
  settings.parentFace = firstRun ? "🧑" : "dibujo";
  saveSettings();
}
const parentFace = () => (settings.parentFace === "dibujo" ? papaSvg() : `<span class="face-emoji">${settings.parentFace}</span>`);

const totalStickers = () => Object.values(progress.stickers).reduce((a, b) => a + b, 0);
const unlockedCount = () =>
  Math.min(ANIMALS.length, START_UNLOCKED + Math.floor(totalStickers() / STICKERS_PER_UNLOCK));
const isUnlocked = (id) => ANIMALS.findIndex((a) => a.id === id) < unlockedCount();
const kidsSet = () => !!(settings.kids[0] && settings.kids[1]);
// Who plays today, picked on the home screen: both kids taking turns, or one alone.
const soloKid = () => (kidsSet() && (settings.solo === "0" || settings.solo === "1") ? Number(settings.solo) : null);
const kidsOn = () => kidsSet() && soloKid() === null; // two kids taking turns

function logEvent(event, animal) {
  const kid = kidsSet() ? settings.names[progress.turn] || settings.kids[progress.turn] : "";
  progress.log.push({ t: new Date().toISOString(), event, animal: animal || "", kid });
  if (progress.log.length > 5000) progress.log.splice(0, progress.log.length - 5000);
}

// ---------- Recordings (IndexedDB) ----------

const clips = (() => {
  let dbp = null;
  const open = () => {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("no indexedDB"));
      const req = indexedDB.open("animalitos", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("clips");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  };
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction("clips", mode);
      const store = t.objectStore("clips");
      const req = fn(store);
      t.oncomplete = () => resolve(req && req.result);
      t.onerror = () => reject(t.error);
    });
  };
  let keyCache = null;
  return {
    get: (k) => tx("readonly", (s) => s.get(k)).catch(() => null),
    put: async (k, blob) => { await tx("readwrite", (s) => s.put(blob, k)); keyCache && keyCache.add(k); },
    del: async (k) => { await tx("readwrite", (s) => s.delete(k)); keyCache && keyCache.delete(k); },
    keys: async () => {
      if (!keyCache) {
        try { keyCache = new Set(await tx("readonly", (s) => s.getAllKeys())); }
        catch (e) { keyCache = new Set(); }
      }
      return keyCache;
    },
  };
})();

const clipKey = (groupId, lineKey) => `${groupId}:${lineKey}`;

// ---------- Speaking: your clip if recorded, else the phone's Spanish voice ----------

const speaker = (() => {
  let audio = null;
  let finish = null;
  let token = 0;

  function spanishVoices() {
    if (!("speechSynthesis" in window)) return [];
    return speechSynthesis.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang));
  }
  function pickVoice() {
    const vs = spanishVoices();
    if (settings.voiceURI) {
      const v = vs.find((x) => x.voiceURI === settings.voiceURI);
      if (v) return v;
    }
    for (const pref of ["es-US", "es-MX", "es-419", "es-GT", "es-ES"]) {
      const v = vs.find((x) => x.lang.replace("_", "-").toLowerCase() === pref.toLowerCase());
      if (v) return v;
    }
    return vs[0] || null;
  }

  function stop() {
    token++;
    if (audio) { audio.pause(); audio = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (finish) { const f = finish; finish = null; f(); }
  }

  function tts(text) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window)) return setTimeout(resolve, 600);
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : "es-US";
      u.rate = Number(settings.rate) || 0.9;
      let done = false;
      const end = () => { if (!done) { done = true; clearTimeout(guard); finish = null; resolve(); } };
      // Some Android voices never fire "end", so give up after a while.
      const guard = setTimeout(end, 2500 + text.length * 110);
      u.onend = end; u.onerror = end;
      finish = end;
      speechSynthesis.speak(u);
    });
  }

  function playBlob(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      audio = a;
      let done = false;
      const end = () => { if (!done) { done = true; URL.revokeObjectURL(url); finish = null; resolve(); } };
      a.onended = end; a.onerror = end;
      finish = () => { a.pause(); end(); };
      a.play().catch(end);
    });
  }

  // say(group, lineKey, text): one line. Resolves when it has finished.
  async function say(groupId, lineKey, text) {
    const my = token;
    const blob = await clips.get(clipKey(groupId, lineKey));
    if (my !== token) return false;
    if (blob) await playBlob(blob); else await tts(text);
    return my === token;
  }

  // sayAll([[group, key, text], ...]): stops early if something else starts.
  async function sayAll(list) {
    stop();
    const my = token;
    for (const [g, k, t] of list) {
      if (my !== token) return false;
      await say(g, k, t);
      if (my !== token) return false;
      await new Promise((r) => setTimeout(r, 250));
    }
    return my === token;
  }

  return { say, sayAll, stop, spanishVoices, pickVoice, playBlob, tts };
})();

if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => { if ($("parent").classList.contains("active")) fillVoiceList(); };
}

// ---------- Screens ----------

function show(id) {
  speaker.stop();
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  document.body.classList.toggle("show-words", !!settings.showWords);
  if (id === "home") renderWhoPlays();
  if (id === "animals") renderAnimals();
  if (id === "book") renderBook();
  if (id === "memory") { showMemoryLevels(); firstHelp("memory"); }
  if (id === "eco") { showEcoMenu(); firstHelp("eco"); }
  if (id === "story") { showStoryMenu(); firstHelp("story"); }
  if (id === "riddle") { showRiddleMenu(); firstHelp("riddle"); }
}

// Home screen: tap one face to play alone, or both faces to take turns.
function renderWhoPlays() {
  const box = $("who-plays");
  box.classList.toggle("hidden", !kidsSet());
  if (!kidsSet()) return;
  if (soloKid() !== null) progress.turn = soloKid();
  box.innerHTML = "";
  const pick = (solo) => { settings.solo = solo; saveSettings(); renderWhoPlays(); };
  [["0", settings.kids[0]], ["1", settings.kids[1]], ["", settings.kids[0] + settings.kids[1]]].forEach(([solo, face]) => {
    const b = el("button", "who-plays-btn", face);
    b.classList.toggle("on", (settings.solo || "") === solo);
    b.setAttribute("aria-label", solo === "" ? "Los dos" : settings.names[solo] || face);
    b.onclick = () => pick(solo);
    box.append(b);
  });
}

function renderUnlockProgress(container) {
  container.innerHTML = "";
  if (unlockedCount() >= ANIMALS.length) { container.textContent = "🏆"; return; }
  const have = totalStickers() % STICKERS_PER_UNLOCK;
  for (let i = 0; i < STICKERS_PER_UNLOCK; i++) container.append(el("span", "", i < have ? "⭐" : "☆"));
  container.append(el("span", "", "→ 🎁"));
}

function renderTurnBadge(badgeId = "turn-badge") {
  const b = $(badgeId);
  if (!kidsSet()) { b.classList.add("hidden"); return; }
  b.classList.remove("hidden");
  b.innerHTML = "";
  b.append(settings.kids[progress.turn]);
  const nm = settings.names[progress.turn];
  if (nm) b.append(el("span", "nm words-inline", nm));
}

function renderAnimals() {
  renderUnlockProgress($("unlock-progress"));
  renderTurnBadge();
  const grid = $("grid");
  grid.innerHTML = "";
  ANIMALS.forEach((a) => {
    const open = isUnlocked(a.id);
    const c = el("button", "card" + (open ? "" : " locked"), open ? "" : "🔒");
    if (open) c.innerHTML = animalSvg(a.id, false);
    c.style.background = a.color;
    c.setAttribute("aria-label", open ? a.name : "bloqueado");
    if (open) {
      const n = progress.stickers[a.id] || 0;
      if (n) c.append(el("span", "count", "⭐".repeat(Math.min(n, 3))));
      else if (!progress.seen.includes(a.id)) c.append(el("span", "new", "✨"));
      c.onclick = () => startRound(a);
    } else {
      c.onclick = () => { c.classList.remove("wiggle"); void c.offsetWidth; c.classList.add("wiggle"); };
    }
    grid.append(c);
  });
}

function renderBook() {
  $("book-total").textContent = `⭐ ${totalStickers()}`;
  const g = $("book-grid");
  g.innerHTML = "";
  ANIMALS.forEach((a) => {
    const n = progress.stickers[a.id] || 0;
    const open = isUnlocked(a.id);
    const s = el("div", "slot " + (n ? "got" : open ? "empty" : "locked"));
    s.innerHTML = animalSvg(a.id, false); // a dark shadow until they earn the sticker
    if (n) {
      s.style.background = a.color;
      if (n > 1) s.append(el("span", "n", "×" + n));
    }
    if (!open) s.append(el("span", "lock", "🔒"));
    const stars = progress.stars.filter((x) => x.animal === a.id).length;
    if (stars) s.append(el("span", "st", "🌟".repeat(Math.min(stars, 5))));
    if (n) s.onclick = () => speaker.sayAll([[a.id, "name", a.lines.name]]);
    g.append(s);
  });
}

// ---------- One round: meet, fact, find, sticker, mission ----------

const STEPS = ["meet", "fact", "ask", "sticker", "mission"];
let round = null;

function startRound(a) {
  if (!progress.seen.includes(a.id)) { progress.seen.push(a.id); saveProgress(); }
  round = { a, step: 0, unlockedNew: false, misses: 0 };
  show("round");
  const btn = $("animal");
  btn.innerHTML = animalSvg(a.id);
  btn.style.background = a.color;
  logEvent("round_start", a.id);
  saveProgress();
  const first = firstHelp("explore");
  if (first) first.then(() => { if (round) runStep(); });
  else runStep();
}

function setDots() {
  const d = $("steps");
  d.innerHTML = "";
  STEPS.forEach((_, i) => d.append(el("span", i <= round.step ? "on" : "")));
}

function anim(cls) {
  const b = $("animal");
  b.classList.remove("wiggle", "pop");
  void b.offsetWidth;
  if (cls) b.classList.add(cls);
}

function burst(emojis) {
  const box = $("burst");
  for (let i = 0; i < 14; i++) {
    const p = el("i", "", emojis[i % emojis.length]);
    const ang = (Math.PI * 2 * i) / 14;
    p.style.setProperty("--dx", Math.cos(ang) * 160 + "px");
    p.style.setProperty("--dy", Math.sin(ang) * 160 + "px");
    box.append(p);
    setTimeout(() => p.remove(), 1100);
  }
}

function nextVisible(on) { $("btn-next").classList.toggle("hidden", !on); }

function stepLines() {
  const { a, step, unlockedNew } = round;
  const L = a.lines, G = GENERAL.lines;
  switch (STEPS[step]) {
    case "meet": return [[a.id, "name", L.name], [a.id, "sound", L.sound]];
    case "fact": return [[a.id, "fact", L.fact]];
    case "ask": {
      const list = [];
      if (kidsOn()) list.push(["general", "turn", G.turn]);
      list.push([a.id, "ask", L.ask]);
      return list;
    }
    case "sticker": {
      const list = [["general", "sticker", G.sticker]];
      if (unlockedNew) list.push(["general", "unlock", G.unlock]);
      return list;
    }
    case "mission": return [["general", "missionIntro", G.missionIntro], [a.id, "mission", L.mission]];
  }
  return [];
}

async function runStep() {
  const { a } = round;
  const name = STEPS[round.step];
  setDots();
  nextVisible(false);
  const btn = $("animal");
  btn.classList.remove("ask", "sticker", "hint");
  $("step-icon").textContent = { meet: "", fact: "💡", ask: kidsSet() ? settings.kids[progress.turn] + " ❓" : "❓", sticker: "", mission: "🏃" }[name];
  const lines = stepLines();
  $("words").textContent = lines.map((l) => l[2]).join(" ");

  if (name === "meet") anim("pop");
  if (name === "ask") btn.classList.add("ask");
  if (name === "sticker") {
    btn.classList.add("sticker");
    anim("pop");
    burst(["⭐", "✨", "🌟"]);
    if (navigator.vibrate) navigator.vibrate(40);
  }
  const finished = await speaker.sayAll(lines);
  if (!finished || !round) return;
  if (name !== "ask") nextVisible(true);
}

// In the "find" step only a tap inside the part's hit zone counts.
// A miss says "¡Casi!"; after two misses the zone glows as a hint.
async function onAnimalTap(e) {
  if (!round) return;
  const name = STEPS[round.step];
  if (name === "ask" && !(e && e.target.closest && e.target.closest(".hit"))) {
    round.misses++;
    anim("wiggle");
    if (round.misses >= 2) $("animal").classList.add("hint");
    speaker.sayAll([["general", "almost", GENERAL.lines.almost]]);
    return;
  }
  if (name === "ask") {
    $("animal").classList.remove("ask", "hint");
    anim("wiggle");
    burst(["✨", "💚", "⭐"]);
    if (navigator.vibrate) navigator.vibrate(30);
    const ok = await speaker.sayAll([["general", "great", GENERAL.lines.great]]);
    if (ok && round) giveSticker();
  } else if (name === "meet") {
    anim("wiggle");
    speaker.sayAll([[round.a.id, "sound", round.a.lines.sound]]);
  } else {
    anim("wiggle");
  }
}

// Adds one sticker for an animal. Returns true if that opened a new animal.
function addSticker(id) {
  const before = unlockedCount();
  progress.stickers[id] = (progress.stickers[id] || 0) + 1;
  logEvent("sticker", id);
  saveProgress();
  return unlockedCount() > before;
}

function giveSticker() {
  round.unlockedNew = addSticker(round.a.id);
  round.step = STEPS.indexOf("sticker");
  runStep();
}

function onNext() {
  if (!round) return;
  const name = STEPS[round.step];
  if (name === "mission") {
    logEvent("round_done", round.a.id);
    if (kidsOn()) progress.turn = 1 - progress.turn;
    saveProgress();
    round = null;
    show("animals");
    return;
  }
  round.step++;
  runStep();
}

// ---------- Parent gate: press and hold the gear ----------

function holdToOpen(btn, ms, onOpen) {
  let start = 0, raf = 0;
  const ring = btn.querySelector(".gear-ring");
  const tick = () => {
    const p = Math.min(1, (performance.now() - start) / ms);
    ring.style.setProperty("--p", p * 100 + "%");
    if (p >= 1) { cancel(); onOpen(); return; }
    raf = requestAnimationFrame(tick);
  };
  const begin = (e) => { e.preventDefault(); start = performance.now(); raf = requestAnimationFrame(tick); };
  const cancel = () => { cancelAnimationFrame(raf); ring.style.setProperty("--p", "0%"); };
  btn.addEventListener("pointerdown", begin);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, cancel));
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}

// ---------- Parent: recording ----------

let recGroup = ANIMALS[0].id;
let recorder = null;

// Everything papá can record, in the sections Grabar shows.
const REC_SECTIONS = [
  ["Animales", ANIMALS],
  ["Juegos", [GENERAL, HELP, NUMBERS]],
  ["Cuentos", [...STORIES, STORY_WORDS]],
];
function groups() { return REC_SECTIONS.flatMap(([, list]) => list); }

async function renderRec() {
  const keys = await clips.keys();
  const total = groups().reduce((n, g) => n + Object.keys(g.lines).length, 0);
  const mine = groups().reduce((n, g) => n + Object.keys(g.lines).filter((k) => keys.has(clipKey(g.id, k))).length, 0);
  $("rec-count").textContent = `Grabadas: ${mine} de ${total}`;
  const ecoKeys = [...keys].filter(isEcoKey);
  $("eco-count").textContent = `Voces de los niños en Eco: ${ecoKeys.length}`;
  $("btn-del-eco").classList.toggle("hidden", !ecoKeys.length);
  $("btn-del-eco").onclick = async () => {
    if (!confirm("¿Borrar todas las grabaciones de los niños en Eco? Las tuyas se quedan.")) return;
    for (const k of ecoKeys) await clips.del(k);
    renderRec();
  };

  const chips = $("rec-chips");
  chips.innerHTML = "";
  REC_SECTIONS.forEach(([title, list]) => {
    chips.append(el("p", "chip-title", title));
    list.forEach((g) => {
      const c = el("button", "chip" + (g.id === recGroup ? " active" : ""), (g.emoji ? g.emoji + " " : "") + g.name);
      const n = Object.keys(g.lines).filter((k) => keys.has(clipKey(g.id, k))).length;
      const all = Object.keys(g.lines).length;
      c.append(el("span", "ok", n === all ? "✓" : `${n}/${all}`));
      c.onclick = () => { recGroup = g.id; renderRec(); };
      chips.append(c);
    });
  });

  const g = groups().find((x) => x.id === recGroup);
  const list = $("rec-list");
  list.innerHTML = "";
  Object.entries(g.lines).forEach(([k, text]) => {
    const key = clipKey(g.id, k);
    const has = keys.has(key);
    const item = el("div", "rec-item");
    item.append(el("div", "lbl", LINE_LABELS[k] || k.replace("parte", "Parte ")));
    item.append(el("div", "txt", text));
    if (k === "name" && g.variant) item.append(el("div", "tip", `Puedes agregar: “¡Un ${g.variant}!”`));
    const row = el("div", "row gap");
    const recBtn = el("button", "text-btn rec-btn", has ? "● Grabar otra vez" : "● Grabar");
    recBtn.onclick = () => toggleRecord(key, recBtn);
    const play = el("button", "text-btn", "▶ Escuchar");
    play.onclick = () => { speaker.stop(); speaker.say(g.id, k, text); };
    row.append(recBtn, play);
    if (has) {
      const del = el("button", "text-btn danger", "Borrar");
      del.onclick = async () => { await clips.del(key); renderRec(); };
      row.append(del);
    }
    row.append(el("span", "state" + (has ? " mine" : ""), has ? "Tu voz" : "Voz de la compu"));
    item.append(row);
    list.append(item);
  });
}

function pickMime() {
  if (!window.MediaRecorder) return "";
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) {
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

async function toggleRecord(key, btn) {
  if (recorder) {
    if (recorder.key === key) { recorder.mr.stop(); return; }
    recorder.mr.stop();
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    alert("Este navegador no puede grabar. Abre la app con https (o en localhost) en Chrome.");
    return;
  }
  speaker.stop();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    alert("No pude usar el micrófono. Revisa el permiso del micrófono para esta página.");
    return;
  }
  const mime = pickMime();
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const autoStop = setTimeout(() => mr.state === "recording" && mr.stop(), 20000);
  mr.onstop = async () => {
    clearTimeout(autoStop);
    stream.getTracks().forEach((t) => t.stop());
    recorder = null;
    if (chunks.length) {
      const blob = new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" });
      await clips.put(key, blob);
      await renderRec();
      speaker.playBlob(blob);
    } else {
      renderRec();
    }
  };
  recorder = { key, mr };
  mr.start();
  btn.textContent = "■ Parar";
  btn.classList.add("recording");
}

// ---------- Parent: backup and restore recordings ----------

const blobToB64 = (blob) => new Promise((res) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1]);
  r.readAsDataURL(blob);
});

function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = el("a");
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function exportClips() {
  const keys = [...(await clips.keys())];
  if (!keys.length) { alert("Todavía no hay grabaciones."); return; }
  const { kids, names, parentFace } = settings; // faces and names go along too
  const out = { app: "animalitos", version: 1, made: new Date().toISOString(), settings: { kids, names, parentFace }, clips: {} };
  for (const k of keys) {
    const b = await clips.get(k);
    if (b) out.clips[k] = { type: b.type, data: await blobToB64(b) };
  }
  download(`animalitos-grabaciones-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(out), "application/json");
}

async function importClips(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== "animalitos" || !data.clips) throw new Error("bad file");
    const valid = new Set(groups().flatMap((g) => Object.keys(g.lines).map((k) => clipKey(g.id, k))));
    let n = 0;
    for (const [k, v] of Object.entries(data.clips)) {
      if (!(valid.has(k) || isEcoKey(k)) || typeof v.data !== "string") continue;
      const bytes = Uint8Array.from(atob(v.data), (c) => c.charCodeAt(0));
      await clips.put(k, new Blob([bytes], { type: String(v.type || "audio/webm") }));
      n++;
    }
    const s = data.settings || {}; // copies made before 0.13 have no settings
    [0, 1].forEach((i) => {
      if (s.kids && KID_AVATARS.includes(s.kids[i])) settings.kids[i] = s.kids[i];
      if (s.names && typeof s.names[i] === "string") settings.names[i] = s.names[i].slice(0, 20);
    });
    if (PARENT_FACES.includes(s.parentFace)) settings.parentFace = s.parentFace;
    saveSettings(); renderSettings();
    alert(`Listo: ${n} grabaciones cargadas.`);
    renderRec();
  } catch (e) {
    alert("Ese archivo no es una copia de Animalitos.");
  }
}

// ---------- Parent: stars for off-screen missions ----------

function renderStars() {
  const list = $("star-list");
  list.innerHTML = "";
  ANIMALS.filter((a) => isUnlocked(a.id)).forEach((a) => {
    const row = el("div", "star-row");
    row.append(el("span", "em", a.emoji), el("span", "tx", a.lines.mission));
    const n = progress.stars.filter((x) => x.animal === a.id).length;
    row.append(el("span", "ct", n ? `🌟 ${n}` : ""));
    const b = el("button", "text-btn", "+ ⭐");
    b.onclick = () => {
      progress.stars.push({ t: new Date().toISOString(), animal: a.id });
      logEvent("star", a.id);
      saveProgress();
      renderStars();
    };
    row.append(b);
    list.append(row);
  });
  const last = progress.stars[progress.stars.length - 1];
  if (last) {
    const undo = el("button", "text-btn", "Deshacer la última estrella");
    undo.onclick = () => {
      progress.stars.pop();
      const i = progress.log.map((x) => x.event).lastIndexOf("star");
      if (i >= 0) progress.log.splice(i, 1);
      saveProgress(); renderStars();
    };
    list.append(el("p"), undo);
  }
}

// ---------- Parent: settings ----------

function fillVoiceList() {
  const sel = $("set-voice");
  const vs = speaker.spanishVoices();
  sel.innerHTML = "";
  if (!vs.length) { sel.append(new Option("(no encontré voces en español)", "")); return; }
  const chosen = speaker.pickVoice();
  vs.forEach((v) => sel.append(new Option(`${v.name} (${v.lang})`, v.voiceURI, false, chosen && v.voiceURI === chosen.voiceURI)));
}

function usageSummary() {
  // A finished game of any kind counts: round_done, memory_done, eco_done, ...
  const done = progress.log.filter((x) => x.event.endsWith("_done"));
  const days = (since) => new Set(done
    .filter((x) => new Date(x.t) >= since)
    .map((x) => new Date(x.t).toLocaleDateString())).size;
  const now = new Date();
  const d7 = new Date(now - 7 * 864e5), d14 = new Date(now - 14 * 864e5);
  return `Días con al menos un juego terminado: ${days(d7)} en los últimos 7 días, ${days(d14)} en 14. ` +
    `Juegos terminados: ${done.length}. Estrellas: ${progress.stars.length}.`;
}

function exportLog() {
  const rows = [["timestamp", "local_date", "event", "animal", "kid"]];
  progress.log.forEach((x) => rows.push([x.t, new Date(x.t).toLocaleDateString("en-CA"), x.event, x.animal, x.kid]));
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  download(`animalitos-registro-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv");
}

function renderSettings() {
  $("set-words").checked = !!settings.showWords;
  [0, 1].forEach((i) => {
    const s = $("set-kid" + i);
    s.innerHTML = "";
    KID_AVATARS.forEach((a) => s.append(new Option(a || "(ninguno)", a, false, settings.kids[i] === a)));
    $("set-name" + i).value = settings.names[i] || "";
  });
  const pf = $("set-parent");
  pf.innerHTML = "";
  PARENT_FACES.forEach((f) => pf.append(new Option(f === "dibujo" ? "dibujo con lentes" : f, f, false, settings.parentFace === f)));
  $("set-rate").value = settings.rate;
  fillVoiceList();
  $("usage-summary").textContent = usageSummary();
  $("btn-install").classList.toggle("hidden", !installPrompt);
}

function openParent() {
  show("parent");
  renderRec(); renderStars(); renderSettings();
}

// ---------- Install (PWA) ----------

let installPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; });

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  // When a new version takes over, reload once so the phone shows it.
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController) location.reload(); });
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// ---------- Wiring ----------

// A home tile says the game's name, then opens it.
let opening = false;
async function openGame(tile, screenId, lineKey) {
  if (opening) return;
  opening = true;
  tile.classList.remove("pop"); void tile.offsetWidth; tile.classList.add("pop");
  await speaker.sayAll([["general", lineKey, GENERAL.lines[lineKey]]]);
  opening = false;
  show(screenId);
}
$("tile-animals-pic").innerHTML = animalSvg("perro", false);
$("tile-animals").onclick = (e) => openGame(e.currentTarget, "animals", "tileAnimals");
$("tile-memory").onclick = (e) => openGame(e.currentTarget, "memory", "tileMemory");
$("tile-eco").onclick = (e) => openGame(e.currentTarget, "eco", "tileEco");
$("tile-story").onclick = (e) => openGame(e.currentTarget, "story", "tileStory");
$("tile-riddle").onclick = (e) => openGame(e.currentTarget, "riddle", "tileRiddle");

$("btn-book").onclick = () => show("book");
$("btn-book-home").onclick = () => show("home");
$("btn-animals-home").onclick = () => show("home");
$("btn-home").onclick = () => { round = null; show("animals"); };
$("btn-replay").onclick = () => { if (round) runStep(); };
$("btn-next").onclick = onNext;
$("animal").onclick = onAnimalTap;
holdToOpen($("btn-gear"), 2000, openParent);
$("btn-parent-close").onclick = () => { if (recorder) recorder.mr.stop(); show("home"); };

document.querySelectorAll(".tab").forEach((t) => t.onclick = () => {
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === t));
  document.querySelectorAll(".tab-body").forEach((b) => b.classList.toggle("active", b.id === "tab-" + t.dataset.tab));
  if (t.dataset.tab === "stars") renderStars();
  if (t.dataset.tab === "settings") renderSettings();
});

$("btn-export-clips").onclick = exportClips;
$("input-import-clips").onchange = (e) => { const f = e.target.files[0]; if (f) importClips(f); e.target.value = ""; };
$("set-words").onchange = (e) => { settings.showWords = e.target.checked; saveSettings(); };
[0, 1].forEach((i) => {
  $("set-kid" + i).onchange = (e) => { settings.kids[i] = e.target.value; saveSettings(); renderWhoPlays(); };
  $("set-name" + i).oninput = (e) => { settings.names[i] = e.target.value.trim(); saveSettings(); };
});
$("set-voice").onchange = (e) => { settings.voiceURI = e.target.value; saveSettings(); };
$("set-parent").onchange = (e) => { settings.parentFace = e.target.value; saveSettings(); $("btn-eco-who").innerHTML = `<span class="who-q">${parentFace()}❓</span>`; };
$("set-rate").oninput = (e) => { settings.rate = Number(e.target.value); saveSettings(); };
$("btn-test-voice").onclick = () => { speaker.stop(); speaker.sayAll([["test", "x", "¡Hola! Es un perro. El perro hace guau, guau."]]); };
$("btn-export-log").onclick = exportLog;
$("btn-install").onclick = async () => { if (installPrompt) { installPrompt.prompt(); installPrompt = null; renderSettings(); } };
$("btn-reset").onclick = () => {
  if (!confirm("¿Borrar todas las estampas, estrellas y el registro? Las grabaciones se quedan.")) return;
  progress = { stickers: {}, stars: [], log: [], turn: 0, seen: [] };
  saveProgress();
  renderSettings(); renderStars();
};

show("home");
