/* =========================================================
   GAME ENGINE: reads STORY (story.js) and shows it.
   ========================================================= */

// Shortcut for finding an element by its id
const $ = (id) => document.getElementById(id);

const TYPE_SPEED = 22; // milliseconds per letter (smaller = faster)
const SAVE_KEY = "tideCompass.save";
const ENDINGS_KEY = "tideCompass.endings";

// Everything that changes while you play
let state = { scene: START_SCENE, line: 0, flags: [], log: [] };
let typingTimer = null;
let isTyping = false;
let fullText = "";
let toastTimer = null;

/* ---------- Saving (works even if the browser blocks storage) ---------- */
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch (error) { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { /* the game still works without saving */ }
}
let savedGame = load(SAVE_KEY);
let foundEndings = load(ENDINGS_KEY) || [];

/* ---------- Animation helpers ---------- */
// Removes and re-adds a class so its animation plays again
function replay(element, name) {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

// Changes the background, with a fade only when the place is different
function setBackground(name) {
  const background = $("background");
  if (background.dataset.bg === name) return;
  background.dataset.bg = name;
  replay(background, "fade-in");
}

function dropConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ffd166", "#ef476f", "#72efdd", "#ffffff", "#4cc9f0"];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.setAttribute("aria-hidden", "true");
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * 1.2 + "s";
    piece.style.animationDuration = 2.5 + Math.random() * 2 + "s";
    piece.addEventListener("animationend", () => piece.remove());
    $("game").appendChild(piece);
  }
}

function clearConfetti() {
  document.querySelectorAll(".confetti").forEach((piece) => piece.remove());
}

/* ---------- Screens ---------- */
function showScreen(name) {
  $("title-screen").hidden = name !== "title";
  $("story-screen").hidden = name !== "story";
}

function goHome() {
  stopTyping();
  closePanel();
  setBackground("harbor");
  $("btn-continue").hidden = !(savedGame && STORY[savedGame.scene]);
  showScreen("title");
}

function newGame() {
  state = { scene: START_SCENE, line: 0, flags: [], log: [] };
  closePanel();
  showScreen("story");
  enterScene(START_SCENE);
}

function continueGame() {
  state = JSON.parse(JSON.stringify(savedGame)); // make a copy
  showScreen("story");
  showLine();
}

/* ---------- Story ---------- */
function enterScene(id) {
  state.scene = id;
  state.line = 0;
  const scene = STORY[id];
  if (scene.gain) addFlag(scene.gain);
  showLine();
}

function addFlag(flag) {
  if (state.flags.includes(flag)) return;
  state.flags.push(flag);
  showToast(FLAG_MESSAGES[flag]);
}

function showLine() {
  const scene = STORY[state.scene];
  const [who, words] = scene.lines[state.line];
  const person = CHARACTERS[who];

  setBackground(scene.bg);
  $("choices").innerHTML = "";
  $("speaker").textContent = person.name;
  $("speaker").hidden = person.name === "";
  $("speaker").style.background = person.color;
  showPortrait(who, person);
  if (!$("speaker").hidden) replay($("speaker"), "speaker-pop");

  // Shake the screen for big moments
  $("story-screen").classList.remove("shake");
  const stormStarts = scene.bg === "storm" && state.line === 0;
  if (stormStarts || /CRASH|GRRRMBLE/.test(words)) replay($("story-screen"), "shake");
  typeText(words);

  // Remember this line for the log (skip repeats after "Continue")
  const entry = (person.name ? person.name + ": " : "") + words;
  if (state.log[state.log.length - 1] !== entry) state.log.push(entry);

  savedGame = JSON.parse(JSON.stringify(state));
  store(SAVE_KEY, savedGame);
}

// Open-mouth pictures. Each one is see-through except for the mouth,
// and is the same size as the character's picture.
const MOUTH_IMAGES = {
  kai: "kai-mouth.png",
  pia: "pia-mouth.png",
  gus: "gus-mouth.png",
  vell: "vell-mouth.png"
};

