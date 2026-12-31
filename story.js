// Cuentos con huecos: a mad-libs game.
//
// 1. Fill the gaps: for each gap the app asks "¿Quién?", "¿Dónde?" or
//    "¿Qué comida?" and shows three pictures. A boy taps one, the mic turns
//    on by itself and he says it, then hears it back. 🔁 says it again,
//    ▶ moves on. If nobody spoke, the app asks again and 🎤 tries again;
//    ▶ skips (papá's recording of the word, or the phone, says it).
//    With turn avatars set in Ajustes, the turn passes after each gap.
// 2. Hear the story: papá's lines with the boys' voices in the gaps
//    (papá's recording of the word, or the phone's voice, for a skipped gap).
//    🔁 plays it again. Finishing a story earns a sticker.
//
// The boys' story clips live only in memory, so they're gone when the
// story is. The stories themselves are in content.js.
"use strict";

const STORY_PICKS = 3;
let story = null;
let storyPlays = 0; // bumps on every playback, so an old one stops

const isGap = (part) => !!STORY_GAPS[part];
const storyGone = (game) => story !== game;

// Pictures to choose from: { key, word, html, color }. key is the word's
// line in STORY_WORDS, so papá's recording of it plays if there is one.
function storyChoices(kind) {
  if (kind === "animal") {
    const open = shuffle(ANIMALS.filter((a) => isUnlocked(a.id)));
    const closed = shuffle(ANIMALS.filter((a) => !isUnlocked(a.id)));
    return [...open, ...closed].slice(0, STORY_PICKS)
      .map((a) => ({ key: a.id, word: a.name, html: animalSvg(a.id, false), color: a.color }));
  }
  return shuffle(STORY_GAPS[kind].pics).slice(0, STORY_PICKS)
    .map(([emoji, word, key]) => ({ key, word, html: emoji, color: "" }));
}

function pickHtml(pick) {
  const b = el("div", "story-pic");
  b.innerHTML = pick.html;
  if (pick.color) b.style.background = pick.color;
  return b;
}

// ---------- Menu ----------

function showStoryMenu() {
  story = null;
  storyPlays++;
  const menu = $("story-menu");
  menu.innerHTML = "";
  STORIES.forEach((s) => {
    const b = el("button", "level-btn");
    b.setAttribute("aria-label", s.name);
    b.append(el("span", "who-q", s.emoji));
    b.onclick = () => startStory(s);
    menu.append(b);
  });
  menu.classList.remove("hidden");
  $("story-fill").classList.add("hidden");
  $("story-play").classList.add("hidden");
  $("story-dots").innerHTML = "";
  renderTurnBadge("story-turn");
}

// ---------- Filling the gaps ----------

function startStory(s) {
  story = { s, gaps: s.parts.filter(isGap).map((kind) => ({ kind, pick: null, clip: null, kid: "" })), i: 0, rec: null, done: false };
  $("story-menu").classList.add("hidden");
  $("story-fill").classList.remove("hidden");
  logEvent("story_start", s.id);
  saveProgress();
  askGap();
}

function renderStoryDots() {
  const d = $("story-dots");
  d.innerHTML = "";
  story.gaps.forEach((_, i) => d.append(el("span", i < story.i ? "on" : "")));
}

function setStoryButtons(mode) {
  // mode: "choose" (pictures), "say" (mic + skip), "recording",
  // "after" (say it again + next), "wait"
  $("story-choices").classList.toggle("hidden", mode !== "choose");
  $("story-picked").classList.toggle("hidden", mode === "choose");
  $("btn-story-mic").classList.toggle("hidden", !["say", "recording", "after"].includes(mode));
  $("btn-story-mic").classList.toggle("recording", mode === "recording");
  $("btn-story-mic").classList.toggle("small", mode === "after");
  $("btn-story-mic").textContent = mode === "recording" ? "■" : mode === "after" ? "🔁" : "🎤";
  $("btn-story-skip").classList.toggle("hidden", mode !== "say" && mode !== "after");
}

function askGap() {
  const gap = story.gaps[story.i];
  gap.pick = null;
  gap.clip = null;
  renderStoryDots();
  renderTurnBadge("story-turn");
  $("story-q").textContent = STORY_GAPS[gap.kind].icon + "❓";
  const box = $("story-choices");
  box.innerHTML = "";
  storyChoices(gap.kind).forEach((pick) => {
    const b = el("button", "who-btn story-choice");
    b.setAttribute("aria-label", pick.word);
    b.append(pickHtml(pick));
    b.onclick = () => onStoryPick(pick);
    box.append(b);
  });
  setStoryButtons("choose");

  const ask = STORY_GAPS[gap.kind].ask;
  const lines = [];
  if (kidsOn() && story.i > 0) lines.push(["general", "turn", GENERAL.lines.turn]);
  lines.push(["general", ask, GENERAL.lines[ask]]);
  speaker.sayAll(lines);
}

