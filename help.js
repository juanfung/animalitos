// Cómo jugar: a ❓ button on each game says how to play out loud while big
// pictures show the steps, so it works for a child who can't read yet.
// The first time a game opens, its help plays by itself, once.
// Tap anywhere to close it. The written version for parents is the Ayuda tab.
"use strict";

let help = null; // { done, token } while the help is on screen
let helpToken = 0;

// Which games a screen should explain right now.
function helpKeys(screenId) {
  if (screenId === "home") return ["home"];
  if (screenId === "round") return ["explore"];
  if (screenId === "memory") return ["memory"];
  if (screenId === "story") return ["story"];
  if (screenId === "riddle") return ["riddle"];
  if (screenId === "eco") {
    if (eco && eco.mode === "who") return ["who"];
    if (eco && eco.mode === "eco") return ["eco"];
    return ["eco", "who"]; // the menu holds both games
  }
  return [];
}

// Shows the pictures and says the lines. Resolves when the help closes.
function showHelp(keys) {
  closeHelp();
  const rows = $("help-rows");
  rows.innerHTML = "";
  let n = 0;
  keys.forEach((k) => {
    const row = el("div", "help-row");
    HELP_PICS[k].forEach((pic) => {
      const p = el("span", "help-pic");
      p.innerHTML = pic.replace("🧔", parentFace()); // pictures come from content.js
      p.style.animationDelay = n++ * 0.8 + "s"; // one picture at a time
      row.append(p);
    });
    rows.append(row);
  });
  $("help-words").textContent = keys.map((k) => HELP.lines[k]).join(" ");
  $("help").classList.remove("hidden");

  const token = ++helpToken;
  const closed = new Promise((resolve) => { help = { done: resolve, token }; });
  speaker.sayAll(keys.map((k) => [HELP.id, k, HELP.lines[k]])).then((finished) => {
    // Stay up a moment after the last word, unless it was closed already.
    if (finished) setTimeout(() => { if (help && help.token === token) closeHelp(); }, 1500);
  });
  return closed;
}

function closeHelp() {
  if (!help) return;
  const { done } = help;
  help = null;
  $("help").classList.add("hidden");
  speaker.stop();
  done();
}

// The first time a game opens, play its help once. Returns a promise, or
// null when this game's help has played before.
function firstHelp(key) {
  progress.helpSeen = progress.helpSeen || [];
  if (progress.helpSeen.includes(key)) return null;
  progress.helpSeen.push(key);
  saveProgress();
  return showHelp([key]);
}

// The ❓ button. After the help, pick the game up where it was.
async function onHelpButton(screenId) {
  if (screenId === "eco" && eco && eco.rec) return; // don't talk over a recording
  if (screenId === "story" && story && story.rec) return;
  await showHelp(helpKeys(screenId));
  if (screenId === "round" && round) runStep();
  if (screenId === "eco" && eco && eco.mode === "eco" && ecoAnimal()) ecoListen(true);
  if (screenId === "eco" && eco && eco.mode === "who" && eco.current) whoPlay();
  const gap = story && story.gaps[story.i];
  if (screenId === "story" && gap && !gap.pick) askGap();
  else if (screenId === "story" && gap && !gap.clip) setStoryButtons("say");
  if (screenId === "riddle" && riddle && riddle.phase !== "wait" && riddle.i < RIDDLES_PER_GAME) riddleReplay();
}

$("help").onclick = closeHelp;
$("btn-help-home").onclick = () => onHelpButton("home");
$("btn-help-round").onclick = () => onHelpButton("round");
$("btn-help-mem").onclick = () => onHelpButton("memory");
$("btn-help-eco").onclick = () => onHelpButton("eco");
$("btn-help-story").onclick = () => onHelpButton("story");
$("btn-help-riddle").onclick = () => onHelpButton("riddle");
