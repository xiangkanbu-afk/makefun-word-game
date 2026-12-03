// Chainspell — word-chain casting game. Pure DOM, no libraries, no network.
import { WORDS } from './words.js';

const $ = (id) => document.getElementById(id);
const screens = { title: $('screen-title'), play: $('screen-play'), end: $('screen-end') };
const input = $('wordinput');

const SEED_WORDS = ['magic', 'spell', 'chain', 'quest', 'rune', 'magic'];
function seedWord(seed) { return SEED_WORDS[Math.abs(seed || 1) % SEED_WORDS.length] === 'magic' ? 'magic' : SEED_WORDS[Math.abs(seed || 1) % SEED_WORDS.length]; }

export function scoreWord(w) {
  let s = w.length * 10;
  for (const ch of w) {
    if ('jqxz'.includes(ch)) s += 15;
    else if ('kv'.includes(ch)) s += 5;
  }
  return s;
}
export function timeLimitFor(chain) { return Math.max(8, 20 - Math.floor(chain / 10)); }

let state = null;
let timerId = null;

function freshState(startWord) {
  return {
    screen: 'play',
    current: startWord,
    history: [startWord],
    used: new Set([startWord]),
    score: 0, chain: 0, mistakes: 0, sparks: 0,
    bestWord: '', bestScore: 0,
    timeLeft: 20, limit: 20,
    feedback: '', good: false,
  };
}

function show(name) {
  for (const k of Object.keys(screens)) screens[k].classList.toggle('hidden', k !== name);
  state && (state.screen = name);
}

function render() {
  if (!state) return;
  $('hud-score').textContent = String(state.score);
  $('hud-chain').textContent = String(state.chain);
  $('hud-mistakes').textContent = state.mistakes + ' / 3';
  $('hud-sparks').textContent = '✦'.repeat(state.sparks) + (state.sparks ? '' : '0');
  $('hud-time').textContent = Math.ceil(state.timeLeft) + 's';
  $('timerbar').style.width = Math.max(0, (state.timeLeft / state.limit) * 100) + '%';
  $('timerbar').style.background = state.timeLeft / state.limit < 0.3 ? '#e74c3c' : '#57d977';
  $('currentword').textContent = state.current.toUpperCase();
  $('needletter').textContent = 'Your word must start with ' + state.current.slice(-1).toUpperCase();
  $('chainlist').innerHTML = '';
  for (const w of state.history) {
    const chip = document.createElement('span');
    chip.className = 'chip' + (w[0] === w[w.length - 1] ? ' loop' : '');
    chip.textContent = w;
    $('chainlist').appendChild(chip);
  }
  const fb = $('feedback');
  fb.textContent = state.feedback;
  fb.className = state.good ? 'good' : '';
  fb.id = 'feedback';
}

function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    if (!state || state.screen !== 'play') return;
    state.timeLeft -= 0.1;
    if (state.timeLeft <= 0) { state.timeLeft = 0; render(); registerMistake('⏰ Time up! That counts as a mistake.'); return; }
    render();
  }, 100);
}

function registerMistake(msg) {
  if (state.sparks > 0) {
    state.sparks -= 1;
    state.feedback = msg + ' ✦ A Spark saved you — no mistake counted!';
    state.good = true;
  } else {
    state.mistakes += 1;
    state.feedback = msg + ' Mistake ' + state.mistakes + ' of 3.';
    state.good = false;
  }
  state.limit = timeLimitFor(state.chain);
  state.timeLeft = state.limit;
  render();
  if (state.mistakes >= 3) endGame();
}

function submit(raw) {
  const w = (raw || '').trim().toLowerCase();
  if (!w) return;
  input.value = '';
  const need = state.current.slice(-1);
  if (w[0] !== need) return registerMistake('✗ "' + w + '" must start with "' + need.toUpperCase() + '".');
  if (!WORDS.has(w)) return registerMistake('✗ "' + w + '" is not in the dictionary.');
  if (state.used.has(w)) return registerMistake('✗ "' + w + '" was already used in this game.');
  // success
  const pts = scoreWord(w);
  state.score += pts;
  state.chain += 1;
  state.used.add(w);
  state.history.push(w);
  state.current = w;
  if (pts > state.bestScore) { state.bestScore = pts; state.bestWord = w + ' (' + pts + ')'; }
  let msg = '✓ +' + pts + ' points for "' + w + '"!';
  if (w[0] === w[w.length - 1]) {
    if (state.sparks < 2) { state.sparks += 1; msg += ' ✦ Loop word! You earned a Spark!'; }
    else msg += ' Loop word! (Sparks already full)';
  }
  if (state.chain === 5 || state.chain === 10 || state.chain === 15) msg += ' ★ Milestone: ' + state.chain + ' chain!';
  state.feedback = msg; state.good = true;
  state.limit = timeLimitFor(state.chain);
  state.timeLeft = state.limit;
  render();
}

function endGame() {
  stopTimer();
  $('end-score').textContent = String(state.score);
  $('end-chain').textContent = String(state.chain);
  $('end-words').textContent = String(state.history.length);
  $('end-best').textContent = state.bestWord || '—';
  show('end');
}

function startGame(startWord) {
  state = freshState(startWord || 'magic');
  show('play');
  render();
  startTimer();
  input.focus();
}

// ---- deterministic screenshot scenes ----
function stageShot(name, seed) {
  stopTimer();
  if (name === 'play') {
    state = freshState('magic');
    for (const w of ['crystal', 'lantern', 'noon']) {
      const pts = scoreWord(w);
      state.score += pts; state.chain += 1; state.used.add(w); state.history.push(w); state.current = w;
      if (pts > state.bestScore) { state.bestScore = pts; state.bestWord = w + ' (' + pts + ')'; }
    }
    // noon is a loop word (n...n), so it earned the Spark shown in the HUD.
    state.sparks = 1;
    state.feedback = '✓ +40 points for "noon"! ✦ Loop word! You earned a Spark! Next word starts with N.';
    state.good = true;
    state.limit = 20; state.timeLeft = 12; // about 60% of the bar
    show('play'); render();
    input.value = 'ne';
  } else if (name === 'end') {
    state = freshState('magic');
    for (const w of ['crystal', 'lantern', 'noon', 'nectar', 'river', 'rainbow', 'wizard', 'dragon']) {
      const pts = scoreWord(w);
      state.score += pts; state.chain += 1; state.used.add(w); state.history.push(w); state.current = w;
      if (pts > state.bestScore) { state.bestScore = pts; state.bestWord = w + ' (' + pts + ')'; }
    }
    state.mistakes = 3;
    endGame();
  } else {
    state = freshState('magic');
    show('title');
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}

// ---- wiring ----
$('startbtn').addEventListener('click', () => startGame(seedWord(1)));
$('againbtn').addEventListener('click', () => startGame('magic'));
$('castbtn').addEventListener('click', () => { if (state && state.screen === 'play') submit(input.value); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(input.value); });
document.addEventListener('keydown', (e) => {
  if (!state || state.screen === 'title') { if (e.key === 'Enter') startGame('magic'); return; }
  if (state && state.screen === 'end' && (e.key === 'Enter' || e.key.toLowerCase() === 'r')) startGame('magic');
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
if (shot) stageShot(shot, seed);
else { state = freshState(seedWord(seed)); show('title'); }