function showPortrait(who, person) {
  const portrait = $("portrait");
  portrait.hidden = who === "narrator";
  if (portrait.hidden) { portrait.dataset.who = ""; return; }

  // Only replay the entrance animation when the speaker changes
  if (portrait.dataset.who === who) return;
  portrait.dataset.who = who;
  portrait.style.setProperty("--color", person.color);

  const art = $("portrait-art");
  art.innerHTML = "";
  if (person.image) {
    const img = document.createElement("img");
    img.src = person.image;
    img.alt = person.name;
    art.appendChild(img);
    if (MOUTH_IMAGES[who]) {
      const mouth = document.createElement("img");
      mouth.src = MOUTH_IMAGES[who];
      mouth.alt = "";
      mouth.className = "mouth";
      art.appendChild(mouth);
    }
  } else {
    // No picture: show a letter badge
    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = person.name.replace("Captain ", "").replace("Old ", "")[0];
    art.appendChild(badge);
  }
  portrait.classList.remove("enter");
  void portrait.offsetWidth; // tells the browser to restart the animation
  portrait.classList.add("enter");
}

/* ---------- Talking beeps (made by the browser, no audio files) ---------- */
// Each character has a voice pitch. Bigger number = higher voice.
const VOICE_PITCH = { narrator: 330, kai: 440, pia: 620, gus: 220, vell: 165 };
const BLIP_EVERY = 3; // one beep for every 3 letters
let audio = null;
let soundOn = true;

// Creates the browser's sound system the first time it is needed
function getAudio() {
  const AudioMaker = window.AudioContext || window.webkitAudioContext;
  if (!AudioMaker) return null;
  if (!audio) audio = new AudioMaker();
  if (audio.state === "suspended") audio.resume();
  return audio;
}

function playBlip(who) {
  if (!soundOn) return;
  if (!getAudio()) return;

  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.type = "square";
  // A tiny random change makes it sound less robotic
  tone.frequency.value = (VOICE_PITCH[who] || 330) * (0.96 + Math.random() * 0.08);
  volume.gain.setValueAtTime(who === "narrator" ? 0.05 : 0.1, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.06);
}

// Adds a button for turning the beeps on and off
function addSoundButton() {
  const button = makeButton("Beeps: On", () => {
    soundOn = !soundOn;
    button.textContent = soundOn ? "Beeps: On" : "Beeps: Off";
  });
  $("btn-log").before(button);
}

/* ---------- Background music ---------- */
// "The Gentle Hum", used with permission.
const music = new Audio("music.mp3");
music.loop = true;     // starts again when the song ends
music.volume = 0.8;    // 0 is silent, 1 is loudest (iPhones ignore this)
music.preload = "auto";
let musicOn = true;

function startMusic() {
  if (!musicOn || !music.paused) return;
  // If the browser blocks it, the next tap tries again
  music.play().catch(() => {});
}

function stopMusic() {
  music.pause();
}

// Music buttons on both the title screen and the story screen
function addMusicButtons() {
  const buttons = [];
  const toggle = () => {
    musicOn = !musicOn;
    buttons.forEach((button) => { button.textContent = musicOn ? "Music: On" : "Music: Off"; });
    if (musicOn) startMusic(); else stopMusic();
  };
  buttons.push(makeButton("Music: On", toggle), makeButton("Music: On", toggle));
  document.querySelector("#title-screen .menu").appendChild(buttons[0]);
  $("btn-log").before(buttons[1]);

  // Browsers only allow sound after the player taps or presses a key
  document.addEventListener("click", startMusic);
  document.addEventListener("keydown", startMusic);
  // Pause everything while the game is in the background
  let wasPlaying = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      wasPlaying = !music.paused;
      stopMusic();
      if (audio) audio.suspend();
    } else {
      if (audio) audio.resume();
      if (wasPlaying) startMusic();
    }
  });
}

/* ---------- Typewriter effect ---------- */
function typeText(words) {
  stopTyping();
  fullText = words;
  isTyping = true;
  $("text").textContent = "";
  $("reader").textContent = words; // screen readers get the whole line
  $("next-arrow").hidden = true;
  $("portrait-art").classList.add("talking");

  const who = STORY[state.scene].lines[state.line][0];
  let count = 0;
  typingTimer = setInterval(() => {
    count++;
    $("text").textContent = words.slice(0, count);
    if (count % BLIP_EVERY === 1 && /[a-z0-9]/i.test(words[count - 1])) playBlip(who);
    if (count >= words.length) finishTyping();
  }, TYPE_SPEED);
}