async function onStoryPick(pick) {
  if (!story || story.rec) return;
  const game = story;
  story.gaps[story.i].pick = pick;
  const shown = $("story-picked");
  shown.innerHTML = "";
  shown.append(pickHtml(pick));
  setStoryButtons("wait");
  const ok = await speaker.sayAll([["general", "storySay", GENERAL.lines.storySay]]);
  if (!ok || storyGone(game)) return;
  onStoryMic(); // the mic turns on by itself
}

async function onStoryMic() {
  if (!story || !story.gaps[story.i] || !story.gaps[story.i].pick) return;
  if (story.rec) { story.rec.stop(); return; }
  const game = story;
  const gap = story.gaps[story.i];
  speaker.stop();
  const rec = await startClip(5000);
  if (storyGone(game)) { if (rec) rec.stop(); return; }
  if (!rec) { storyNext(); return; } // no microphone: the word is said for them
  story.rec = rec;
  setStoryButtons("recording");
  const { blob, heard } = await rec.done;
  if (storyGone(game)) return;
  story.rec = null;
  if (!heard) { // nobody spoke: ask again; 🎤 tries again, ▶ skips
    setStoryButtons("say");
    speaker.sayAll([["general", "noHear", GENERAL.lines.noHear]]);
    return;
  }
  gap.clip = blob;
  gap.kid = kidEmoji(kidSlot());
  setStoryButtons("wait");
  await speaker.playBlob(blob);
  if (storyGone(game)) return;
  burstAt($("story-picked"), ["🎤", "✨", "💚"]);
  setStoryButtons("after"); // 🔁 to say it again, ▶ to go on
}

function storyNext() {
  if (!story) return;
  if (kidsOn()) { progress.turn = 1 - progress.turn; saveProgress(); }
  story.i++;
  if (story.i < story.gaps.length) askGap();
  else playStory();
}

// ---------- Hearing the story ----------

async function playStory() {
  const game = story;
  const play = ++storyPlays;
  const still = () => !storyGone(game) && play === storyPlays;
  speaker.stop();
  $("story-fill").classList.add("hidden");
  $("story-play").classList.remove("hidden");
  $("story-dots").innerHTML = "";
  $("btn-story-replay").classList.add("hidden");
  $("btn-story-again").classList.add("hidden");

  // The pictures they picked, in order, and the whole story as words.
  const strip = $("story-strip");
  strip.innerHTML = "";
  game.gaps.forEach((g) => strip.append(pickHtml(g.pick)));
  let gi = 0;
  $("story-words").textContent = game.s.parts.map((p) => (isGap(p) ? game.gaps[gi++].pick.word : p)).join(" ");

  const talking = (emoji) => setFace($("story-who-talks"), emoji);
  talking(PAPA);
  if (!(await speaker.say("general", "storyListen", GENERAL.lines.storyListen)) || !still()) return;
  let n = 0;
  gi = 0;
  for (const part of game.s.parts) {
    if (!still()) return;
    if (isGap(part)) {
      const g = game.gaps[gi];
      const pic = strip.children[gi++];
      pic.classList.remove("pop"); void pic.offsetWidth; pic.classList.add("pop");
      talking(g.clip ? g.kid : PAPA);
      if (g.clip) await speaker.playBlob(g.clip);
      else if (!(await speaker.say(STORY_WORDS.id, g.pick.key, g.pick.word))) return;
    } else {
      talking(PAPA);
      n++;
      if (!(await speaker.say(game.s.id, "parte" + n, part))) return;
    }
  }
  if (!still()) return;
  talking("");
  $("btn-story-replay").classList.remove("hidden");
  $("btn-story-again").classList.remove("hidden");
  burstAt(strip, ["⭐", "✨", "📖"]);
  if (game.done) return; // a replay earns no new sticker
  game.done = true;
  const firstAnimal = game.gaps.find((g) => g.kind === "animal");
  const unlockedNew = addSticker(firstAnimal ? firstAnimal.pick.key : ANIMALS[0].id);
  logEvent("story_done", game.s.id);
  saveProgress();
  const lines = [["general", "sticker", GENERAL.lines.sticker]];
  if (unlockedNew) lines.push(["general", "unlock", GENERAL.lines.unlock]);
  await speaker.sayAll(lines);
}

// ---------- Wiring ----------

$("btn-story-mic").onclick = onStoryMic;
$("btn-story-skip").onclick = () => { if (story && !story.rec) storyNext(); };
$("btn-story-replay").onclick = () => { if (story) playStory(); };
$("btn-story-again").onclick = showStoryMenu;
$("btn-story-home").onclick = () => {
  if (story && story.rec) story.rec.stop();
  story = null;
  show("home");
};