function stopTyping() {
  clearInterval(typingTimer);
  isTyping = false;
  $("portrait-art").classList.remove("talking");
}

function finishTyping() {
  stopTyping();
  $("text").textContent = fullText;
  const scene = STORY[state.scene];
  const isLastLine = state.line === scene.lines.length - 1;
  if (isLastLine && scene.choices) showChoices(scene.choices);
  else $("next-arrow").hidden = false;
}

// Runs when the player taps the dialogue box
function advance() {
  if (isTyping) { finishTyping(); return; }

  const scene = STORY[state.scene];
  if (state.line < scene.lines.length - 1) {
    state.line++;
    showLine();
  } else if (scene.ending) {
    showEnding(scene.ending);
  } else if (scene.check) {
    const { flag, yes, no } = scene.check;
    enterScene(state.flags.includes(flag) ? yes : no);
  } else if (scene.next) {
    enterScene(scene.next);
  }
  // If the scene has choices, we wait for a button press
}

function showChoices(choices) {
  const box = $("choices");
  box.innerHTML = "";
  choices
    .filter((choice) => !choice.needs || state.flags.includes(choice.needs))
    .forEach((choice, index) => {
      const button = makeButton(choice.text, () => {
        if (choice.set) addFlag(choice.set);
        state.log.push("➤ " + choice.text);
        enterScene(choice.next);
      });
      if (choice.needs) button.classList.add("special");
      button.style.animationDelay = index * 0.1 + "s";
      box.appendChild(button);
    });
}

/* ---------- Pop-up panel ---------- */
function makeButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function openPanel(title, paragraphs, buttons) {
  $("panel-title").textContent = title;
  $("panel-body").innerHTML = "";
  paragraphs.forEach((words) => {
    const p = document.createElement("p");
    p.textContent = words;
    $("panel-body").appendChild(p);
  });
  $("panel-buttons").innerHTML = "";
  buttons.forEach(([label, action]) => $("panel-buttons").appendChild(makeButton(label, action)));
  // "inert" stops clicks and keyboard focus from reaching the screens behind
  $("title-screen").inert = true;
  $("story-screen").inert = true;
  $("panel").hidden = false;
  $("panel-buttons").querySelector("button").focus();
}

function closePanel() {
  clearConfetti();
  $("panel").hidden = true;
  $("title-screen").inert = false;
  $("story-screen").inert = false;
}

function allEndings() {
  return Object.keys(STORY).filter((id) => STORY[id].ending);
}

function showEnding(ending) {
  if (!foundEndings.includes(state.scene)) {
    foundEndings.push(state.scene);
    store(ENDINGS_KEY, foundEndings);
  }
  // The story is over, so there is nothing to continue
  savedGame = null;
  store(SAVE_KEY, null);

  openPanel("Ending: " + ending.title,
    [ending.summary, `Endings found: ${foundEndings.length} of ${allEndings().length}`],
    [["Play Again", newGame], ["Main Menu", goHome]]);

  // Happy endings (the sunset ones) get confetti
  if (STORY[state.scene].bg === "sunset") dropConfetti();
}

function showGallery() {
  const list = allEndings().map((id) =>
    foundEndings.includes(id) ? "★ " + STORY[id].ending.title : "☆ ???");
  openPanel("Endings", list, [["Close", closePanel]]);
}

function showLog() {
  openPanel("Story Log", state.log, [["Close", closePanel]]);
  $("panel-body").scrollTop = $("panel-body").scrollHeight;
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- Button and keyboard controls ---------- */
$("btn-new").addEventListener("click", newGame);
$("btn-continue").addEventListener("click", continueGame);
$("btn-gallery").addEventListener("click", showGallery);
$("btn-home").addEventListener("click", goHome);
$("btn-log").addEventListener("click", showLog);
$("dialogue").addEventListener("click", advance);
$("dialogue").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (!event.repeat) advance();
  }
});

addSoundButton();
addMusicButtons();
goHome();
