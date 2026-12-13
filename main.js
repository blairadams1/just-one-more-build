import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import characterGLB from './character/model.js';

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
{
// ================= helpers =================
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
function fmt(n) {
  if (n < 1000) return n < 10 ? (Math.floor(n * 10) / 10).toString() : Math.floor(n).toString();
  const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi']; let i = -1;
  while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0) + u[i];
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ================= words =================
const NOUNS = ['houseplants','ducks','sourdough starters','socks','regrets','naps','fonts','cats','spreadsheets','toasters','pigeons','vibes','grandmas','leftovers','parking spots','pickles','rocks','clouds','memecoins','executive orders','frogs','podcasts','tariffs','lasagnas','landlords','golf courses','unread emails','press briefings','ballrooms','raccoons','side projects','group chats'];
const WORDS = ['Duck','Sock','Nap','Toast','Pickle','Cloud','Goat','Vibe','Spoon','Frog','Regret','Crumb','Snack','Bean','Pigeon','Noodle','Agent','Covfefe','Tremendo','Prompt'];
const TEMPL = [
  n => `Uber for ${n}`, n => `Tinder, but for ${n}`, n => `LinkedIn for ${n}`, n => `Spotify for ${n}`, n => `Airbnb for ${n}`,
  (n, w) => `${w}ly`, (n, w) => `${w}GPT`, (n, w) => `${w}.io`, (n, w) => `${w}Hub`, (n, w) => `${w}ify`,
  n => `An AI that says you're right about ${n}`, n => `A memecoin for ${n}`, n => `A social network for ${n}`, n => `Duolingo, but for talking to ${n}`,
  (n, w, k) => `Yet another todo app (v${k})`, n => `${cap(n)} Simulator 2027`, n => `A cozy game about ${n}`, n => `Strava for ${n}`,
  n => `A Notion template for ${n}`, (n, w) => `${w} Tracker Pro Max`, n => `A dashboard that tracks your ${n}`, n => `Calm, but it posts about ${n} at 3 AM`,
  n => `An agent that negotiates with ${n}`, n => `A browser extension that hides ${n}`, n => `Tamagotchi, but it's ${n}`, n => `A tariff calculator for ${n}`, n => `Truth Social for ${n}`
];
const REVIEWS = [
  ['★★★★★', 'Proud of you, sweetie.', 'Mom'], ['★☆☆☆☆', 'Why does it need my location?', 'Mom'], ['★★☆☆☆', 'Crashed when I opened it. Also when I looked at it.', 'a user'],
  ['★★★★☆', 'This is just a calculator with a system prompt.', 'anonymous'], ['★★★★★', 'Changed my life. My laptop has not closed since.', 'a fellow vibe coder'], ['★★★☆☆', 'I could vibe code this in a weekend.', 'Hacker News'],
  ['★★★★★', 'Ten stars. Would install again. Did install again. Twice.', 'Mom, again'], ['★☆☆☆☆', 'Where is the dark mode.', 'everyone'], ['★★★★★', 'It does one thing and it does it wrong, beautifully.', 'a critic'],
  ['★★☆☆☆', 'My phone got warm and sad.', 'Aunt Linda'], ['★★★★☆', 'Is it agentic? Make it agentic.', 'a VC'], ['★★★★★', 'I am a bot. 5 stars.', 'definitely a person'], ['★★★★★', 'THE BEST APP. MAYBE EVER. MANY PEOPLE ARE SAYING IT.', 'an account that only types in capitals'], ['★☆☆☆☆', 'Your API key is in the page source. Thanks for the free tokens.', 'a stranger in Romania'], ['★★★★☆', 'Works great. The developer has not slept. You can tell.', 'his roommate'], ['★★★★★', 'Rebuilt it in Antigravity in eleven minutes. ChatGPT rewrote it. I open-sourced it. Five stars.', 'a guy with a podcast']
];
const SNIPS = ['while (awake) { ship(); }','if (tired) coffee++;','// TODO: sleep','const bedtime = undefined;','function touchGrass() {','  throw new Error("404 grass");','}','import { dopamine } from "shipping";','await claude("make it work. no mistakes.");','users.push("mom");','git commit -m "claude fixed it (again)"','npm install sleep --save-dev','// i did not write this. i did not read this.','return Math.random() > .5 ? feature : bug;','let friends = [];','for (;;) { justOneMore(); }','app.pivot("agentic");','claude --dangerously-skip-permissions','// You’re absolutely right! Fixed. (not fixed)','sanity -= 1;','setTimeout(sleep, Infinity);','if (users === 1) celebrate();','export default function Startup() {','  return <Unicorn valuation={0} />;','console.log("why");','try { rest(); } catch { code(); }','// note to self: eat','grass.touch(); // deprecated','const idea = brain.next();','if (idea) drop(everything);','tariff(bugs, 1.45); // bugs pay for it','const lid = "open"; // forever','ollama run whatever-is-free-today','// written by: claude, chatgpt, gemini, me (barely)'];
const CODECOL = ['#8be9fd','#ff79c6','#f1fa8c','#50fa7b','#ffb86c','#e6e6ff','#ff8fa3'];
const SLEEP_IDEAS = ['A dating app for houseplants','What if… Uber, but for naps?','A memecoin for my sleep debt','A todo app that judges you','A social network for pigeons','Wait. What if the bed was an app?','A game about not playing games','An AI that codes while you sleep','Truth Social, but for houseplants','An agent that dreams for me','LinkedIn for dreams','A sleep tracker that keeps you up','Rewrite everything with one prompt','A podcast where ChatGPT and Claude review my apps','A laptop lid that never closes. Oh wait','Tariffs on my own bad ideas'];
const NOTES = [['Claude Code','Waiting for your input. Allow this edit? (y/n)'],['App Store','1 new review on your app'],['Hacker News','Someone is wrong about your app'],['Mom','did u eat'],['Antigravity','An agent opened a browser and is clicking things. Approve?'],['Analytics','Users: 3 (+0)'],['Domain registrar','justonemore.app expires in 3 days'],['Claude Code','Approaching usage limit. Resets at 3 AM.'],['Ollama','Downloading a 70B model. 41 GB. Your SSD is crying.'],['Calendar','Reminder: you have 14 unfinished projects'],['Hugging Face','A new open model dropped. It beats everything. Again. Download?'],['Truth Social','A 3 AM post in all caps mentions apps. Not yours. Probably.'],['Agent 4','I have a question. Agents 5 through 12 also have questions.'],['ChatGPT','You have 14 unfinished chats named “quick question.”']];
const RANKS = [[0,'Hobbyist'],[3,'Prompt tinkerer'],[8,'Vibe coder'],[14,'Accept-all-edits enjoyer'],[22,'10x developer (0.1x human)'],[30,'LinkedIn thought leader'],[38,'Unicorn (unemployed)'],[45,'Post-human shipping entity']];
const THOUGHTS = {
  start: ["One prompt. Then bed.", "Claude says twenty minutes. ChatGPT says forty. I'll split the difference: tonight.", "I don't have a spec. I have concepts of a plan."],
  dop: ["I need to ship something. Anything. Ship the README.", "What if I type 'make it better' and press Enter?", "My hands are shaking. Must be the keyboard.", "Refresh analytics. People are saying it's the best refresh. I'm people."],
  sleep: ["Sleep is just compacting the conversation. I'll do it at ninety percent.", "My eyes are rate-limited.", "I'll sleep when my usage limit resets. It resets at three. I'll be up at three."],
  food: ["If I had a Diet Coke button, I'd never leave either.", "Claude, order me food. Claude? Why can't you order food?"],
  social: ["Claude said I'm absolutely right. That's my social for the week.", "Who needs friends when you have twelve agents running in parallel?"],
  grass: ["Grass is fake news. Invented by Big Outdoors.", "Antigravity, touch grass for me. You're the agentic one.", "The sun has an API, right? Can I vibe code a tan?"],
  gen: ["Just one more feature.", "I don't read the code. I read the vibes. The vibes say ship.", "Accept all edits. Accept all edits. What did I accept?", "What if we put a tariff on bugs? Make the bugs pay for it.", "Does Mom count as a daily active user?", "I'm not addicted. I just never close the lid. Lids are for quitters.", "Scope creep? No. It's a beautiful scope. Huge. Like a ballroom.", "This one is the one. Like the last twelve. Tremendous one."],
  late: ["I should make a game about this.", "I should make a game about someone who can't stop making games.", "…and have Claude build it while I sleep. I won't sleep. But it could.", "Wait. Am I the agent? Who's prompting who?", "If I ship enough apps, maybe one of them will be sleep."]
};

// ================= upgrades =================
const UPS = [
  {id:'kb',icon:'🎹',name:'Clicky keyboard',d:'You type “yes” louder now.',base:15,rep:1,click:1},
  {id:'drink',icon:'🥫',name:'Energy drink',d:'Tastes like a battery with a dream.',base:60,rep:1,lps:2},
  {id:'mon',icon:'🖥️',name:'Another monitor',d:'One per AI. They argue.',base:240,rep:1,lps:9},
  {id:'duck',icon:'🦆',name:'Rubber duck',d:'Judges your code. Silently.',base:700,mult:1.3},
  {id:'copilot',icon:'🤖',name:'Claude Max plan',d:'$200 a month of “You’re absolutely right!”',base:2000,rep:1,lps:45},
  {id:'rgb',icon:'🌈',name:'RGB everything',d:'Rainbow lights. +50% speed. Science.',base:7000,mult:1.5},
  {id:'standing',icon:'💻',name:'Lid never closes',d:'It showers with you now.',base:18000,mult:1.2},
  {id:'intern',icon:'👯',name:'Twelve agents',d:'They overrule each other. Like Congress.',base:26000,rep:1,lps:260},
  {id:'nightai',icon:'⚠️',name:'Skip all permissions',d:'Claude stops asking. Codes while you sleep.',base:70000,mult:1.5},
  {id:'pivot',icon:'📈',name:'Pivot to agentic',d:'Same app. New buzzword.',base:200000,mult:2,umult:2},
  {id:'chain',icon:'🪙',name:'Launch a memecoin',d:'Does nothing. Worked for a president.',base:450000,umult:3},
  {id:'gpu',icon:'🔥',name:'GPU closet',d:'Local models. The room is 41°C.',base:600000,rep:1,lps:2400},
  {id:'final',icon:'🚀',name:'The app that builds apps',d:'The last app you’ll ever need. Probably.',base:350000,fin:1}
];
const FINAL_AT = 45;
const owned = id => S.up[id] || 0;
const cost = u => u.rep ? Math.ceil(u.base * Math.pow(1.15, owned(u.id))) : u.base;
let shipCost = n => Math.round(10 * Math.pow(1.25, n) + 1.18 * Math.pow(n,2.7));

// ================= state =================
const SAVE = 'jom-save-1';
const fresh = (relapse = 0) => ({...newNight(),v:1,pending:[],pitch:0,pivots:0,budget:0,nextPitch:6,focusReady:0,loc:0,earned:0,progress:0,apps:0,users:0,dop:60,need:{sleep:75,food:70,social:65,grass:55},up:{},clicks:0,resisted:0,caved:0,refresh:0,quits:0,eaten:0,calls:0,pizza:0,clock:23*60+47,t:0,relapse,buffs:[],names:[],todo:0,sawDay:false,saved:Date.now(),ended:false,building:'',meta:[],rival:{apps:0,next:0,lead:0},seen:[],grassed:0,slept:0,jots:0});
let S = fresh();
let mode = 'intro'; // intro desk sleep grass finale end
let micro = false, lidShut = false, curStage = 0;
let nextEvent = 50, nextShiny = 40, momAt = 0, hungryAt = 0, grassMsgAt = 0, eatCd = 0, refreshCd = 0, thoughtAt = 0, lastShipToast = -99;

function rates() {
  let lps = 0, click = 1, mult = 1 + S.relapse, um = 1;
  for (const u of UPS) { const n = owned(u.id); if (!n) continue;
    if (u.lps) lps += u.lps * n; if (u.click) click += u.click * n; if (u.mult) mult *= u.mult; if (u.umult) um *= u.umult; }
  lps += Math.sqrt(S.users)*.58;
  mult *= (S.paid?2:1)*(balance()<0?.75:1)*(S.internHired?1.35:1);
  const f = dopFactor() * needFactor() * buff('m', 1);
  return {lps: lps * mult * f, click: (click + lps * 0.035) * mult * f * buff('c', 1), um, f};
}
function dopFactor() { const d = S.dop; return d >= 75 ? 1.5 : d >= 35 ? 1 : d >= 12 ? 0.75 : 0.45; }
function dopWord() { const d = S.dop; return d >= 75 ? 'Flow state ×1.5' : d >= 35 ? 'Normal' : d >= 12 ? 'Craving ×0.75' : 'Withdrawal ×0.45'; }
function needFactor() { const n = S.need; let f = 1;
  if (n.sleep < 15) f *= 0.7; if (n.food <= 0) f *= 0.5; if (n.grass <= 0) f *= 0.8; if (n.social <= 0) f *= 0.85; return f; }
function buff(k, d) { let v = d; for (const b of S.buffs) if (b[k] && b.until > S.t) v *= b[k]; return v; }
function addBuff(b) { S.buffs = S.buffs.filter(x => x.id !== b.id); b.until = S.t + b.dur; S.buffs.push(b); }
function rankOf(a) { let r = RANKS[0][1]; for (const [n, t] of RANKS) if (a >= n) r = t; return r; }
const stageOf = a => a >= 34 ? 3 : a >= 22 ? 2 : a >= 10 ? 1 : 0;
function genName() {
  const t = pick(TEMPL); if (TEMPL.indexOf(t) === 14) S.todo++;
  return t(pick(NOUNS), pick(WORDS), S.todo + 1);
}

// ================= audio =================
let AC = null, muted = false, narrOn = false;
function ac() { if (muted) return null; if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC; }
function tone(f, d = .1, type = 'sine', v = .05, when = 0, slide = 0) {
  const a = ac(); if (!a) return; const t = a.currentTime + when; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
let noiseBuf = null;
function sfxKey() { const a = ac(); if (!a) return;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * .05, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = rand(2500, 4200); g.gain.value = .22;
  s.connect(f).connect(g).connect(a.destination); s.start(); }
const sfxShip = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .06, i * .07));
const sfxDing = () => { tone(1320, .25, 'sine', .05); tone(1760, .3, 'sine', .04, .09); };
const sfxSad = () => [392, 330, 262].forEach((f, i) => tone(f, .25, 'triangle', .05, i * .12));
const sfxBuy = () => { tone(660, .08, 'square', .03); tone(990, .12, 'square', .03, .06); };
const sfxPop = () => tone(880, .12, 'sine', .05, 0, 1.6);

// ---------- narration (ElevenLabs voice files in vo/) ----------
const VO_KEYS = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'intro', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'end', 's1', 's2', 's3', 'gn', 'q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
const voCache = {}; let voNow = null;
function voGet(k) { if (!voCache[k]) { const a = new Audio(window.embeddedVoices?.[k] || 'vo/' + k + '.mp3'); a.preload = 'auto'; voCache[k] = a; } return voCache[k]; }
function voPreload() { try { VO_KEYS.forEach(voGet); } catch (e) {} }
function vo(k, onEnd) {
  let done = false; const fin = () => { if (done) return; done = true; onEnd && onEnd(); };
  if (muted) { setTimeout(fin, 2400); return; }
  if (thNow) { try { thNow.pause(); } catch (e) {} }
  try { if (voNow && voNow !== voGet(k)) voNow.pause(); const a = voGet(k); a.currentTime = 0; a.volume = 1; voNow = a;
    a.onended = fin; a.onerror = () => setTimeout(fin, 2400);
    const p = a.play(); if (p && p.catch) p.catch(() => setTimeout(fin, 2400)); } catch (e) { setTimeout(fin, 2400); }
}
// spoken thoughts: one clip per thought-bubble line (vo/t<N>.mp3)
const THINK_LINES = ["One prompt. Then bed.", "Claude says twenty minutes. ChatGPT says forty. I'll split the difference: tonight.", "I don't have a spec. I have concepts of a plan.", "I need to ship something. Anything. Ship the README.", "What if I type 'make it better' and press Enter?", "My hands are shaking. Must be the keyboard.", "Refresh analytics. People are saying it's the best refresh. I'm people.", "Sleep is just compacting the conversation. I'll do it at ninety percent.", "My eyes are rate-limited.", "I'll sleep when my usage limit resets. It resets at three. I'll be up at three.", "If I had a Diet Coke button, I'd never leave either.", "Claude, order me food. Claude? Why can't you order food?", "Claude said I'm absolutely right. That's my social for the week.", "Who needs friends when you have twelve agents running in parallel?", "Grass is fake news. Invented by Big Outdoors.", "Antigravity, touch grass for me. You're the agentic one.", "The sun has an API, right? Can I vibe code a tan?", "Just one more feature.", "I don't read the code. I read the vibes. The vibes say ship.", "Accept all edits. Accept all edits. What did I accept?", "What if we put a tariff on bugs? Make the bugs pay for it.", "Does Mom count as a daily active user?", "I'm not addicted. I just never close the lid. Lids are for quitters.", "Scope creep? No. It's a beautiful scope. Huge. Like a ballroom.", "This one is the one. Like the last twelve. Tremendous one.", "I should make a game about this.", "I should make a game about someone who can't stop making games.", "…and have Claude build it while I sleep. I won't sleep. But it could.", "Wait. Am I the agent? Who's prompting who?", "If I ship enough apps, maybe one of them will be sleep.", "Yes. Yes. Yes. Clack. Yes.", "I can hear the tokens now.", "More screens. More Claudes. Still totally in charge.", "The duck read the diff. The duck is judging.", "You're absolutely right! Thank you. I am. I'm right.", "I'm 50% faster. The lights said so.", "The lid stays open. In the shower. It has a ziplock now.", "Agent seven deleted agent four's branch. I'm calling it a reorg.", "It codes while I sleep. So now I'm awake, watching it code.", "Same app. Now it's an agent. The valuation is an agent too.", "Nothing happened. My coin's up four thousand percent. Who's buying?", "The closet hums. The power company called it critical infrastructure.", "Okay. That felt incredible. One more.", "Okay. Bed. Brain off. Brain? Off. Brain…", "Is this… what feeling okay is like?", "I'll just jot it down in CLAUDE.md. Jotting is basically sleeping.", "It's so… high resolution out here.", "Outside has no undo button. Who approved this?", "I'll touch it later. Grass is asynchronous.", "Did I just… vibe code in my sleep? Did it pass?", "A WEEKEND? A WEEKEND?!", "Breathe. They're a stranger. They're wrong.", "We're agentic now. We were always agentic.", "Something in my spine went “commit”.", "One more thing. Just one.", "I can stop whenever I want. I just don't want.", "Okay but THIS one is different."];
const THINK_IDX = new Map(THINK_LINES.map((t, i) => [t, i]));
let thNow = null;
window.addEventListener('directorOpen',()=>{thNow?.pause();voNow?.pause()});
let cutMute=false;
cutaways.on({muted:()=>muted,start:(id,m)=>{window.speechSynthesis?.cancel();thNow?.pause();voNow?.pause();if(m==='full'){cutMute=true;hideCap()}S.cuts=cutaways.seen;save()},end:()=>{cutMute=false;S.cuts=cutaways.seen;screenDirty=true;save()}});
function playLine(key) {if(director.active||window.cutaways?.active)return;
  if (muted) return;
  if (voNow && !voNow.paused && !voNow.ended) return; // never talk over narration or Mom
  try { if (thNow) thNow.pause(); const a = voGet(key); a.currentTime = 0; thNow = a; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function sayThought(t) { const i = THINK_IDX.get(t); if (i != null) playLine('t' + i); }

// ---------- trophies (kept across runs) ----------
const ACH = [
  ['ship1', 'Hello, World (and Mom)', 'Ship your first app.'], ['momonly', 'Mom Is Your Only User', 'Ship 3 apps with fewer than 8 users.'],
  ['mom3', 'Mom\'s Favorite', 'Call Mom 3 times.'], ['grass1', 'Touched Grass (Once)', 'Finish touching grass.'],
  ['sleep1', 'Actually Slept', 'Sleep a whole night without clicking an idea.'], ['quit1', 'It Was Worth a Try', 'Try to close the laptop.'],
  ['quit10', 'Closed the Laptop 10 Times', 'Ten attempts. It never works.'], ['aisleep', 'Dangerously Skipped Permissions', 'Ship an app while Dev is asleep.'],
  ['jot3', 'Just Jotting It Down', 'Get out of bed for an idea 3 times.'], ['micro', 'Vibe Coded Unconscious', 'Fall asleep on the keyboard.'],
  ['refresh25', 'Refresh Addict', 'Refresh analytics 25 times.'], ['eat10', 'Cereal Is a Personality', 'Eat 10 times.'],
  ['bottom', 'Rock Bottom', 'Let dopamine hit zero.'], ['rival', 'Biggest Lead in History', 'Overtake the developer across the street. Tremendous.'],
  ['curator', 'Museum Curator', 'Inspect 10 apps you never read the code for.'], ['space', 'Escape Velocity', 'Float your bedroom into space.'],
  ['finale', 'The App That Builds Apps', 'Reach the finale.'], ['relapse', 'You Said That Last Time', 'Relapse after the ending.'],
  ['endrest', 'Goodnight, Dev', 'Get the rested ending.'], ['endnever', 'Day 14', 'Get the ending where Dev never stops.'],
  ['endquit', 'The Eleventh Time', 'Get the ending after ten failed quits.']
];
const ACH_KEY = 'jom-ach-1';
let ACHS = new Set(); try { ACHS = new Set(JSON.parse(localStorage.getItem(ACH_KEY) || '[]')); } catch (e) {}
function unlock(id) {
  if (ACHS.has(id)) return; const a = ACH.find(x => x[0] === id); if (!a) return; ACHS.add(id);
  try { localStorage.setItem(ACH_KEY, JSON.stringify([...ACHS])); } catch (e) {}
  const el = toast(`<b>Trophy unlocked: ${esc(a[1])}</b><br>${esc(a[2])}`, {ms: 6000}); el.classList.add('trophy');
  [784, 988, 1175, 1568].forEach((f, i) => tone(f, .22, 'triangle', .05, i * .08)); buzz(40);
  const tb = document.getElementById('trophyBtn'); if (tb) tb.textContent = `Trophies ${ACHS.size}/${ACH.length}`;
}
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

// ---------- music: layered, generated live; grows with rank, muffles in withdrawal ----------
const MUS = {on: true, gain: null, filt: null, next: 0, step: 0, noise: null};
const SPB = 60 / 88 / 4;
const CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musStart() {
  const a = ac(); if (!a || MUS.gain) return;
  MUS.gain = a.createGain(); MUS.gain.gain.value = 0; MUS.filt = a.createBiquadFilter(); MUS.filt.type = 'lowpass'; MUS.filt.frequency.value = 9000;
  MUS.gain.connect(MUS.filt).connect(a.destination);
  MUS.noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = MUS.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  MUS.next = a.currentTime + .1; setInterval(musTick, 40);
}
function musLayer() { if (mode === 'finale') return 4; if (mode === 'end' || mode === 'intro') return 0; return curStage >= 3 ? 4 : curStage >= 2 ? 3 : curStage >= 1 ? 2 : S.apps >= 3 ? 1 : 0; }
function musTick() {
  const a = AC; if (!a || !MUS.gain || a.state !== 'running') return;
  const want = MUS.on && !muted && !cutMute ? (mode === 'end' ? .1 : .15) * (cutaways.active ? .3 : 1) : 0; MUS.gain.gain.setTargetAtTime(want, a.currentTime, .6);
  const cut = mode === 'desk' && S.dop < 25 ? 380 + S.dop * 36 : mode === 'end' ? 2200 : 11000; MUS.filt.frequency.setTargetAtTime(cut, a.currentTime, .35);
  if (MUS.next < a.currentTime - .1) MUS.next = a.currentTime + .05;
  while (MUS.next < a.currentTime + .25) { musStep(MUS.step, MUS.next); MUS.next += SPB; MUS.step = (MUS.step + 1) % 64; }
}
function mnote(f, t, dur, type, v, cut) {
  const a = AC, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.4, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  if (cut) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl).connect(g); } else o.connect(g);
  g.connect(MUS.gain); o.start(t); o.stop(t + dur + .05);
}
function mnoise(t, dur, freq, type, v) {
  const a = AC, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = MUS.noise; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(MUS.gain); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function mkick(t, v) { const a = AC, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .22); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(MUS.gain); o.start(t); o.stop(t + .32); }
function musStep(s, t) {
  const L = musLayer(), b = s % 16, ch = CHORDS[Math.floor(s / 16) % 4];
  if (b === 0) ch.forEach((m, i) => { mnote(mtof(m), t, SPB * 16.5, 'triangle', .022, 1600); mnote(mtof(m) * 1.004, t, SPB * 16.5, 'sine', .018); if (L >= 4) mnote(mtof(m + 12), t, SPB * 16, 'sawtooth', .01, 2600); });
  if (L >= 1) { if ([0, 6, 8, 14].includes(b)) mnote(mtof(ch[0] - 24), t, SPB * 3, 'triangle', .09, 700); if (b % 4 === 2) mnoise(t, .05, 7000, 'highpass', .035); }
  if (L >= 2) { if (b === 0 || b === 8 || (L >= 3 && b === 10)) mkick(t, .2); if (b === 4 || b === 12) mnoise(t, .14, 1800, 'bandpass', .09); }
  if (L >= 3) { mnote(mtof(ch[s % 4] + 12), t, SPB * 1.6, 'triangle', .022, 3200); if (b % 2) mnoise(t, .03, 9000, 'highpass', .015); }
  if (L >= 4 && [0, 3, 6, 10, 12].includes(b)) { const mel = [ch[3] + 12, ch[2] + 12, ch[1] + 24, ch[3] + 12, ch[0] + 24][[0, 3, 6, 10, 12].indexOf(b)]; mnote(mtof(mel), t, SPB * 3, 'square', .02, 2400); }
}
// heartbeat during withdrawal
let hbAt = 0;
function heartbeat() { const a = ac(); if (!a) return; [0, .16].forEach((d, i) => { const t = a.currentTime + d, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(i ? 50 : 58, t); o.frequency.exponentialRampToValueAtTime(30, t + .14); g.gain.setValueAtTime(i ? .22 : .3, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .2); }); }
function showCap(t) { const c = $('cap'); c.textContent = t; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
function hideCap() { $('cap').classList.remove('on'); }

// ================= three setup =================
const canvas = $('c');
// quality tier: phones and small or low-core machines get a lighter version of every effect
const HQ = !(matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4);
const renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, HQ ? 1.75 : 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .91;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 700);
RectAreaLightUniformsLib.init();
// soft studio reflections on metal, glass and glossy plastic
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
// multisampled targets keep edges smooth through post-processing
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, {samples: HQ ? 4 : 2, type: THREE.HalfFloatType}));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.21, 0.28, 1.15);
composer.addPass(bloom);
// grade: withdrawal greyscale (amt<0 oversaturates on a ship), chromatic fringe, film grain, vignette
const desat = new ShaderPass({uniforms: {tDiffuse: {value: null}, amt: {value: 0}, ca: {value: .00034}, time: {value: 0}, grain: {value: HQ ? .011 : .008}, vig: {value: .38}},
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float amt;uniform float ca;uniform float time;uniform float grain;uniform float vig;varying vec2 vUv;float hh(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=vUv-.5;float r=dot(d,d);vec2 o=d*ca*(1.+r*6.);vec4 c=texture2D(tDiffuse,vUv);c.r=texture2D(tDiffuse,vUv+o).r;c.b=texture2D(tDiffuse,vUv-o).b;float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=max(mix(c.rgb,vec3(l),amt),0.);c.rgb*=1.-vig*smoothstep(.12,.7,r*1.7);c.rgb+=(hh(vUv*vec2(1733.,977.)+fract(time))-.5)*grain*(.4+l);gl_FragColor=c;}'});
composer.addPass(desat);
composer.addPass(new OutputPass());
let desatV = 0;
let gtao = null;

const M = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: .85, metalness: 0, envMapIntensity: .4, ...o});
const GLOW = (c) => new THREE.MeshBasicMaterial({color: c});
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m;
}
const box = (w, h, d, mat, x, y, z, p, s) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p, s);
const rbox = (w, h, d, r, mat, x, y, z, p) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, p);
const cyl = (rt, rb, h, mat, x, y, z, p, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
// soft round sprite used for glows, dust and fireflies
function softDot() { return ctex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }); }
let DOT = null;
function glow(color, size, parent, x = 0, y = 0, z = 0, op = 1) { DOT = DOT || softDot(); const s = new THREE.Sprite(new THREE.SpriteMaterial({map: DOT, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false})); s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); return s; }
// procedural noise texture
function noiseTex(w, h, base, speck, n, rep) { const t = ctex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < .5 ? speck[0] : speck[1]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; }
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.c = c; t.userData.g = g; return t; }

// ---------- sky ----------
const skyG = new THREE.Group(); scene.add(skyG);
const skyU = {top: {value: new THREE.Color()}, bot: {value: new THREE.Color()}, space: {value: 0}};
const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top;uniform vec3 bot;uniform float space;varying vec3 vP;float hs(vec3 q){q=fract(q*.3183099+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}float ns(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1.,0.,0.)),f.x),mix(hs(i+vec3(0.,1.,0.)),hs(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hs(i+vec3(0.,0.,1.)),hs(i+vec3(1.,0.,1.)),f.x),mix(hs(i+vec3(0.,1.,1.)),hs(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}float fb(vec3 q){float v=0.;float a=.5;for(int i=0;i<5;i++){v+=a*ns(q);q*=2.03;a*=.5;}return v;}void main(){float h=clamp(vP.y*1.5+.3,0.,1.);vec3 c=mix(bot,top,h);c+=bot*.35*pow(1.-abs(vP.y),8.);if(space>.001){float n=fb(vP*2.6);float m=fb(vP*5.+n*2.);vec3 neb=mix(vec3(.32,.06,.5),vec3(.05,.4,.55),m)*pow(n,3.)*1.1;neb+=vec3(.9,.3,.5)*pow(max(m-.6,0.),2.)*1.4;c+=neb*space*clamp(vP.y*2.+.4,0.,1.);}gl_FragColor=vec4(c,1.);}'}));
sky.frustumCulled = false; sky.renderOrder = -1; skyG.add(sky);
const starGeo = new THREE.BufferGeometry(); { const p = [], sz = [], ph = [], pr = Math.min(devicePixelRatio, 2); for (let i = 0; i < (HQ ? 2600 : 1400); i++) { const v = new THREE.Vector3().randomDirection(); if (v.y < -0.15) v.y = -v.y; v.multiplyScalar(300); p.push(v.x, v.y, v.z); sz.push((Math.random() < .06 ? rand(3.5, 5.5) : rand(1.2, 2.6)) * pr); ph.push(Math.random()); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); starGeo.setAttribute('sz', new THREE.Float32BufferAttribute(sz, 1)); starGeo.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); }
const starMat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {time: {value: 0}, opacity: {value: 1}},
  vertexShader: 'attribute float sz;attribute float ph;uniform float time;varying float vA;void main(){vA=.55+.45*sin(time*(1.2+ph*2.)+ph*40.);gl_PointSize=sz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float opacity;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vec3(1.,.96,.9)*1.4,a*a*vA*opacity);}'});
skyG.add(new THREE.Points(starGeo, starMat));
const moon = mesh(new THREE.SphereGeometry(9, 32, 20), GLOW(0xfff3d6), 0, 0, 0, skyG, false);
const sun = mesh(new THREE.SphereGeometry(12, 32, 20), GLOW(0xffd27a), 0, 0, 0, skyG, false);
glow(0xbfd0ff, 70, moon, 0, 0, 0, .55); glow(0xffc070, 110, sun, 0, 0, 0, .7);
const SKY = [[0,'#050822','#16123f',0],[5,'#070a28','#1d1650',0],[6.5,'#3b3f91','#ff9a76',.45],[8,'#3f86e0','#bfe4ff',1],[17,'#3f86e0','#bfe4ff',1],[18.8,'#2c2a72','#ff7a6b',.4],[20.5,'#060924','#17123f',0],[24,'#050822','#16123f',0]].map(k => [k[0], new THREE.Color(k[1]), new THREE.Color(k[2]), k[3]]);
const SPACE_T = new THREE.Color('#010006'), SPACE_B = new THREE.Color('#0a0620');

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8090ff, 0x2a1a4a, .7); scene.add(hemi);
const dir = new THREE.DirectionalLight(0x9fb2ff, 0.9); dir.position.set(9, 14, 7); dir.castShadow = true;
dir.shadow.mapSize.set(HQ ? 2048 : 1024, HQ ? 2048 : 1024); dir.shadow.radius = 3; Object.assign(dir.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40}); dir.shadow.bias = -0.0008; scene.add(dir);
const screenLight = new THREE.PointLight(0x6ff3ff, 2.8, 7, 1.6); screenLight.position.set(-2.4, 1.6, -3.4); scene.add(screenLight);
const lampLight = new THREE.PointLight(0xffa860, 2.3, 8, 1.6); lampLight.position.set(-3.7, 1.9, -3.9); scene.add(lampLight);
const rgbLight = new THREE.PointLight(0xff5d73, 0, 6, 1.6); rgbLight.position.set(-2.4, 0.4, -4); scene.add(rgbLight);
// moonlight pouring through the window: the window frame throws its shadow across the floor
const moonSpot = new THREE.SpotLight(0xa9b9ff, 70, 32, 0.4, 0.55, 1.1); moonSpot.position.set(4.2, 6.4, -11); moonSpot.target.position.set(0.6, 0, -1.2);
moonSpot.castShadow = true; moonSpot.shadow.mapSize.set(HQ ? 1024 : 512, HQ ? 1024 : 512); moonSpot.shadow.bias = -0.0004; moonSpot.shadow.radius = 4; scene.add(moonSpot, moonSpot.target);

// ---------- world ----------
const world = new THREE.Group(); scene.add(world);
const outerG = new THREE.Group(); scene.add(outerG);
const groundMat = M(0x15122e, {roughness: 1});
const ground = mesh(new THREE.CircleGeometry(260, 48), groundMat, 0, -0.3, 0, outerG); ground.rotation.x = -Math.PI / 2;
// city
const winTex = ctex(64, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 14) { if (Math.random() < .45) { g.fillStyle = pick(['#ffd98a', '#9ff6ff', '#ffb0c0', '#fff']); g.fillRect(x, y, 7, 6); } } });
const cityMat = M(0x221d48, {emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.2, roughness: .9});
const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityMat, 150); outerG.add(city);
{ const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
  while (i < 150) { const a = rand(0, Math.PI * 2), r = rand(30, 140); const x = Math.cos(a) * r, z = Math.sin(a) * r; const h = rand(4, 8 + r * 0.1), w = rand(3, 7);
    q.setFromAxisAngle(V3(0, 1, 0), rand(0, 3)); m.compose(V3(x, h / 2 - 0.3, z), q, V3(w, h, rand(2.5, 6))); city.setMatrixAt(i++, m); } }
// island
const island = new THREE.Group(); world.add(island);
const islandTop = cyl(14, 14, 0.3, M(0x2a3a66, {roughness: 1}), 0, -0.36, 0, island, 48);
const rock = mesh(new THREE.ConeGeometry(14, 10, 9), M(0x2b2148, {flatShading: true, roughness: 1}), 0, -5.5, 0, island); rock.rotation.x = Math.PI;

// ---------- room ----------
const room = new THREE.Group(); world.add(room);
const floorTex = ctex(1024, 1024, (g, w, h) => { const rows = 8, rh = h / rows; for (let i = 0; i < rows; i++) { let x = -Math.random() * 300; while (x < w) { const len = rand(260, 520), base = pick(['#7d5039', '#6f4532', '#87583f', '#74493a', '#6a412f']); g.fillStyle = base; g.fillRect(x, i * rh, len, rh); for (let k = 0; k < 34; k++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '40,20,10' : '160,110,70'},${rand(.06, .16)})`; g.lineWidth = rand(.6, 2.2); g.beginPath(); const y = i * rh + rand(4, rh - 4); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + rand(-6, 6), x + len * .7, y + rand(-6, 6), x + len, y + rand(-3, 3)); g.stroke(); } if (Math.random() < .35) { g.fillStyle = 'rgba(40,20,10,.35)'; g.beginPath(); g.ellipse(x + rand(30, len - 30), i * rh + rand(20, rh - 20), rand(5, 10), rand(3, 5), 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(15,8,4,.55)'; g.fillRect(x, i * rh, 3, rh); x += len; } g.fillStyle = 'rgba(15,8,4,.6)'; g.fillRect(0, i * rh, w, 3); g.fillStyle = 'rgba(255,220,180,.06)'; g.fillRect(0, i * rh + 3, w, 4); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2, 2); floorTex.anisotropy = 8;
box(10, 0.2, 10, M(0xffffff, {map: floorTex, bumpMap: floorTex, bumpScale: 1.2, roughness: .55, envMapIntensity: .6}), 0, -0.1, 0, room);
const rugTex = ctex(512, 512, (g, w) => { const c = ['#ff5d73', '#ffc145', '#3a2f7a', '#ff5d73', '#2a2160']; for (let i = 0; i < 5; i++) { g.fillStyle = c[i]; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - i * 48, 0, 7); g.fill(); } for (let i = 0; i < 9000; i++) { const a = rand(0, 7), r = Math.sqrt(Math.random()) * w / 2; g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.08)'; g.fillRect(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 1.5, 1.5); } });
const rug = mesh(new THREE.CircleGeometry(2.1, 64), M(0xffffff, {map: rugTex, bumpMap: rugTex, bumpScale: 2, roughness: 1, envMapIntensity: .1}), 1.0, 0.012, 0.4, room); rug.rotation.x = -Math.PI / 2;
{ const fr = new THREE.Mesh(new THREE.TorusGeometry(2.1, .035, 6, 96), M(0x8a7a8e, {roughness: 1})); fr.rotation.x = -Math.PI / 2; fr.position.set(1.0, .02, .4); fr.receiveShadow = true; room.add(fr); }

// walls (fold away later)
const walls = new THREE.Group(); room.add(walls);
const wallMat = M(0x2f276b, {roughness: .95, map: noiseTex(512, 512, '#ffffff', ['#e4e0f2', '#f6f4ff'], 9000, [3, 2]), envMapIntensity: .2});
box(6, 4.5, 0.2, wallMat, -2, 2.25, -5, walls); box(2, 4.5, 0.2, wallMat, 4, 2.25, -5, walls);
box(2, 1.7, 0.2, wallMat, 2, 0.85, -5, walls); box(2, 1.2, 0.2, wallMat, 2, 3.9, -5, walls);
box(0.2, 4.5, 10.2, wallMat, -5.1, 2.25, 0, walls);
const trim = M(0xe8e2ff);
box(10, 0.14, 0.06, trim, 0, 0.07, -4.88, walls); box(0.06, 0.14, 10, trim, -4.98, 0.07, 0, walls);
// window
const frameM = M(0xc9c4e0, {roughness: .6});
box(2.1, 0.1, 0.16, frameM, 2, 1.7, -4.95, walls); box(2.1, 0.1, 0.16, frameM, 2, 3.3, -4.95, walls);
box(0.1, 1.7, 0.16, frameM, 1.0, 2.5, -4.95, walls); box(0.1, 1.7, 0.16, frameM, 3.0, 2.5, -4.95, walls);
box(0.06, 1.6, 0.1, frameM, 2, 2.5, -4.95, walls); box(2, 0.06, 0.1, frameM, 2, 2.5, -4.95, walls);
box(2.3, 0.08, 0.35, frameM, 2, 1.66, -4.8, walls);
{ const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshStandardMaterial({color: 0xbfd0ff, roughness: .05, metalness: .1, transparent: true, opacity: .06, envMapIntensity: .8, depthWrite: false})); gl.position.set(2, 2.5, -4.92); walls.add(gl); }
// poster
const posterTex = ctex(256, 352, (g, w, h) => { g.fillStyle = '#ff5d73'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1640'; g.font = '700 74px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('SHIP', w / 2, 120); g.fillText('IT', w / 2, 196); g.fillStyle = '#ffc145'; g.beginPath(); g.moveTo(w / 2 - 40, 300); g.lineTo(w / 2, 220); g.lineTo(w / 2 + 40, 300); g.fill(); g.fillStyle = '#fff'; g.font = '500 20px Inter, sans-serif'; g.fillText('sleep is a bug', w / 2, 334); });
const poster = mesh(new THREE.PlaneGeometry(1.3, 1.8), M(0xffffff, {map: posterTex}), -4.98, 2.6, -1.2, walls, false); poster.rotation.y = Math.PI / 2;
const poster2Tex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#1b1640'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6ff3ff'; g.lineWidth = 6; g.beginPath(); g.moveTo(20, 220); g.lineTo(90, 200); g.lineTo(150, 150); g.lineTo(236, 30); g.stroke(); g.fillStyle = '#fff'; g.font = '600 26px Fredoka, sans-serif'; g.fillText('GROWTH', 22, 48); g.font = '500 16px Inter, sans-serif'; g.fillStyle = '#b3acdc'; g.fillText('(hypothetical)', 24, 72); });
const poster2 = mesh(new THREE.PlaneGeometry(1.1, 1.1), M(0xffffff, {map: poster2Tex}), -4.98, 2.5, 1.4, walls, false); poster2.rotation.y = Math.PI / 2;
// sticky notes
['TODO: sleep', 'users?', 'make it AI', 'eat (food)', 'call mom'].forEach((t, i) => {
  const tx = ctex(96, 96, (g, w) => { g.fillStyle = ['#ffe97a', '#ff9fb0', '#9ff6c8', '#a8d8ff', '#ffc145'][i]; g.fillRect(0, 0, w, w); g.fillStyle = '#2a2160'; g.font = '600 15px Inter, sans-serif'; g.textAlign = 'center'; t.split(' ').forEach((s, j) => g.fillText(s, w / 2, 40 + j * 20)); });
  const n = mesh(new THREE.PlaneGeometry(0.32, 0.32), M(0xffffff, {map: tx}), 0.05 + (i % 3) * 0.34, 2.9 - Math.floor(i / 3) * 0.4, -4.89, walls, false); n.rotation.z = rand(-.15, .15);
});
// fairy lights
const fairy = [];
{ const n = 34; for (let i = 0; i < n; i++) { const t = i / (n - 1); let x, z, y;
    if (t < .55) { const u = t / .55; x = -4.9 + u * 9.8; z = -4.85; y = 4.25 - Math.sin(u * Math.PI * 3) ** 2 * 0.22; }
    else { const u = (t - .55) / .45; x = -4.95; z = -4.8 + u * 9.6; y = 4.25 - Math.sin(u * Math.PI * 2.5) ** 2 * 0.22; }
    const m = mesh(new THREE.SphereGeometry(0.045, 10, 8), GLOW(0xffd59a), x, y, z, walls, false); m.userData.glow = glow(0xffd59a, .42, walls, t < .55 ? x : x + .24, y, t < .55 ? z + .24 : z, .7); fairy.push(m); }
  const cordA = new THREE.CatmullRomCurve3(fairy.slice(0, 19).map(f => f.position.clone().add(V3(0, .04, 0)))), cordB = new THREE.CatmullRomCurve3(fairy.slice(18).map(f => f.position.clone().add(V3(0, .04, 0))));
  [cordA, cordB].forEach(cv => walls.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 120, .007, 4), M(0x15112a)))); }
function fairyCol(f, h, sat, l) { f.material.color.setHSL(h, sat, l); f.userData.glow.material.color.setHSL(h, sat, Math.min(.75, l)); }

// desk
const deskTex = ctex(512, 256, (g, w, h) => { g.fillStyle = '#4a3550'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '20,10,25' : '120,90,120'},${rand(.08, .2)})`; g.lineWidth = rand(.6, 2); g.beginPath(); const y = rand(0, h); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rand(-10, 10), w * .7, y + rand(-10, 10), w, y + rand(-5, 5)); g.stroke(); } });
const deskM = M(0xffffff, {map: deskTex, roughness: .45, envMapIntensity: .5});
box(2.8, 0.08, 1.05, deskM, -2.4, 1.0, -4.3, room);
[[-3.7, -4.7], [-1.1, -4.7], [-3.7, -3.85], [-1.1, -3.85]].forEach(([x, z]) => box(0.08, 1, 0.08, deskM, x, 0.5, z, room));
// laptop
const laptop = new THREE.Group(); laptop.position.set(-2.4, 1.04, -4.15); room.add(laptop);
const alu = new THREE.MeshPhysicalMaterial({color: 0xc3c8da, metalness: .85, roughness: .3, clearcoat: .5, clearcoatRoughness: .2, envMapIntensity: 1});
rbox(0.95, 0.04, 0.62, 0.012, alu, 0, 0.02, 0, laptop);
box(0.86, 0.004, 0.33, M(0x15142a, {roughness: .6}), 0, 0.041, -0.05, laptop, false);
box(0.3, 0.003, 0.17, new THREE.MeshPhysicalMaterial({color: 0x9aa0b6, metalness: .6, roughness: .2, clearcoat: 1}), 0, 0.041, 0.2, laptop, false);
// keyboard: 5 rows of keys; a key dips when a keystroke lands
const KEYS = 60, keyDip = new Float32Array(KEYS);
const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.056, 0.014, 0.05, 2, 0.006), M(0x2c2b45, {roughness: .45, envMapIntensity: .6}), KEYS); keys.castShadow = false; laptop.add(keys);
function placeKey(i) { const r = Math.floor(i / 12), c = i % 12; _km.makeTranslation(-0.385 + c * 0.07, 0.05 - keyDip[i] * 0.008, -0.19 + r * 0.064); keys.setMatrixAt(i, _km); }
const _km = new THREE.Matrix4(); for (let i = 0; i < KEYS; i++) placeKey(i); keys.instanceMatrix.needsUpdate = true;
function pressKey() { keyDip[Math.floor(Math.random() * KEYS)] = 1; }
const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.31); laptop.add(lid);
rbox(0.95, 0.62, 0.03, 0.012, alu, 0, 0.31, 0, lid);
box(0.92, 0.59, 0.004, M(0x08070f, {roughness: .15, envMapIntensity: 1}), 0, 0.31, 0.016, lid, false);
const scr = ctex(512, 320, () => {});
const screen = mesh(new THREE.PlaneGeometry(0.88, 0.55), new THREE.MeshBasicMaterial({map: scr}), 0, 0.31, 0.019, lid, false);
const panelLight = new THREE.RectAreaLight(0x8ff0ff, 3, 0.88, 0.55); panelLight.position.set(0, 0.31, 0.05); lid.add(panelLight);
lid.rotation.x = -0.28;
let lidTarget = -0.28;
// lamp
const lamp = new THREE.Group(); lamp.position.set(-3.7, 1.04, -4.0); room.add(lamp);
cyl(0.14, 0.16, 0.04, M(0x1b1640), 0, 0.02, 0, lamp);
const arm = box(0.04, 0.7, 0.04, M(0x1b1640), 0, 0.37, 0, lamp); arm.rotation.z = 0.15;
const shade = cyl(0.06, 0.18, 0.2, M(0xffc145, {emissive: 0xffa860, emissiveIntensity: .3}), 0.08, 0.76, 0.05, lamp); shade.rotation.x = 0.4;
mesh(new THREE.SphereGeometry(0.06, 10, 8), GLOW(0xffe2b0), 0.08, 0.7, 0.07, lamp, false); const lampGlow = glow(0xffb070, .9, lamp, 0.08, 0.66, 0.07, .6);
// chair
const chair = new THREE.Group(); chair.position.set(-2.4, 0, -3.15); room.add(chair);
const chairM = M(0x1b1640, {roughness: .5}); const chairA = M(0xff5d73, {roughness: .5});
rbox(0.72, 0.1, 0.7, 0.04, chairM, 0, 0.48, 0, chair);
cyl(0.04, 0.04, 0.42, M(0x777799, {metalness: .7, roughness: .3}), 0, 0.24, 0, chair);
for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.36, 0.04, 0.06, chairM, Math.cos(a) * 0.18, 0.04, Math.sin(a) * 0.18, chair); l.rotation.y = -a; }
rbox(0.66, 0.42, 0.08, 0.04, chairA, 0, 0.78, 0.36, chair);
// bed
const bed = new THREE.Group(); bed.position.set(2.8, 0, -4.15); room.add(bed);
box(2.55, 0.35, 1.45, M(0x3b2a4a), 0, 0.175, 0, bed);
box(2.45, 0.2, 1.38, M(0xcfcbe4, {roughness: .95}), 0, 0.45, 0, bed);
const knit = ctex(256, 256, (g, w) => { g.fillStyle = '#3a8fd9'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 12) { g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x + 3, y + 8, 3, 7, .5, 0, 7); g.ellipse(x + 9, y + 8, 3, 7, -.5, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,193,69,.8)'; g.fillRect(0, 96, w, 10); g.fillRect(0, 150, w, 10); });
knit.wrapS = knit.wrapT = THREE.RepeatWrapping; knit.repeat.set(2, 2);
const blanket = rbox(1.6, 0.12, 1.42, 0.05, M(0xffffff, {map: knit, bumpMap: knit, bumpScale: 1.5, roughness: 1, envMapIntensity: .15}), 0.45, 0.58, 0, bed);
rbox(0.5, 0.14, 0.9, 0.06, M(0xd9d5ea, {roughness: .95}), -0.95, 0.62, 0, bed);
box(0.12, 0.9, 1.45, M(0x3b2a4a), -1.28, 0.45, 0, bed);
// plant
const plant = new THREE.Group(); plant.position.set(-4.3, 0, 3.4); room.add(plant);
cyl(0.28, 0.22, 0.5, M(0xff5d73), 0, 0.25, 0, plant);
const leafM = M(0x3fbf6f, {roughness: .7});
const leaves = [];
for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.y = 0.48; g.rotation.y = i / 7 * Math.PI * 2; plant.add(g);
  const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), leafM, 0, 0.35, 0.18, g); l.scale.set(0.7, 2.2, 0.3); g.userData.l = l; leaves.push(g); }
// trash + pizza stack
cyl(0.22, 0.18, 0.55, M(0x6b6491, {metalness: .4}), 0.4, 0.275, -4.5, room);
const pizzaG = new THREE.Group(); pizzaG.position.set(-0.35, 0, -4.35); room.add(pizzaG);
const pizzaTex = ctex(128, 128, (g, w) => { g.fillStyle = '#f2e3c6'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c0392b'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, w / 2, 34, 0, 7); g.stroke(); g.fillStyle = '#c0392b'; g.font = '700 16px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('PIZZA', w / 2, w / 2 + 6); });
const pizzaM = [M(0xe9d7b5), M(0xe9d7b5), M(0xffffff, {map: pizzaTex}), M(0xe9d7b5), M(0xe9d7b5), M(0xe9d7b5)];
const pizzaGeo = new THREE.BoxGeometry(0.7, 0.07, 0.7);
function addPizza(i) { if (i >= 24) return; const m = new THREE.Mesh(pizzaGeo, pizzaM); m.castShadow = m.receiveShadow = true; m.position.set(rand(-.06, .06), 0.035 + i * 0.075, rand(-.06, .06)); m.rotation.y = rand(-.4, .4); pizzaG.add(m); }
// cans
const canG = new THREE.Group(); canG.position.set(-1.35, 1.04, -3.98); room.add(canG);
const canGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.17, 12);
const canMs = [M(0x31e981, {metalness: .6, roughness: .3}), M(0x111111, {metalness: .6, roughness: .3}), M(0xff5d73, {metalness: .6, roughness: .3})];
function addCan(i) { if (i >= 28) return; const layer = i < 10 ? 0 : i < 18 ? 1 : i < 24 ? 2 : 3; const idx = i - [0, 10, 18, 24][layer]; const per = [5, 4, 3, 2][layer];
  const m = new THREE.Mesh(canGeo, canMs[i % 3]); m.castShadow = true; m.position.set((idx % per) * 0.105 - 0.2 + layer * 0.05 - 0.05, 0.085 + layer * 0.17, Math.floor(idx / per) * 0.105 - 0.05); canG.add(m); }
// duck
const duck = new THREE.Group(); duck.position.set(-1.8, 1.04, -3.9); duck.visible = false; room.add(duck);
{ const y = M(0xffd23f, {roughness: .4}); const b = mesh(new THREE.SphereGeometry(0.09, 14, 10), y, 0, 0.08, 0, duck); b.scale.set(1.2, .85, 1); mesh(new THREE.SphereGeometry(0.06, 12, 10), y, -0.06, 0.17, 0, duck);
  const beak = mesh(new THREE.ConeGeometry(0.025, 0.06, 8), M(0xff8c2b), -0.12, 0.165, 0, duck); beak.rotation.z = Math.PI / 2; duck.rotation.y = -0.6; }
// raspberry pi
const pi = new THREE.Group(); pi.position.set(-3.15, 1.04, -3.9); pi.visible = false; room.add(pi);
box(0.26, 0.02, 0.18, M(0x2e9b52), 0, 0.01, 0, pi); box(0.07, 0.03, 0.07, M(0x222222), 0.03, 0.035, 0.02, pi);
const piLed = mesh(new THREE.SphereGeometry(0.012, 6, 4), GLOW(0xff3355), -0.1, 0.03, 0.06, pi, false);
// copilot orb
const orb = mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshBasicMaterial({color: 0x6ff3ff, wireframe: true}), -1.65, 1.7, -4.0, room, false); orb.visible = false;
const orbCore = mesh(new THREE.SphereGeometry(0.05, 10, 8), GLOW(0xbdfbff), 0, 0, 0, orb, false);
// gpu rack
const rack = new THREE.Group(); rack.position.set(-4.35, 0, 0.6); rack.visible = false; room.add(rack);
box(0.8, 2.1, 0.8, M(0x16142c, {metalness: .5, roughness: .4}), 0, 1.05, 0, rack);
const rackLeds = []; for (let i = 0; i < 18; i++) { const l = mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), GLOW(0x7dffb0), 0.41, 0.3 + (i % 9) * 0.2, -0.2 + Math.floor(i / 9) * 0.3, rack, false); l.rotation.y = Math.PI / 2; rackLeds.push(l); }
// monitors
const monTex = [
  ctex(256, 160, (g, w, h) => { g.fillStyle = '#0d1024'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3acdc'; g.font = '600 14px Inter, sans-serif'; g.fillText('Daily active users', 14, 24); g.fillStyle = '#fff'; g.font = '700 44px Fredoka, sans-serif'; g.fillText('3', 14, 74); g.strokeStyle = '#6ff3ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 130); for (let x = 14; x < 240; x += 20) g.lineTo(x, 130 - Math.random() * 6); g.stroke(); }),
  ctex(256, 160, (g, w, h) => { g.fillStyle = '#f4f1ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#f48024'; g.fillRect(0, 0, w, 22); g.fillStyle = '#1b1640'; g.font = '600 15px Inter, sans-serif'; g.fillText('How do I sleep?', 12, 50); g.font = '400 12px Inter, sans-serif'; g.fillStyle = '#6b6491'; g.fillText('Closed as duplicate of "How do I', 12, 72); g.fillText('stop coding?" (also closed)', 12, 88); g.fillStyle = '#c0392b'; g.fillText('-14 votes', 12, 120); }),
  ctex(256, 160, (g, w, h) => { g.fillStyle = '#1b1640'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '600 16px Inter, sans-serif'; g.fillText('TODO', 14, 28); g.font = '400 14px Inter, sans-serif'; [['[ ] sleep', '#ff8fa3'], ['[ ] eat', '#ff8fa3'], ['[ ] call mom', '#ff8fa3'], ['[x] ship', '#7dffb0'], ['[x] ship again', '#7dffb0']].forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, 14, 54 + i * 21); }); }),
  ctex(256, 160, (g, w, h) => { g.fillStyle = '#0b0d1f'; g.fillRect(0, 0, w, h); g.font = '12px ui-monospace, monospace'; for (let i = 0; i < 10; i++) { g.fillStyle = pick(CODECOL); g.fillText(pick(SNIPS).slice(0, 34), 10 + (i % 3) * 8, 18 + i * 14); } })
];
const MONS = [[-1.25, 1.04, -4.55, -0.3], [-3.55, 1.04, -4.55, 0.3], [-2.4, 1.85, -4.75, 0], [-1.25, 1.85, -4.72, -0.15], [-3.55, 1.85, -4.72, 0.15], [-2.4, 2.65, -4.8, 0], [-1.25, 2.65, -4.78, -0.1], [-3.55, 2.65, -4.78, 0.1]];
const monitors = [];
function addMonitor(i) { if (i >= MONS.length) return; const [x, y, z, r] = MONS[i]; const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; room.add(g);
  const dark = M(0x15132a, {roughness: .4});
  if (y < 1.5) { box(0.3, 0.02, 0.2, dark, 0, 0.01, 0, g); box(0.05, 0.32, 0.05, dark, 0, 0.17, 0, g); }
  else box(0.05, 0.05, 0.3, dark, 0, 0.36, -0.15, g);
  box(1.0, 0.62, 0.05, dark, 0, 0.36 + (y < 1.5 ? 0.12 : 0), 0, g);
  mesh(new THREE.PlaneGeometry(0.92, 0.55), new THREE.MeshBasicMaterial({map: monTex[i % monTex.length], color: 0xdddddd}), 0, 0.36 + (y < 1.5 ? 0.12 : 0), 0.027, g, false);
  g.scale.setScalar(0.01); monitors.push(g); }

// ---------- atmosphere: a god-ray shaft from the window and dust floating in the room ----------
const shaftMat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {op: {value: .22}, col: {value: new THREE.Color(0xa9b9ff)}, time: {value: 0}},
  vertexShader: 'attribute float k;varying float vK;varying vec3 vW;void main(){vK=k;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float op;uniform vec3 col;uniform float time;varying float vK;varying vec3 vW;void main(){float f=pow(clamp(1.-vK,0.,1.),1.6)*(.7+.3*sin(vW.x*9.+vW.z*5.+time*.6));gl_FragColor=vec4(col*f*op,1.);}'});
{ const sp = moonSpot.position, corners = [[1.05, 1.75], [2.95, 1.75], [2.95, 3.25], [1.05, 3.25]], top = [], bot = [];
  corners.forEach(([x, y]) => { const w = V3(x, y, -4.9), d = w.clone().sub(sp); const t = -w.y / d.y; top.push(w); bot.push(w.clone().addScaledVector(d, t * .98)); });
  const pos = [], kk = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; [top[i], bot[i], bot[j], top[i], bot[j], top[j]].forEach((v, n) => { pos.push(v.x, v.y, v.z); kk.push(n === 1 || n === 2 || n === 4 ? 1 : 0); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(kk, 1)); var shaft = new THREE.Mesh(g, shaftMat); shaft.renderOrder = 5; room.add(shaft); }
const DUST = HQ ? 420 : 160, dustGeo = new THREE.BufferGeometry(), dustBase = new Float32Array(DUST * 3), dustPos = new Float32Array(DUST * 3);
for (let i = 0; i < DUST; i++) { dustBase[i * 3] = rand(-4.6, 4.6); dustBase[i * 3 + 1] = rand(0.2, 4.2); dustBase[i * 3 + 2] = rand(-4.8, 4.5); }
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
DOT = DOT || softDot();
const dustMat = new THREE.PointsMaterial({map: DOT, size: .045, color: 0xcdd6ff, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true});
const dust = new THREE.Points(dustGeo, dustMat); room.add(dust);

// ---------- the neighbor across the street ----------
const rivalG = new THREE.Group(); world.add(rivalG);
box(6.5, 7.5, 2, M(0x2a2350, {emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: .55, roughness: .9}), 2, 3.75, -9.6, rivalG).castShadow = false;
const rivalWinMat = new THREE.MeshBasicMaterial({color: 0xffd98a});
mesh(new THREE.PlaneGeometry(1.5, 1.1), rivalWinMat, 1.5, 1.75, -8.58, rivalG, false);
const rivalBody = new THREE.Group(); rivalBody.position.set(1.5, 1.4, -8.55); rivalG.add(rivalBody);
box(.38, .42, .04, new THREE.MeshBasicMaterial({color: 0x120e24}), 0, 0, 0, rivalBody, false);
mesh(new THREE.CircleGeometry(.13, 16), new THREE.MeshBasicMaterial({color: 0x120e24}), 0, .36, 0, rivalBody, false);
const rivalScreen = mesh(new THREE.PlaneGeometry(.5, .14), new THREE.MeshBasicMaterial({color: 0x6ff3ff}), .35, -.25, .01, rivalBody, false);
const rivalTagP = V3(1.5, 2.6, -8.5);
let rivalFlash = 0;

// Neon workshop, with a live readout of Dev's unfinished work
const neon = new THREE.MeshBasicMaterial({color:new THREE.Color(0x28eaff).multiplyScalar(2.4)});
const rose = new THREE.MeshBasicMaterial({color:new THREE.Color(0xff3082).multiplyScalar(3)});
box(2.76,.018,.02,neon,-2.4,.985,-3.77,room,false);
box(.02,.018,1.04,neon,-.99,.985,-4.30,room,false);
const rim=new THREE.PointLight(0xff3698,2.1,5);rim.position.set(-3.4,2.6,-2.4);room.add(rim);
const fill=new THREE.PointLight(0x614eff,3.6,6);fill.position.set(.2,2.7,-3);room.add(fill);
const led=ctex(768,200,()=>{}), ctx=led.image.getContext('2d');
let ledCount=-1;
function sign(){
 if(ledCount===S.pending.length)return;
 ledCount=S.pending.length;
 ctx.fillStyle='#100a29';ctx.fillRect(0,0,768,200);
 ctx.textAlign='center';ctx.shadowBlur=20;
 ctx.font='bold 102px monospace';ctx.fillStyle=ctx.shadowColor='#ff49ae';
 ctx.fillText('ONE MORE',384,105);
 ctx.font='bold 38px monospace';ctx.fillStyle=ctx.shadowColor='#55fff3';
 ctx.fillText((ledCount+1)+' PROJECT'+(ledCount?'S':'')+' OPEN',384,164);led.needsUpdate=true;
}
rbox(2.36,.66,.08,.04,M(0x181631),-2.4,2.72,-4.82,walls);
mesh(new THREE.PlaneGeometry(2.28,.59),new THREE.MeshBasicMaterial({map:led,color:new THREE.Color(2,2,2)}),-2.4,2.72,-4.771,walls,false);
for(let j=0;j<2;j++){
 const y=1.5+j*.8;
 rbox(.42,.06,1.95,.025,deskM,-4.76,y,-3.53,walls);
 box(.02,.017,1.9,rose,-4.54,y,-3.53,walls,false);
 for(let i=0;i<10;i++){
 const h=rand(.27,.53);
 rbox(.27,h,.105,.012,M(pick([0x634ae3,0xff8662,0x42cbd1,0xffb322,0x33335e])),-4.72,y+h/2+.03,-4.36+i*.117,walls);
 box(.012,.018,.09,trim,-4.58,y+h*.7,-4.36+i*.117,walls,false);
 }
 const pot=cyl(.155,.105,.22,M(0xe7d9fc),-4.75,y+.14,-2.91,walls);
 for(let i=0;i<9;i++){
 const leaf=mesh(new THREE.SphereGeometry(.062,10,8),M(i%2?0x2be282:0x089780),-4.75+.09*Math.cos(i*2),y+.33,-2.91+.09*Math.sin(i*2),walls);
 leaf.scale.y=2.8;leaf.rotation.z=Math.cos(i*2);leaf.rotation.x=-Math.sin(i*2);
 }
}
// The desk collects prototypes before they become real app cubes.
const drafts=[];
for(let i=0;i<7;i++){
 const tile=new THREE.Group();room.add(tile);
 const col=[0xff4c78,0x4065ff,0xffae13,0x893dff,0x00ccac,0xfd6344,0x52afff][i];
 rbox(.32,.32,.082,.041,M(col,{roughness:.24,emissive:col,emissiveIntensity:.28}),0,0,0,tile);
 const ink=ctex(128,128,g=>{g.fillStyle='white';g.textAlign='center';g.font='bold 88px sans-serif';g.fillText(['Z','✓','?','+','♪','@','∞'][i],64,94)});
 mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:ink,transparent:true}),0,0,.044,tile,false);
 glow(col,.67,tile,0,0,-.08,.26);drafts.push(tile);
}
function drift(t){
 drafts.forEach((tile,i)=>{
  tile.visible=mode==='desk'&&i<S.pending.length;
  if(!tile.visible)return;
  const a=.6*t+i*2.4;
  tile.position.set(-2.37+1.09*Math.sin(a),2.17+.16*Math.sin(a*2+i)+i*.038,-3.41+.58*Math.cos(a));
  tile.lookAt(camera.position);tile.rotateZ(.22*Math.sin(a*1.5));
 });
}
const ceramic=M(0xff9132,{roughness:.28});
cyl(.115,.093,.23,ceramic,-1.38,1.158,-4.49,room,36);
cyl(.105,.105,.005,M(0x30140c),-1.38,1.275,-4.49,room,36);
mesh(new THREE.TorusGeometry(.065,.017,10,24),ceramic,-1.24,1.165,-4.49,room);
for(let i=0;i<3;i++){
 const book=rbox(.37,.045,.45,.014,M([0xfa3577,0x24d8dd,0xffc12f][i]),-3.18,1.065+i*.046,-4.46,room);book.rotation.y=.1+i*.2;
}
for(let i=0;i<5;i++){
 const memo=box(.2,.003,.2,M([0xffdd45,0xfe6f91,0xa5fca4][i%3]),-1.83+i*.13,1.045+i*.003,-4.14+.08*Math.cos(i*2),room);
 memo.rotation.y=i*1.7;
}

// ---------- character ----------
function makeDev() {
  const outer = new THREE.Group(), pose = new THREE.Group(); outer.add(pose); world.add(outer);
  const hood = M(0x7842ec, {roughness: .9}), skin = M(0x944927), pants = M(0x2c3a7a), hairM = M(0x160e1d), shoe = M(0xf4f1ff);
  const torso = rbox(0.62, 0.72, 0.38, 0.08, hood, 0, 0.38, 0, pose);
  rbox(0.5, 0.32, 0.14, 0.05, hood, 0, 0.66, 0.2, pose);
  box(0.3, 0.02, 0.02, M(0xffffff), 0, 0.55, -0.195, pose, false);
  const headG = new THREE.Group(); headG.position.set(0, 0.98, 0); pose.add(headG);
  rbox(0.5, 0.5, 0.46, 0.12, skin, 0, 0, 0, headG);
  rbox(0.54, 0.18, 0.5, 0.07, hairM, 0, 0.22, 0.01, headG);
  const curls=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.1,1),hairM,68);
  const curl=new THREE.Object3D();
  for(let i=0;i<68;i++){
    const a=i*2.4,r=Math.sqrt(i/68);
    curl.position.set(.27*r*Math.cos(a),.19+.2*Math.sqrt(1-r*r),.235*r*Math.sin(a)+.025);
    curl.rotation.set(i,a,1);curl.scale.setScalar(rand(.8,1.24));curl.updateMatrix();curls.setMatrixAt(i,curl.matrix);
  }
  curls.castShadow=true;headG.add(curls);
  for(const sd of [-1,1]){
   mesh(new THREE.TorusGeometry(.091,.011,10,36),hairM,.112*sd,.02,-.263,headG);
   box(.16,.008,.01,neon,.112*sd,-.015,-.266,headG,false).scale.x=.42;
   box(.015,.015,.27,hairM,.21*sd,.025,-.13,headG);
  }
  box(.044,.018,.02,hairM,0,.02,-.26,headG);
  mesh(new THREE.SphereGeometry(.039,16,10),skin,0,-.045,-.233,headG);
  const eyeM = new THREE.MeshBasicMaterial({color: 0x1b1640}), white = new THREE.MeshBasicMaterial({color: 0xfdfcff}), shine = new THREE.MeshBasicMaterial({color: 0xffffff});
  const mkEye = x => { const g = new THREE.Group(); g.position.set(x, 0.03, -0.236); g.rotation.y = Math.PI; headG.add(g); const sc = new THREE.Mesh(new THREE.CircleGeometry(0.052, 24), white); sc.scale.y = 1.1; g.add(sc); const pu = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), eyeM); pu.position.set(0, -0.004, 0.001); g.add(pu); const hl = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), shine); hl.position.set(0.012, 0.012, 0.002); g.add(hl); return g; };
  const eL = mkEye(-0.11), eR = mkEye(0.11);
  const browM = new THREE.MeshBasicMaterial({color: 0x160e1d});
  const bL = box(0.09, 0.022, 0.01, browM, -0.11, 0.115, -0.238, headG, false), bR = box(0.09, 0.022, 0.01, browM, 0.11, 0.115, -0.238, headG, false);
  const blushM = new THREE.MeshBasicMaterial({color: 0xff7a8a, transparent: true, opacity: .35});
  [-0.17, 0.17].forEach(x => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), blushM); b.position.set(x, -0.06, -0.236); b.rotation.y = Math.PI; headG.add(b); });
  // headphones
  const hpM = M(0xff5d73, {roughness: .35, envMapIntensity: .8}), padM = M(0x1b1640, {roughness: .8});
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.024, 10, 32, Math.PI), hpM); band.position.set(0, 0.04, 0.02); band.castShadow = true; headG.add(band);
  [-1, 1].forEach(sd => { const cup = cyl(0.085, 0.085, 0.07, hpM, sd * 0.285, 0.0, 0.02, headG, 24); cup.rotation.z = Math.PI / 2; const pad = cyl(0.07, 0.07, 0.03, padM, sd * 0.25, 0.0, 0.02, headG, 24); pad.rotation.z = Math.PI / 2; });
  // hoodie drawstrings and pocket
  const cordM = M(0xfff4dd, {roughness: .7});
  [-0.07, 0.07].forEach(x => { cyl(0.008, 0.008, 0.2, cordM, x, 0.5, -0.198, pose, 6); mesh(new THREE.SphereGeometry(0.014, 8, 6), cordM, x, 0.395, -0.198, pose); });
  rbox(0.4, 0.16, 0.03, 0.03, M(0x4822ad, {roughness: .9}), 0, 0.14, -0.19, pose);
  const bagM = new THREE.MeshBasicMaterial({color: 0x7a4a9a, transparent: true, opacity: 0});
  box(0.1, 0.03, 0.02, bagM, -0.11, -0.045, -0.236, headG, false); box(0.1, 0.03, 0.02, bagM, 0.11, -0.045, -0.236, headG, false);
  const mouth = box(0.12, 0.025, 0.02, eyeM, 0, -0.13, -0.236, headG, false);
  const mkArm = s => { const g = new THREE.Group(); g.position.set(s * 0.38, 0.66, 0); pose.add(g); rbox(0.16, 0.56, 0.16, 0.05, hood, 0, -0.26, 0, g); rbox(0.17, 0.07, 0.17, 0.03, M(0x4822ad, {roughness: .9}), 0, -0.51, 0, g); rbox(0.13, 0.12, 0.13, 0.04, skin, 0, -0.6, 0, g); return g; };
  const mkLeg = s => { const g = new THREE.Group(); g.position.set(s * 0.15, 0, 0); pose.add(g); box(0.21, 0.42, 0.23, pants, 0, -0.21, 0, g);
    const sh = new THREE.Group(); sh.position.y = -0.42; g.add(sh); box(0.2, 0.4, 0.21, pants, 0, -0.2, 0, sh); box(0.21, 0.1, 0.32, shoe, 0, -0.42, -0.05, sh); return [g, sh]; };
  const [lL, sL] = mkLeg(-1), [lR, sR] = mkLeg(1);
  return {outer, pose, headG, eL, eR, bL, bR, bagM, mouth, armL: mkArm(-1), armR: mkArm(1), lL, sL, lR, sR, torso};
}
const D = makeDev();
let devPose = 'sit';
function setPose(p) {
  devPose = p; const o = D.outer, P = D.pose;
  blanket.position.set(p === 'lie' ? 0.35 : 0.45, p === 'lie' ? 0.96 : 0.58, 0); blanket.scale.set(p === 'lie' ? 1.15 : 1, 1, 1);
  if (p === 'sit') { world.add(o); o.position.set(-2.4, 0.56, -3.2); o.rotation.set(0, 0, 0); P.rotation.set(0, 0, 0); D.lL.rotation.x = D.lR.rotation.x = Math.PI / 2; D.sL.rotation.x = D.sR.rotation.x = -Math.PI / 2; }
  if (p === 'lie') { world.add(o); o.position.set(2.75, 0.74, -4.15); o.rotation.set(0, -Math.PI / 2, 0); P.rotation.set(Math.PI / 2, 0, 0); D.lL.rotation.x = D.lR.rotation.x = 0; D.sL.rotation.x = D.sR.rotation.x = 0; D.armL.rotation.set(0.1, 0, 0.1); D.armR.rotation.set(0.1, 0, -0.1); }
  if (p === 'stand') { scene.add(o); o.position.set(200, 0.84, 0); o.rotation.set(0, -2.47, 0); P.rotation.set(0, 0, 0); D.lL.rotation.x = D.lR.rotation.x = 0; D.sL.rotation.x = D.sR.rotation.x = 0; }
}

// ---------- outdoors (touch grass) ----------
const outside = new THREE.Group(); outside.position.set(200, 0, 0); scene.add(outside);
const lawn = mesh(new THREE.CircleGeometry(9, 40), M(0x1f5a3a, {roughness: 1}), 0, 0.001, 0, outside); lawn.rotation.x = -Math.PI / 2;
const BLADES = HQ ? 3200 : 1300, grassTime = {value: 0};
const bladeGeo = new THREE.ConeGeometry(0.03, 0.46, 3, 3).translate(0, 0.23, 0);
{ const n = bladeGeo.attributes.position.count, col = [], a = new THREE.Color(0x1a4a2c), b = new THREE.Color(0xa6eb86), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.lerpColors(a, b, Math.pow(Math.min(1, Math.max(0, bladeGeo.attributes.position.getY(i) / 0.46)), 1.3)); col.push(c.r, c.g, c.b); } bladeGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
const grassMat = M(0xffffff, {roughness: .75, vertexColors: true, envMapIntensity: .3, side: THREE.DoubleSide});
grassMat.onBeforeCompile = sh => { sh.uniforms.time = grassTime; sh.vertexShader = 'uniform float time;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 ipw = instanceMatrix * vec4(0.,0.,0.,1.);float bend = position.y * position.y * 4.5;transformed.x += sin(time * 1.7 + ipw.x * .6 + ipw.z * .4) * .1 * bend + sin(time * 4.1 + ipw.z * 2.) * .015 * bend;transformed.z += cos(time * 1.3 + ipw.z * .7) * .07 * bend;'); };
const blades = new THREE.InstancedMesh(bladeGeo, grassMat, BLADES); blades.receiveShadow = true; outside.add(blades);
const bladeData = [];
{ const c = new THREE.Color(); for (let i = 0; i < BLADES; i++) { const a = rand(0, 7), r = Math.sqrt(Math.random()) * 8.6; bladeData.push([Math.cos(a) * r, Math.sin(a) * r, rand(.6, 1.5), rand(0, 7)]); c.setHSL(rand(.24, .36), .55, rand(.62, .9)); blades.setColorAt(i, c); } }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function swayGrass(t) { grassTime.value = t; }
for (let i = 0; i < BLADES; i++) { const b = bladeData[i]; _e.set(rand(-.15, .15), b[3], rand(-.15, .15)); _q.setFromEuler(_e); _m4.compose(V3(b[0], 0, b[1]), _q, V3(1, b[2], 1)); blades.setMatrixAt(i, _m4); } blades.instanceMatrix.needsUpdate = true;
{ const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.04, 0), M(0xffffff, {roughness: .6, emissive: 0x332233}), 90), c = new THREE.Color(); for (let i = 0; i < 90; i++) { const a = rand(0, 7), r = rand(1, 8); _m4.makeTranslation(Math.cos(a) * r, rand(.18, .36), Math.sin(a) * r); fl.setMatrixAt(i, _m4); fl.setColorAt(i, c.set(pick([0xff9ec7, 0xfff1a8, 0xffffff, 0xc9b6ff]))); } outside.add(fl); }
const fogOut = new THREE.FogExp2(0x0d1234, .05);
swayGrass(0);
const tree = new THREE.Group(); tree.position.set(-3, 0, -3); outside.add(tree);
cyl(0.2, 0.3, 2.4, M(0x5a3b2a), 0, 1.2, 0, tree);
[[0, 3, 0, 1.4], [0.8, 2.6, 0.3, 1], [-0.7, 2.7, -0.2, 1.05], [0.1, 3.7, -0.1, 0.95]].forEach(([x, y, z, r]) => mesh(new THREE.IcosahedronGeometry(r, 1), M(0x2f8f5b, {flatShading: true}), x, y, z, tree));
const flies = []; for (let i = 0; i < (HQ ? 60 : 30); i++) { const f = glow(0xfff27a, rand(.09, .16), outside, rand(-5, 5), rand(.3, 2.5), rand(-5, 2), .9); f.userData.p = [f.position.clone(), rand(0, 7), rand(.5, 1.2)]; flies.push(f); }
const moonLight = new THREE.PointLight(0xbfd0ff, 30, 20, 1.5); moonLight.position.set(3, 6, 4); outside.add(moonLight);

// ---------- apps ----------
const appGeo = new RoundedBoxGeometry(0.42, 0.42, 0.42, 3, 0.08);
const ROOMSLOTS = []; for (let L = 0; L < 3; L++) { const nx = 4 - L, nz = 5 - L; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) ROOMSLOTS.push(V3(2.0 + (i - (nx - 1) / 2) * 0.46, 0.21 + L * 0.42, 1.6 + (k - (nz - 1) / 2) * 0.46)); }
ROOMSLOTS.length = 22;
const TOWER_ANG = [95, 120, 145, 170, 195, 220, 245, 270, 310, 320, 345, 5];
const TOWERS = TOWER_ANG.map((a, i) => { const r = i % 2 ? 7.8 : 10.4; const rad = a * Math.PI / 180; return V3(Math.cos(rad) * r, 0, Math.sin(rad) * r); });
function appTarget(i) {
  if (i < ROOMSLOTS.length) return {p: ROOMSLOTS[i].clone(), s: 1};
  const k = i - ROOMSLOTS.length, tw = k % TOWERS.length, lvl = Math.floor(k / TOWERS.length); const b = TOWERS[tw];
  return {p: V3(b.x, 0.46 + lvl * 0.95, b.z), s: 2.2};
}
function iconTex(name, seed) {
  const h1 = (seed * 47) % 360, h2 = (h1 + 40) % 360;
  return ctex(128, 128, (g, w) => { const gr = g.createLinearGradient(0, 0, w, w); gr.addColorStop(0, `hsl(${h1},85%,62%)`); gr.addColorStop(1, `hsl(${h2},85%,50%)`); g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '700 72px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ch = (name.replace(/^(an? |the )/i, '').match(/[A-Za-z]/) || ['?'])[0].toUpperCase(); g.fillText(ch, w / 2, w / 2 + 4); });
}
const apps = [], flights = [];
const laptopWorld = () => laptop.getWorldPosition(V3()).add(V3(0, 0.35, 0.1));
function spawnApp(i, name, anim) {
  const tx = iconTex(name, i + 3);
  const m = new THREE.Mesh(appGeo, new THREE.MeshPhysicalMaterial({map: tx, roughness: .32, clearcoat: 1, clearcoatRoughness: .12, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .22, envMapIntensity: .9}));
  m.castShadow = m.receiveShadow = true; m.userData.i = i; world.add(m); apps.push(m);
  const {p, s} = appTarget(i); m.userData.home = p.clone(); m.userData.s = s; m.rotation.y = rand(-.4, .4);
  if (anim) { const from = laptopWorld(); m.position.copy(from); m.scale.setScalar(.2); flights.push({m, from, to: p, t: 0, dur: 1.1, s, h: 2 + p.distanceTo(from) * 0.25}); }
  else { m.position.copy(p); m.scale.setScalar(s); }
}
function appInfo(i) { const m = S.meta && S.meta[i]; if (m) return m; return {n: S.names[S.apps - 1 - i] || 'An app', r: (i * 7 + 3) % REVIEWS.length, u: 1 + i * 3}; }
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function appAt(x, y) { if(isStudio())return null; if (!apps.length) return null; ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(apps, false)[0]; return h ? h.object : null; }
// orbit ring (space stage)
const ringN = 180;
const ring = new THREE.InstancedMesh(new RoundedBoxGeometry(0.6, 0.6, 0.6, 2, 0.12), new THREE.MeshStandardMaterial({roughness: .4, emissive: 0x333333}), ringN);
const ringData = []; { const c = new THREE.Color(); for (let i = 0; i < ringN; i++) { ringData.push([rand(0, 7), rand(17, 24), rand(-1.2, 1.2), rand(.5, 1.3), rand(0, 7)]); c.setHSL(Math.random(), .8, .6); ring.setColorAt(i, c); } }
ring.visible = false; scene.add(ring);
const megaTex = ctex(256, 256, (g, w) => { const gr = g.createLinearGradient(0, 0, w, w); gr.addColorStop(0, '#ff5d73'); gr.addColorStop(1, '#ffc145'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.ellipse(w / 2 - 34, w / 2, 40, 30, 0, 0, 7); g.ellipse(w / 2 + 34, w / 2, 40, 30, 0, 0, 7); g.stroke(); });
const mega = new THREE.Mesh(new RoundedBoxGeometry(4, 4, 4, 4, 0.6), new THREE.MeshStandardMaterial({map: megaTex, emissive: 0xffffff, emissiveMap: megaTex, emissiveIntensity: .6, roughness: .3}));
mega.position.set(0, 14, 0); mega.scale.setScalar(.01); mega.visible = false; scene.add(mega);
// burst particles
const burstGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06); const bursts = [];
const confGeo = new THREE.PlaneGeometry(0.09, 0.05), rings = [];
function burst(p, n = HQ ? 46 : 26, colors = [0xff5d73, 0xffc145, 0x6ff3ff, 0x7dffb0, 0xffffff]) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(confGeo, new THREE.MeshBasicMaterial({color: pick(colors), side: THREE.DoubleSide, transparent: true})); m.position.copy(p); m.rotation.set(rand(0, 7), rand(0, 7), 0); scene.add(m); bursts.push({m, v: V3(rand(-2.6, 2.6), rand(2.5, 6), rand(-2.6, 2.6)), spin: V3(rand(-9, 9), rand(-9, 9), rand(-9, 9)), life: rand(1, 1.6), max: 1.6, drag: 1.6}); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 64), new THREE.MeshBasicMaterial({color: 0x8ff6ff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})); ring.position.copy(p); ring.quaternion.copy(camera.quaternion); scene.add(ring); rings.push({m: ring, t: 0});
  const flash = glow(0xbff8ff, 2.4, scene, p.x, p.y, p.z, 1); rings.push({m: flash, t: 0, flash: true}); }
function spark(p) { if (bursts.length > 140) return; const m = new THREE.Mesh(burstGeo, new THREE.MeshBasicMaterial({color: pick([0x6ff3ff, 0xbff8ff, 0xffc145]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})); m.scale.setScalar(.5); m.position.copy(p).add(V3(rand(-.3, .3), 0, rand(-.15, .15))); scene.add(m); bursts.push({m, v: V3(rand(-.3, .3), rand(1, 2.2), rand(-.2, .2)), spin: V3(3, 3, 0), life: rand(.5, .9), max: .9, drag: 0, float: true}); }

// ================= screen drawing =================
let codeLines = [{t: '// just one more build', c: '#7f8cff'}], curLine = '', snippet = '', snipIdx = 0, screenDirty = true, curCol = '#e6e6ff';
function typeChars(n) { for (let i = 0; i < n; i++) { if (snipIdx >= snippet.length) { if (snippet) { codeLines.push({t: curLine, c: curCol}); if (codeLines.length > 30) codeLines.shift(); } curLine = ''; snippet = pick(SNIPS); snipIdx = 0; curCol = pick(CODECOL); } curLine += snippet[snipIdx++]; } screenDirty = true; }
function drawScreen(t) {
  const g = scr.userData.g, w = 512, h = 320;
  g.fillStyle = '#0b0d22'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1d3a'; g.fillRect(0, 0, w, 26); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(14 + i * 16, 13, 5, 0, 7); g.fill(); });
  g.fillStyle = '#b3acdc'; g.font = '13px ui-monospace, Menlo, monospace'; g.fillText(mode === 'sleep' ? 'ai-agent.log — running while you sleep' : 'main.js — just-one-more-build', 70, 18);
  if (lidShut || mode === 'end') { g.fillStyle = '#05050f'; g.fillRect(0, 0, w, h); scr.needsUpdate = true; return; }
  const cv = window.cutaways?.screenVideo; if (cv) { const c = cutaways.clips[cutaways.active]; g.fillStyle = '#1b1d3a'; g.fillRect(64, 0, w - 64, 26); g.fillStyle = '#b3acdc'; g.font = '13px ui-monospace, Menlo, monospace'; g.fillText('video call — ' + c.who, 70, 18); g.drawImage(cv, 0, 26, w, h - 26); g.fillStyle = '#3ddc84'; g.beginPath(); g.arc(w - 16, 13, 5, 0, 7); g.fill(); scr.needsUpdate = true; return; }
  g.font = '15px ui-monospace, Menlo, monospace';
  const lines = codeLines.slice(-12); let y = 50;
  lines.forEach((l, i) => { g.fillStyle = '#4a4a78'; g.fillText(String(codeLines.length - lines.length + i + 1).padStart(3, ' '), 8, y); g.fillStyle = l.c; g.fillText(l.t, 46, y); y += 20; });
  g.fillStyle = '#4a4a78'; g.fillText(String(codeLines.length + 1).padStart(3, ' '), 8, y); g.fillStyle = curCol; g.fillText(curLine, 46, y);
  if (Math.floor(t * 2) % 2 === 0) { const cw = g.measureText(curLine).width; g.fillStyle = '#6ff3ff'; g.fillRect(48 + cw, y - 13, 9, 16); }
  const pct = clamp(S.progress / currentCost(), 0, 1);
  g.fillStyle = '#1b1d3a'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#ff5d73'; g.fillRect(0, h - 26, w * pct, 26);
  g.fillStyle = '#fff'; g.font = '600 13px Inter, sans-serif'; g.fillText('shipping ' + Math.floor(pct * 100) + '%', 10, h - 9);
  scr.needsUpdate = true;
}

// ================= UI =================
const NEEDS = [{k: 'sleep', n: 'Sleep', b: 'Go to bed'}, {k: 'food', n: 'Food', b: 'Eat something'}, {k: 'social', n: 'Social', b: 'Call Mom'}, {k: 'grass', n: 'Grass', b: 'Touch grass'}];
$('needs').innerHTML = NEEDS.map(n => `<div class="need" id="n-${n.k}"><span>${n.n}</span><div class="bar"><i></i></div><button id="b-${n.k}">${n.b}</button></div>`).join('');
const upFx = u => u.fin ? 'the end' : u.click ? '+' + u.click + '/key' : u.lps ? '+' + fmt(u.lps) + '/s' : u.mult ? '×' + u.mult : u.umult ? 'users ×' + u.umult : '';
$('ups').innerHTML = UPS.map(u => `<button class="up${u.fin ? ' fin' : ''}" id="u-${u.id}"><span class="i">${u.icon || '✦'}</span><span class="n">${esc(u.name)}<span class="o"></span></span><span class="c"></span><span class="d">${esc(u.d)}</span><span class="fx">${upFx(u)}</span></button>`).join('');
UPS.forEach(u => $('u-' + u.id).addEventListener('click', () => buy(u)));
function shopVisible(u) { if (u.fin) return S.apps >= FINAL_AT - 5 || owned('final'); const i = UPS.indexOf(u); return owned(u.id) > 0 || S.earned >= u.base * 0.35 || i === 0 || (i > 0 && (owned(UPS[i - 1].id) > 0 && S.earned >= u.base * 0.12)); }
function updateShop() {
  let affordable = 0;
  for (const u of UPS) { const el = $('u-' + u.id); const c = cost(u), n = owned(u.id), done = !u.rep && n > 0; const vis = shopVisible(u) && !(done && !u.fin); el.style.display = vis ? '' : 'none'; if (!vis) continue; const locked = !!u.fin && S.apps < FINAL_AT;
    el.querySelector('.c').textContent = done ? 'Owned' : locked ? `needs ${FINAL_AT} apps` : fmt(c);
    el.querySelector('.o').textContent = u.rep && n ? ' ×' + n : '';
    const can = !done && !locked && S.loc >= c && mode === 'desk';
    el.disabled = !can;
    el.classList.toggle('can', !!can); el.classList.toggle('lock', !!locked); if (can) affordable++; }
  $('shopBtn').textContent = affordable ? `Upgrades (${affordable})` : 'Upgrades';
}
function fmtClock() { const m = Math.floor(S.clock) % 1440, h = Math.floor(m / 60), mm = m % 60; const ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12; return `Day ${Math.floor(S.clock / 1440) + 1} · ${h12}:${String(mm).padStart(2, '0')} ${ap}`; }
function updateHud() {
  const r = rates();
  $('loc').textContent = fmt(S.loc);
  $('rate').textContent = `${(r.lps+Math.min(10,currentCost()*.002)).toFixed(r.lps<1?2:1)} per second · ${fmt(r.click)} per keystroke`;
  $('meta').textContent = `${fmtClock()} · ${rankOf(S.apps)}`;
  { const you = S.apps, him = S.rival.apps, r = $('race'); r.innerHTML = `<span>🏁 Race</span><b class="me">You ${you}</b><b class="him">Neighbor ${him}</b>`; r.className = you > him ? 'lead' : you < him ? 'behind' : ''; }
  const c = currentCost(), pct = clamp(S.progress / c, 0, 1);
  $('building').textContent = 'Now building: ' + S.building; $('shipPct').textContent = Math.floor(pct * 100) + '%'; $('shipBar').style.width = pct * 100 + '%';
  $('dopBar').style.width = S.dop + '%'; $('dopState').textContent = dopWord(); $('dopBox').classList.toggle('hi', S.dop >= 75);
  $('refresh').disabled = refreshCd > S.t || mode !== 'desk';
  $('apps').textContent = S.apps; $('users').textContent = fmt(S.users) + (S.users >= 1 && S.users < 4 ? ' (Mom)' : ''); $('resisted').textContent = S.resisted;
  for (const n of NEEDS) { const v = S.need[n.k]; const el = $('n-' + n.k); el.querySelector('i').style.width = v + '%'; el.classList.toggle('low', v < 22);
    $('b-' + n.k).disabled = mode !== 'desk' || (n.k === 'food' && eatCd > S.t) || micro || lidShut; }
  $('quit').disabled = mode !== 'desk' || lidShut || micro;
  $('vig').style.opacity = mode === 'desk' ? clamp((30 - S.dop) / 30, 0, 1) * 0.9 + (S.need.sleep < 15 ? 0.3 : 0) : 0;
  $('projects').textContent='✦  Projects ('+(1+S.pending.length)+')  ·  '+(S.buffs.some(b=>b.id==='focus'&&b.until>S.t)?'2× typing':'New idea ↗');
  updateShop();studioHUD();
}
function toast(html, opts = {}) {
  const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = html;
  if (opts.btns) { const row = document.createElement('div'); row.className = 'row'; opts.btns.forEach((b, i) => { const bt = document.createElement('button'); bt.textContent = b.t; if (i === 0) bt.className = 'pri'; bt.onclick = () => { b.f && b.f(); kill(); }; row.appendChild(bt); }); el.appendChild(row); }
  const box = $('toasts'); box.prepend(el); while (box.children.length > 4) box.lastChild.remove();
  let dead = false; const kill = () => { if (dead) return; dead = true; el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  setTimeout(kill, opts.ms || (opts.btns ? 12000 : 4800)); return el;
}
function toScreen(p) { if(isStudio())return {x:innerWidth*.53,y:innerHeight*.71,ok:true}; const v = p.clone().project(camera); return {x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight, ok: v.z < 1}; }
function pop(x, y, text, cls = '') { const fx = $('fx'); if (fx.children.length > 40) fx.firstChild.remove(); const el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = text; el.style.left = x + 'px'; el.style.top = y + 'px'; fx.appendChild(el); setTimeout(() => el.remove(), 950); }
const floaters = []; // {el, p}
function floatBtn(p, text, cls, onClick, life) { const el = document.createElement('button'); el.className = 'idea ' + cls; el.textContent = text; el.onclick = e => { e.stopPropagation(); onClick(); rm(); }; $('fx').appendChild(el); const f = {el, p, until: performance.now() + life * 1000, rm: null}; const rm = () => { el.remove(); const i = floaters.indexOf(f); if (i >= 0) floaters.splice(i, 1); }; f.rm = rm; floaters.push(f); return f; }
function clearFloaters(cls) { [...floaters].forEach(f => { if (!cls || f.el.classList.contains(cls)) f.rm(); }); }
function think(text, key) { if (window.cutaways?.active || narrOn) return; $('think').textContent = text; thoughtAt = S.t + 9; key ? playLine(key) : sayThought(text); }
function pickThought() {
  const n = S.need; let pool = THOUGHTS.gen;
  if (S.apps < 2) pool = THOUGHTS.start; else if (S.dop < 25) pool = THOUGHTS.dop; else if (n.sleep < 20) pool = THOUGHTS.sleep; else if (n.food < 20) pool = THOUGHTS.food; else if (n.social < 20) pool = THOUGHTS.social; else if (n.grass < 20) pool = THOUGHTS.grass; else if (S.apps > 25 && Math.random() < .5) pool = THOUGHTS.late;
  think(pick(pool));
}
function modal(html) { clearArcade();$('card').scrollTop=0; $('card').innerHTML = html; $('ov').classList.add('on'); }
function closeModal() { clearArcade();$('card').innerHTML=''; $('ov').classList.remove('cover'); $('ov').classList.remove('on'); }
const modalOn = () => director.active||$('ov').classList.contains('on');

// Each unfinished app keeps the budget it had when Dev started it.
const pitches = [
 ['Sleep, the App','It’s a black screen. It costs $9 a month. It’s the only thing that has ever worked.'],
 ['Tab Dad','A tiny dad walks across my browser closing tabs and asking if I’m paying to heat the whole internet.'],
 ['Uber for Excuses','A guy in a Prius drives to my boss and explains why I’m late. Surge pricing on Mondays.'],
 ['Rent-a-Mom','Someone asks if you’ve eaten. $4.99. The disappointed sigh is an in-app purchase.'],
 ['Snooze Court','Before the alarm shuts off, I have to convince a jury of twelve well-rested people that I deserve five more minutes.'],
 ['Ghost My Group Chat','An AI that replies “haha so true” to everything so my friends think I’m still alive.'],
 ['Is It Agentic?','Point your camera at anything. It says yes. Already raised $40 million.'],
 ['LinkedIn for Dogs','Fetch: expert. Ball: expert. “Open to treats.” Already has more connections than me.'],
 ['Fridge Witness','Films every time I open the fridge and plays it back as a documentary about a man who believes cheese regenerates.'],
 ['Pigeon Prime','Same-day delivery by pigeon. Your package arrives. Sometimes it’s even your package.'],
 ['Commit Therapy','Rewrites my commit messages from “fix” to “I am doing my best and that is enough.”'],
 ['Tariff on Bugs','Every bug now costs 145% more to exist. The bugs are negotiating. The bugs are winning.'],
 ['DoorDash My Own Fridge','Orders my leftovers from my own kitchen. Leo still delivers them. He has questions.'],
 ['Plant Custody','A shared-custody app for houseplants. Jules gets weekends. The fern has a lawyer.'],
 ['Reply-All Shield','Detects “Reply All” and gently takes the mouse out of my hand like a lifeguard.'],
 ['MomOS','Replaces every error message with “Did you eat?” Honestly, that fixes more bugs than Claude does.'],
 ['One More Build','A game about a guy who keeps making apps instead of finishing his game. Claude, ChatGPT and Antigravity are all building it. Separately. Hang on. Who’s typing?']
];
const aside = ['I’ll just buy the domain. And the .ai. And the memecoin.','The logo came to me fully formed. Gold. Very large letters.','Claude can finish both by yesterday.','I wrote a CLAUDE.md. That counts as a plan.','This one needs a cinematic universe.','I need another agent. Or a twin.'];
let closeShot=false,wide=false;
function currentCost(){return S.budget || shipCost(S.apps)}
function snapshot(){return {elapsed:S.elapsed,domain:S.activeDomain,parked:S.t,name:S.building, progress:S.progress, budget:currentCost()}}
function resumeProject(p){S.elapsed=p.elapsed||0;S.activeDomain=p.domain||0;S.building=p.name;S.progress=p.progress;S.budget=p.budget;screenDirty=true}
function nextProject(){
 const extra=S.progress;
 const i=S.pending.findIndex(p=>!p.worker);
 if(i>=0){resumeProject(S.pending.splice(i,1)[0]); S.progress+=extra}
 else {S.budget=0;S.activeDomain=0;S.elapsed=0; S.building=genName()}
}
function leaveBoard(line){
 closeModal();canvas.focus();updateHud();save();if(line)think(line);
}
function board(){
 if(mode!=='desk'||micro||lidShut||modalOn())return;
 const [title,copy]=pitches[S.pitch%pitches.length];
 let revision=1+Math.floor(S.pitch/pitches.length);
 const taken=new Set([S.building,...S.pending.map(p=>p.name),...S.graves.map(p=>p.name),...S.meta.map(p=>p.n)]);
 while(taken.has(revision>1?title+' v'+revision:title))revision++;
 const name=revision>1?title+' v'+revision:title;
 const list=[snapshot(),...S.pending];
 modal(`<div class="eyebrow">✦ &nbsp; DEV’S BRAIN &nbsp; / &nbsp; ${fmtClock()}</div>
 <h2>${S.pitch?'Okay, hear me out.':'Wait. What if…'}</h2>
 <div class="pitch"><strong>${esc(name)}</strong><p>${esc(copy)}</p></div>
 <div class="row"><button id="pivot" class="pri">Build it · $12 ↗</button><button id="focus">Stay focused · 2× keys</button></div>
 <p class="hint">Every app builds in parallel. A new domain costs $12 and assigns a free clone slot to the app you leave. Focus doubles typing for 12 seconds.</p>
 <div class="eyebrow">${list.length} OPEN &nbsp; / &nbsp; ${S.pivots} DETOURS</div>
 <div class="row"><button id="crewFromBoard">Multiverse</button><button id="graveFromBoard">Graveyard · ${S.graves.length}</button></div>
 ${list.map((p,i)=>`<button class="liveRow" data-slot="${i}" ${i?'':'disabled'}><span>${esc(p.name)}<small>${i?(p.worker?esc(p.worker)+' · 2%/s':'Background · 0.2%/s · archives in '+Math.max(0,Math.ceil(90-S.t+(p.parked??S.t)))+'s'):'Foreground · typing'}</small></span> <b>${marker(p)}</b><i style="width:${marker(p)}"></i></button>`).join('')}
 <button id="back">Back to coding</button>`);
 const advance=()=>{S.pitch++;S.nextPitch=S.clicks+Math.max(13,43-S.pending.length*2)+Math.floor(Math.random()*8)};
 $('pivot').onclick=()=>{cutaways.queue('r09');
   const parked=snapshot();parked.worker=nextDev();S.pending.unshift(parked);charge('Domains',1200);resumeProject({name,domain:1200,progress:0,budget:shipCost(S.apps)});
   S.pivots++;S.dop=Math.min(100,S.dop+20);advance();sfxShip();burst(laptopWorld());
   leaveBoard(S.pending.length===8?'My side project has a side project.':pick(aside));
 };
 $('focus').onclick=()=>{
   if(S.clicks>=S.focusReady){addBuff({id:'focus',c:2,dur:12});S.focusReady=S.clicks+15}
   advance();S.resisted++;leaveBoard('I wrote it down. On the back of another idea.');
 };
 // Keep every unfinished project accessible from the scrollable board.
 if(S.clicks<S.focusReady){$('focus').disabled=true;$('focus').textContent='Focus in '+(S.focusReady-S.clicks)+' keys'}
 $('card').querySelectorAll('[data-slot]:enabled').forEach(btn=>btn.onclick=()=>{
   const i=Number(btn.dataset.slot)-1, old=S.pending[i];S.pending[i]=snapshot();S.pending[i].worker=old.worker||null;resumeProject(old);
   leaveBoard('Oh wow. Who wrote this? Oh. Claude. I approved it, though.');
 });
 $('back').onclick=()=>leaveBoard();$('crewFromBoard').onclick=crew;$('graveFromBoard').onclick=()=>yard();
}
$('projects').onclick=board;

// This view uses the same live studio, model, light rig and facial controls as gameplay.
let portraitMode=null
function inspectDev(){
 const previous=viewpoint;viewpoint=0
 const moods=['Inspiration','Hyperfocus','Double take','All-nighter','Overdraft']
 portraitMode={mood:0,angle:0,zoom:0}
 modal('<div id="devCam"><div class="camLine"><button id="camPrev" aria-label="Previous expression">‹</button><strong id="camMood"></strong><button id="camNext" aria-label="Next expression">›</button><button id="camExit" class="pri">Back to game</button></div><div class="camLine"><label>Orbit <input id="camYaw" type="range" min="-36" max="51" value="0"></label><label>Zoom <input id="camZoom" type="range" min="0" max="100" value="0"></label></div></div>')
 function set(delta){portraitMode.mood=(portraitMode.mood+delta+moods.length)%moods.length;$('camMood').textContent=moods[portraitMode.mood]}
 $('camNext').onclick=()=>set(1);$('camPrev').onclick=()=>set(-1);set(0)
 $('camYaw').oninput=e=>portraitMode.angle=e.target.value*Math.PI/180
 $('camZoom').oninput=e=>portraitMode.zoom=e.target.value/100
 $('camExit').onclick=()=>{portraitMode=null;chooseView(previous);closeModal();canvas.focus()}
}

let viewpoint=0;
function isStudio(){return mode==='desk' && viewpoint===0}
function chooseView(i){
 viewpoint=i;wide=i===1;closeShot=false;camSnap=true;
 $('angle').textContent=['Room view','Desk cam','Studio cam'][i];hideTip();canvas.focus();
}
$('angle').textContent='Room view';
$('angle').onclick=()=>chooseView((viewpoint+1)%3);
// Front camera. All character and foreground elements are real-time meshes.
function makeStudio(model){
 const stage=new THREE.Scene(), lens=new THREE.PerspectiveCamera(34,1,.05,60);
 stage.environment=scene.environment;
 const group=(p,x=0,y=0,z=0)=>{let q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q};
 const sphere=new THREE.SphereGeometry(1,36,26);
 function oval(p,m,x,y,z,a,b,c){const q=mesh(sphere,m,x,y,z,p,false);q.scale.set(a,b,c);return q}
 function stroke(p,m,r,...pts){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>V3(...v))),20,r,10),m,0,0,0,p,false)}
 function ring(p,m,x,y,z,r,d){return mesh(new THREE.TorusGeometry(r,d,12,64),m,x,y,z,p,false)}
 const light=(c,n,x,y,z)=>{const l=new THREE.PointLight(c,n,14,2);l.position.set(x,y,z);stage.add(l);return l};
 stage.add(new THREE.HemisphereLight(0xffe6f4,0x7544bb,.5));
 light(0xffa237,85,1.84,4.93,-.85);light(0x8147ff,32,-2.8,2.7,-.8);
 const key=new THREE.SpotLight(0xffd5ad,39,12,.83,.72,2)
 key.position.set(2.71,4.91,3.83);key.target.position.set(-.31,2.39,.3)
 key.castShadow=HQ;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00032;key.shadow.normalBias=.008;key.shadow.camera.near=.8;key.shadow.camera.far=10;stage.add(key,key.target)
 light(0xffb995,4.1,-1.2,3.2,3.8);const blue=light(0x10dfff,4,.663,1.51,1.696);
 const studioBackdrop=ctex(1100,770,(g,w,h)=>{
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#18112e');bg.addColorStop(.45,'#32205b');bg.addColorStop(1,'#091529');g.fillStyle=bg;g.fillRect(0,0,w,h)
  for(const [x,y,r,c] of [[830,128,390,'#dd6e30'],[168,523,485,'#643ad7'],[677,719,299,'#157b9c']]){
   const halo=g.createRadialGradient(x,y,0,x,y,r);halo.addColorStop(0,c+'9a');halo.addColorStop(1,c+'00');g.fillStyle=halo;g.fillRect(0,0,w,h)
  }
  g.filter='blur(7px)'
  for(let n=0;n<48;n++){g.fillStyle=['#ffad621f','#9988ff1e','#37def918'][n%3];g.beginPath();g.arc((n*432)%w,(n*n*31)%h,6+n%41,0,Math.PI*2);g.fill()}
 })
 const wallTex=new THREE.TextureLoader().load(window.roomPlate||'lair.webp');
 wallTex.colorSpace=THREE.SRGBColorSpace;
 const wall=mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:wallTex,color:0x776c90}),0,2.2,-4,stage,false);
 wall.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map,vMapUv,1.48);')}
 const frames=M(0x17111f,{metalness:.32,roughness:.19});
 model.traverse(q=>{if(q.isMesh){q.material.envMapIntensity=.24;q.material.side=THREE.DoubleSide;q.castShadow=q.receiveShadow=true}});
 const body=group(stage,-.37,0,0);body.add(model);
 const find=(parent,name)=>{
   const part=parent.getObjectByName(name);
   if(!part)throw Error('Missing character pivot '+name);
   return part;
 };
 const head=find(model,'Head'), grin=find(head,'Grin');
 const pair=(parent,stem)=>['L','R'].map(side=>find(parent,stem+side));
 const arms=pair(model,'Arm'),hands=pair(model,'Hand'),eyes=pair(head,'Eye'),brows=pair(head,'Brow'),gaze=pair(head,'Gaze');
 const fingers=['L','R'].flatMap(side=>Array.from({length:4},(_,i)=>find(model,'Finger'+side+i)));
 const alt=group(D.headG);alt.rotation.y=Math.PI;alt.scale.setScalar(.264);
 for(const child of D.headG.children)if(child!==alt)child.visible=false;
 // One shared alpha atlas for the short coils and flyaways. Surface normals follow the clump.
 function groom(root){
  let state=837;const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const tufts=ctex(512,512,(ctx,w,h)=>{
   ctx.lineCap='round'
   for(let i=0;i<329;i++){
    const a=rnd()*6.283,r=rnd()**.59*185,f=3+rnd()*3,phase=rnd()*6.28,x=Math.cos(a)*r+256,y=Math.sin(a)*r+256
    ctx.lineWidth=.95+rnd()*3.1
    ctx.strokeStyle=['#58332a','#281724','#251822','#352125','#38232a','#1b141a'][i%6]
    ctx.beginPath()
    for(let j=0;j<=46;j++){
     const t=j/46,th=phase+t*f*3.14,rad=12+7*Math.sin(t*4+a)
     ctx.lineTo(x+rad*Math.cos(th)+57*(t-.5)*Math.cos(phase),y+rad*Math.sin(th)+57*(t-.5)*Math.sin(phase))
    }
    ctx.stroke()
   }
  })
  const pos=[],normal=[],coords=[],indices=[]
  const V=THREE.Vector3
  function card(p,n,s,r){
   const right=new V(0,1,0).cross(n).normalize().applyAxisAngle(n,r),up=n.clone().cross(right)
   const start=pos.length/3
   for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const v=p.clone().addScaledVector(right,a*s).addScaledVector(up,b*s)
    pos.push(...v.toArray());normal.push(...n.clone().addScaledVector(right,.53*a).addScaledVector(up,.53*b).normalize().toArray());coords.push((a+1)*.5,(b+1)*.5)
   }
   indices.push(start,start+1,start+2,start+2,start+1,start+3)
  }
  // Anchor fine fibres to the sculpted clumps. A shared layout keeps the hairline clean.
  const coils=JSON.parse(root.userData.coilCenters||'[]')
  for(const [x,y,z,size] of coils){
   const center=new V(x,y,z)
   for(let i=0;i<(HQ?31:15);i++){
    const t=i*2.39996+x*3.5,h=2*(i+.5)/(HQ?31:15)-1,r=Math.sqrt(1-h*h)
    const b=new V(Math.cos(t)*r,h,Math.sin(t)*r)
    const anchor=center.clone().addScaledVector(b,size*(.992+.104*rnd()))
    if(anchor.y<.68&&anchor.z>.37)continue
    card(anchor,b,size*(.51+.214*rnd()),rnd()*6.28)
   }
  }
  const geo=new THREE.BufferGeometry()
  geo.setIndex(indices)
  for(const [k,array,width] of [['position',pos,3],['normal',normal,3],['uv',coords,2]])geo.setAttribute(k,new THREE.Float32BufferAttribute(array,width))
  const fiber=new THREE.MeshStandardMaterial({map:tufts,side:THREE.DoubleSide,alphaTest:.22,roughness:.92,envMapIntensity:.22,alphaToCoverage:true})
  fiber.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
    outgoingLight+=mix(vec3(.135,.035,.43),vec3(.98,.289,.029),smoothstep(-.3,.3,normal.x))*edge*(.12+.46*max(0.,normal.y))*.48;
    #include <opaque_fragment>`)}
  const hair=new THREE.Mesh(geo,fiber);hair.name='Coil tips';hair.receiveShadow=true;root.add(hair)
 }
 groom(head)
 const face=head.clone();face.position.set(0,0,0);alt.add(face);
 const otherEyes=pair(face,'Eye'),otherBrows=pair(face,'Brow');
 // Use object coordinates for the weave so the material follows the garment.
 const shaded=new Set()
 model.traverse(q=>{
  const m=q.material;if(!m||shaded.has(m))return;shaded.add(m)
  const wool=/knit|Piping/.test(m.name),curl=/Espresso/.test(m.name),skin=/Chestnut/.test(m.name)
  if(!wool&&!curl&&!skin)return
  m.customProgramCacheKey=()=>wool?'fleece':curl?'twists':'skin'
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 loom;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloom=position;')
   s.fragmentShader='varying vec3 loom;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float grain=fract(52.982*fract(dot(floor(loom*173.),vec3(.06711,.00584,.0231))));
    vec3 threadPos=loom*vec3(316.,307.,348.);
    float spun=sin(threadPos.x+threadPos.z*.39+sin(threadPos.y*1.33))*cos(threadPos.z+threadPos.y*.72);
    float weave=sin(loom.y*375.+sin(loom.x*330.))*cos(loom.z*327.+loom.x*238.);
    diffuseColor.rgb *= ${wool?'0.837 + grain*.269 + weave*.16 + .136*spun':curl?'0.68+grain*.64':'0.98+grain*.04'};`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 tangentNoise=vec3(spun,grain-.5,weave);
    normal=normalize(normal+tangentNoise*${wool?'.136':curl?'.24':'.024'});`)
   .replace('#include <opaque_fragment>',`
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.25);
    vec3 rimLight=mix(vec3(.31,.075,.78),vec3(1.,.38,.074),smoothstep(-.5,.5,normal.x));
    outgoingLight+=rimLight*edge*${curl?'(.055+.115*grain)':wool?'.21':'.097'}*max(.12,normal.y+.52);
    #include <opaque_fragment>`)
  }
 })
 const lips=[],temples=group(head);temples.name='Spectacles'
 for(const q of ['Midnight_frames']){const mesh=head.getObjectByName(q);if(mesh)temples.add(mesh)}
 for(const side of [-1,1]){
   const reflection=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{phase:{value:0}},
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 st;uniform float phase;void main(){
     float y=st.y-.09*st.x+phase;float line=step(.072,fract(y*13.));
     float screen=(1.-smoothstep(.234,.253,y))*smoothstep(.012,.09,y);
     float streak=.25*pow(max(0.,1.-abs(st.x+st.y*.48-.46)*22.),2.);
     gl_FragColor=vec4(.065,.886,1.,.012+streak+screen*(.194+.239*line)+.28*(1.-smoothstep(.0,.018,abs(y-.239))));
    }`})
   const pane=new THREE.Mesh(new THREE.CircleGeometry(.27,56),reflection)
   pane.position.set(side*.357,.058,.936);pane.rotation.y=side*.159;temples.add(pane)
 }
 const spareFrames=face.getObjectByName('Midnight_frames')
 if(spareFrames)spareFrames.removeFromParent()
 face.add(temples.clone())
 const wristTips=['L','R'].flatMap(s=>Array.from({length:4},(_,n)=>find(model,'Distal'+s+n)))
 const elb=find(model,'ShoulderR'),coat=find(model,'Hoodie'),embroidery=find(model,'Studio_varsity')
 for(const g of [model,face]){
  g.traverse(q=>{if(q.morphTargetDictionary?.Focus!==undefined)lips.push(q)})
  for(const e of pair(g,'Eye')){e.scale.x=.91;e.scale.z=.94;const iris=e.children.find(n=>n.name.startsWith('Gaze'));iris.scale.set(.625,.641,.72)}
 }
 // Full Blender upper body follows the room's seated, standing and sleeping rig.
 const second=model.clone(),secondary=group(D.pose)
 secondary.rotation.y=Math.PI;secondary.scale.setScalar(.35);secondary.add(second)
 for(const c of D.pose.children)c.visible=[secondary,D.lL,D.lR].includes(c)
 const otherHead=find(second,'Head')
 otherHead.parent.remove(otherHead)
 face.position.set(0,2.61,0);face.scale.set(.89,.945,.915)
 face.parent.remove(face);find(second,'Dev').add(face)
 const secondArms=pair(second,'Arm')
 const secondTips=['L','R'].flatMap(s=>Array.from({length:4},(_,n)=>find(second,'Distal'+s+n)))
 secondTips.forEach(q=>q.rotation.x=.71)
 second.traverse(q=>{if(/^Level/.test(q.name))q.visible=false})
 function roomAct(t){
  const seated=devPose==='sit',sleep=devPose==='lie'
  face.rotation.set(-D.headG.rotation.x,seated?.27+.12*Math.sin(t):0,D.headG.rotation.z)
  secondArms.forEach((q,n)=>{
   const s=n?1:-1
   q.rotation.set(seated?-.24+.094*Math.sin(21*t+n*Math.PI)*kick:sleep?.71:1.24,seated?-s*.53:.12*s,0)
   q.position.y=seated?1.246:.654;q.position.z=seated?.79:.61;q.scale.z=seated?1.18:.8
  })
 }

 let idea=1,typing=0,slump=0,surprise=0,lastPivots=0,lastBad=0,lastRest=0
 const oak=ctex(1024,512,g=>{
  g.fillStyle='#9d5442';g.fillRect(0,0,1024,512);
  for(let i=0;i<1900;i++){g.fillStyle=i%2?'#3d0e1616':'#ec985319';g.fillRect(rand(-400,1024),rand(0,512),rand(30,600),rand(.5,2))}
 });
 box(14,.18,4,M(0xffffff,{map:oak}),0,.29,1.36,stage);
 function contact(x,z,w,d){
  const q=mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:softDot(),color:0x250e23,transparent:true,opacity:.96,depthWrite:false}),x,.385,z,stage,false);q.rotation.x=-Math.PI/2;
 }
 contact(0,1.2,6,3);contact(-1.98,1.91,1.15,.68);
 const pc=group(stage,.805,.405,1.69);pc.rotation.y=.343;pc.scale.set(.88,.719,.95);
 const alloy=M(0x52465d,{metalness:.53,roughness:.35});
 rbox(2.65,.092,1.44,.046,alloy,0,.051,0,pc);
 const keys3=new THREE.InstancedMesh(new RoundedBoxGeometry(.143,.04,.133,2,.014),frames,75);
 pc.add(keys3);
 for(let j=0;j<75;j++)keys3.setMatrixAt(j,new THREE.Matrix4().makeTranslation((j%15-7)*.161,.113,Math.floor(j/15)*.154-.197));
 const lid3=group(pc,0,.089,.67);lid3.rotation.x=.22;
 rbox(2.67,1.56,.088,.044,alloy,0,.78,0,lid3);
 rbox(2.51,1.4,.012,.006,GLOW(0x4fcaff),0,.78,-.047,lid3);
 const decal=ctex(1024,600,g=>{
  g.textAlign='center';g.textBaseline='middle';
  g.shadowBlur=32;g.fillStyle=g.shadowColor='#3dffff';g.font='bold 170px monospace';g.fillText('</>',512,310);
  g.shadowBlur=0;
  for(const [x,y,symbol,color,a] of [[130,138,'★','#ff4268',-.31],[810,138,'♫','#824aff',.26],[240,460,'⚡','#ffa318',.32],[894,413,'42','#10b3a0',-.34],[353,100,'XR','#458bff',.21]]){
   g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color;g.strokeStyle='white';g.lineWidth=9;
   g.beginPath();g.roundRect(-64,-64,128,128,28);g.fill();g.stroke();g.fillStyle='white';g.font='bold 77px sans-serif';g.fillText(symbol,0,6);g.restore()
  }
 });
 mesh(new THREE.PlaneGeometry(2.59,1.5),new THREE.MeshBasicMaterial({transparent:true,map:decal,color:new THREE.Color(1.6,1.6,1.6)}),0,.78,.049,lid3,false);
 glow(0x00ffff,1.2,lid3,0,.78,.055,.24);
 const cans=[];
 for(let i=0;i<5;i++){
  const can=group(stage, -1.82-i*.26,.39,1.86-i*.43);cans.push(can);
  const red=M(i%2?0x4641c9:0xec1b42,{metalness:.38,roughness:.31});
  cyl(.202,.202,.63,red,0,.356,0,can,36);
  for(let y of [.052,.66]){
   cyl(.18,.197,.067,red,0,y,0,can);
   ring(can,alu,0,y+(y>.1?.04:-.04),0,.169,.018).rotation.x=Math.PI/2;
  }
  cyl(.17,.17,.02,alu,0,.7,0,can);
  stroke(can,GLOW(0xffb622),.03,[.055,.58,.199],[-.061,.353,.201],[.054,.369,.201],[-.05,.148,.201]);
 }
 const notes=[];
 for(let i=0;i<8;i++){
  const paper=mesh(new THREE.DodecahedronGeometry(.125,0),M(0xffdfc2,{flatShading:true}),-1.9-i*.21,.527,.99+.7*Math.sin(i*3.9),stage,false);paper.rotation.set(i,i*.7,2);notes.push(paper)
 }
 for(let i=0;i<5;i++){
  const q=box(.58,.022,.49,M([0xffd441,0xfd5480,0xffc94d][i%3]),-1.37,.41+i*.024,2.36,stage);q.rotation.y=-.22+i*.048;
 }
 const pizza=[];
 for(let i=0;i<6;i++){
  const tray=group(stage,2.63,.41+.215*i,1.21);pizza.push(tray);tray.rotation.y=.29*Math.cos(i*4);
  rbox(1.6,.19,1.35,.023,M(0xe8b177),0,.096,0,tray);
  box(1.62,.043,1.37,M(0xca263c),0,.19,0,tray);
  for(let j=0;j<9;j++)box(.08,.08,.009,M(0xbd2327),-.724+j*.18,.058+j%2*.068,.679,tray,false);
 }
 const bulb=group(stage,1.39,3.56,.26),gold=GLOW(new THREE.Color(3,1.5,.19));
 const amber=new THREE.MeshBasicMaterial({color:0xffac16,transparent:true,opacity:.37,depthWrite:false})
 oval(bulb,amber,0,0,0,.201,.223,.2);cyl(.147,.097,.155,amber,0,-.197,0,bulb)
 ring(bulb,gold,0,0,.021,.21,.012)
 stroke(bulb,gold,.011,[-.049,-.218,.063],[-.089,.033,.065],[-.036,.012,.08],[0,.072,.078],[.035,.012,.08],[.09,.04,.08],[.052,-.22,.064])
 for(let n=0;n<3;n++)ring(bulb,gold,0,-.22-n*.051,0,.113,.009).rotation.x=Math.PI/2;
 for(let i=0;i<3;i++)cyl(.102,.099,.037,alloy,0,-.283-i*.045,0,bulb);
 for(let i=0;i<9;i++){const a=i*Math.PI*.25;if(i===6||i===8)continue;oval(bulb,gold,.38*Math.cos(a),.38*Math.sin(a),0,.018,.068,.018).rotation.z=a-Math.PI/2}
 glow(0xffae29,1.47,bulb,0,0,.03,.64);
 const sparks=light(0xff990b,1,1.39,3.56,.5);
 const badges=[];
 for(let j=0;j<32;j++){
  const tile=group(stage);badges.push(tile);
  const c=[0x1ac798,0xff3368,0x5a60fa,0xf49912,0x9743fa,0x22acff][j%6];
  rbox(.42,.42,.122,.061,M(c,{roughness:.28,emissive:c,emissiveIntensity:.2}),0,0,0,tile);
  const map=ctex(128,128,g=>{g.font='bold 89px sans-serif';g.fillStyle='white';g.textAlign='center';g.fillText(['✓','♫','✉','★','∞','?'][j],64,95)});
  mesh(new THREE.PlaneGeometry(.39,.39),new THREE.MeshBasicMaterial({map,transparent:true}),0,0,.063,tile,false);
 }
 // Reverse angle: hang matching pieces of the studio art on the room walls.
 function posterPanel(u,v,w,h,x,y,z,width,left=false){
  const print=wallTex.clone();
  print.repeat.set(w/1672,h/941);print.offset.set(u/1672,1-(v+h)/941);
  print.needsUpdate=true;
  const q=mesh(new THREE.PlaneGeometry(width,width*h/w),new THREE.MeshBasicMaterial({map:print,color:0xb6a6ba}),x,y,z,walls,false);
  q.rotation.y=left?Math.PI/2:0;
  return q;
 }
 poster.visible=false;poster2.visible=false;
 posterPanel(312,71,352,518,-4.974,2.14,-1.15,1.98,true);
 posterPanel(973,66,223,259,-4.974,2.29,.69,1.34,true).rotateZ(-.05);
 posterPanel(1198,59,233,236,-4.974,2.01,2.25,1.33,true).rotateZ(.09);
 posterPanel(532,69,190,240,-.56,2.43,-4.87,.95).rotation.z=.13;
 posterPanel(967,337,120,200,3.97,2.47,-4.85,.84).rotation.z=-.11;
 posterPanel(24,56,221,675,-4.96,1.54,3.79,1.03,true);
 const station=group(room,-4.33,0,.47);
 rbox(1.17,.091,3.64,.04,deskM,0,.97,0,station);
 for(const d of [-1,1]){
  box(.86,1,.085,frames,0,.49,d*1.66,station);
  for(let k=0;k<2;k++){
   const screenG=group(station,-.24,1.48+k*.72,d*.683);
   screenG.rotation.y=Math.PI/2+d*.16;
   rbox(1.326,.711,.084,.035,frames,0,0,0,screenG);
   const tx=wallTex.clone();
   tx.repeat.set(.086,.101);tx.offset.set(d<0?.718:.803,k?.535:.412);tx.needsUpdate=true;
   mesh(new THREE.PlaneGeometry(1.266,.659),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(1.4,1.4,1.6)}),0,0,.049,screenG,false);
  }
 }
 rbox(.74,.84,.52,.053,frames,0,.439,1.07,station);
 for(let i=0;i<3;i++){const fan=ring(station,i%2?neon:rose,.38,.186+i*.253,1.07,.102,.016);fan.rotation.y=Math.PI/2}
 box(.38,.045,.944,frames,.27,1.05,0,station);
 for(let j=0;j<6;j++)box(.021,.01,.89,j%2?rose:neon,.13+j*.052,1.074,0,station);
 for(let i=0;i<7;i++){
  const tray=pizza[i%6].clone();room.add(tray);tray.scale.setScalar(.51);tray.position.set(-3.48,.11*i,-1.46);tray.rotation.y=Math.sin(i*7)*.24
 }
 for(let i=0;i<11;i++){
  const trash=notes[i%8].clone();room.add(trash);trash.scale.setScalar(.66);trash.position.set(-2.71+Math.sin(4*i)*1.17,.078,-1.04+Math.cos(i*3)*.84);
 }
 for(let j=0;j<4;j++){
  const tin=cans[j].clone();station.add(tin);tin.scale.setScalar(.41);tin.position.set(.21,1.015,-1.31+j*.21);
 }
 const aura=new THREE.PointLight(0x644bff,4,3.8);aura.position.set(.5,1.51,.15);station.add(aura);
 const motes=new THREE.BufferGeometry(),arr=new Float32Array(240*3);
 for(let j=0;j<arr.length;j+=3){arr[j]=rand(-5,5);arr[j+1]=rand(.1,5);arr[j+2]=rand(-2,2)}
 motes.setAttribute('position',new THREE.BufferAttribute(arr,3));
 const dust3=new THREE.Points(motes,new THREE.PointsMaterial({size:.047,color:0xffbd63,transparent:true,opacity:.8,map:softDot(),depthWrite:false,blending:THREE.AdditiveBlending}));
 stage.add(dust3);
 // Equipment, companion, orbiting ideas and the night shift.
 const variantParts=[],whites=new Set(),hairPieces=[];
 for(const rig of [model,face]){
  rig.traverse(q=>{
   if(/^Level[1-4]/.test(q.name))variantParts.push(q);
   if(q.material?.name==='Sclera')whites.add(q.material);
   if(q.name==='Twist_out')hairPieces.push(q)
  })
 }
 const metal=M(0x392657,{metalness:.46,roughness:.28}),glass=M(0x0b1022,{metalness:.32,roughness:.18}),mint=GLOW(new THREE.Color(.17,2,1.5)),opal=M(0xe9ddff);
 const bot=group(stage);bot.name='PIP';
 rbox(.66,.502,.4,.17,opal,0,0,0,bot);
 rbox(.569,.365,.181,.082,glass,0,.011,.146,bot);
 const leds=[];
 for(const s of [-1,1]){
  oval(bot,metal,.326*s,0,.008,.095,.126,.121);
  leds.push(oval(bot,mint,s*.112,.055,.244,.031,.065,.021));
  oval(bot,opal,s*.339,-.218,.036,.061,.099,.066).rotation.z=s*.4;
 }
 const voiceBar=oval(bot,mint,0,-.066,.239,.064,.013,.017);
 stroke(bot,metal,.016,[0,.23,0],[.034,.321,0],[.09,.361,0]);
 oval(bot,gold,.09,.361,0,.05,.05,.05);
 glow(0x38fff7,.92,bot,0,-.31,0,.36);
 const life=group(stage,-2.39,.38,.44);
 cyl(.213,.16,.342,M(0xde592e),0,.175,0,life);
 const sprouts=[];
 for(let j=0;j<9;j++){
  const leaf=group(life,0,.335,0);leaf.rotation.y=j*2.4;
  oval(leaf,M(j%2?0x62ce64:0x23a06d),.055,.219,0,.121,.313,.036);sprouts.push(leaf)
 }
 const laundry=[];
 for(let j=0;j<7;j++){
  const shirt=group(stage,-2.39,.496+j*.167,1.08);
  const fabric=M([0xc44c83,0x4b9cb2,0xf5ba59,0x9c66cb][j%4]);
  rbox(.79,.2,.71,.091,fabric,0,0,0,shirt);rbox(.44,.093,.32,.045,fabric,.11,.115,.066,shirt);shirt.rotation.y=j*1.2;laundry.push(shirt)
 }
 const roach=group(stage),shell=M(0x7d351b,{roughness:.2});
 oval(roach,shell,0,.096,0,.103,.091,.215);
 oval(roach,glass,0,.108,.169,.114,.093,.1);
 for(const sd of [-1,1]){
  for(let j=0;j<3;j++)stroke(roach,shell,.012,[0,.06,j*.09-.096],[sd*.138,.077,j*.114-.126],[sd*.175,0,j*.17-.198]);
  stroke(roach,metal,.006,[sd*.054,.156,.184],[sd*.094,.276,.225],[sd*.171,.294,.257]);
  oval(roach,mint,sd*.041,.134,.264,.022,.013,.012)
 }
 const visor=rbox(.236,.098,.064,.025,glass,0,.13,.223,roach);
 const monitors3=[];
 for(let j=0;j<4;j++){
  const scr=group(stage,(j%2?1:-1)*(2.54-.18*Math.floor(j/2)),1.25+Math.floor(j/2)*.89,-.52);
  scr.rotation.y=j%2?-.41:.41;
  rbox(1.45,.834,.086,.043,glass,0,0,0,scr);
  const tex=ctex(384,208,c=>{
   c.fillStyle='#131532';c.fillRect(0,0,384,208);
   for(let l=0;l<14;l++){c.fillStyle=['#65f5ce','#e466be','#8182fd','#e4c670'][l%4];c.fillRect(21+l%4*14,12+13*l,rand(61,253),6)}
  });
  mesh(new THREE.PlaneGeometry(1.351,.736),new THREE.MeshBasicMaterial({map:tex}),0,0,.047,scr,false);
  const scan=box(1.34,.012,.009,mint,0,0,.062,scr,false);monitors3.push({scr,scan})
 }
 const bots=[],smallBall=new THREE.SphereGeometry(1,10,7);
 function forkDev(j){
  const who=group(stage),coat=M(new THREE.Color().setHSL((j*.27+.5)%1,.81,.58)),complexion=M(0xa5522d),fuzz=M(0x25152a);
  function bead(p,m,x,y,z,w,h,d){let q=mesh(smallBall,m,x,y,z,p,false);q.scale.set(w,h,d);return q}
  const skull=group(who,0,.35,0);
  bead(who,coat,0,.12,0,.19,.19,.12);bead(skull,complexion,0,0,0,.185,.19,.171);
  for(let k=0;k<6;k++)bead(skull,fuzz,.127*Math.cos(k),.155+.05*Math.sin(k*7),.115*Math.sin(k),.113,.11,.104);
  for(const s of [-1,1]){
   bead(skull,glass,s*.081,0,.157,.085,.078,.036);bead(skull,mint,s*.08,0,.19,.026,.03,.016);
   bead(who,coat,.172*s,.124,.108,.049,.07,.117)
  }
  box(.4,.222,.042,metal,0,.116,.24,who,false);box(.115,.027,.009,mint,0,.12,.264,who,false);
  return {who,skull}
 }
 const orbitHits=[];
 function drawShift(t,dt){
  const phase=stageNow(),m=mess(),staff=interns();
  variantParts.forEach(part=>part.visible=phase>=Number(part.name[5]));
  whites.forEach(mat=>mat.color.setHex([0xfff5e5,0xffe5da,0xffc9bb,0xf99591,0x7cfbff][phase]));
  hairPieces.forEach(q=>q.scale.setScalar(1));
  if(!isStudio())return;
  const talk=pipTalking>t,skinny=lens.aspect<.85;
  bot.position.set((skinny?1.55:2.34)+.14*Math.sin(t*1.28),2.34+.17*Math.cos(t*1.6),.74);
  bot.rotation.set(.06,-.32+.22*Math.sin(t),.14*Math.cos(t*1.3));bot.scale.setScalar(talk?1.18:1);
  leds.forEach(q=>q.scale.y=(t%4.9)<.14?.008:talk?.078:.051);
  voiceBar.scale.y=talk?.028+.019*Math.sin(t*29):.009;
  sprouts.forEach((q,j)=>{q.rotation.z=-.25-.08*j-(1-S.need.grass/100)*1.57;q.children[0].material.color.setHSL(.062+S.need.grass*.0024,.67,.34)});
  laundry.forEach((q,j)=>q.visible=j<m);
  roach.scale.setScalar(1);bulb.position.x=1.39;roach.visible=m>=2;roach.position.set(-1.59+.35*Math.sin(t*1.63),.445,2.02+.19*Math.sin(t*2.6));roach.rotation.y=.8*Math.cos(t*1.72);
  visor.material=S.internHired?mint:glass;
  monitors3.forEach(({scr,scan},j)=>{scr.visible=j<owned('mon')+Math.floor(m/3);scan.position.y=.32*Math.sin(t*2+j);scr.position.y=1.25+Math.floor(j/2)*.89+(phase===4?.19*Math.cos(t+j):0)});
  while(bots.length<staff.length)bots.push(forkDev(bots.length));
  bots.forEach(({who,skull},j)=>{
   who.visible=j<staff.length;if(!who.visible)return;
   const dir=j%2?1:-1;who.position.set(dir*(1.55+.46*(Math.floor(j/2)%3)),1.31+.78*Math.floor(j/6)+.055*Math.sin(3*t+j),.78+.08*j);
   who.rotation.y=-dir*.31;skull.rotation.x=.19+.17*Math.sin(t*12+j);skull.rotation.z=.08*Math.cos(t*4+j)
  });
  orbitHits.length=0;
  const count=portraitMode?0:Math.min(badges.length,S.pending.length);
  badges.forEach((q,j)=>{
   q.visible=j<count;if(!q.visible)return;
   const name=S.pending[j].name,tex=q.children[1].material.map;
   if(q.userData.name!==name){
    q.userData.name=name;const c=tex.image.getContext('2d');c.clearRect(0,0,128,128);c.fillStyle='white';c.textAlign='center';c.font='bold 71px sans-serif';c.fillText(name[0],64,75);
    c.font='bold 22px sans-serif';c.fillText(name.slice(0,10),64,109,120);tex.needsUpdate=true
   }
   const a=t*(.29+.018*count)+j*6.283/count,r=(skinny?1.52:2.05)+.24*Math.cos(j*8);
   q.position.set(-.21+Math.cos(a)*r,3.03+Math.sin(a)*1.27+.171*Math.sin(j*5+t),-.5+.55*Math.cos(a*2));if(q.position.x>.38&&q.position.x<1.67&&q.position.y>3.02)q.position.x+=.89;
   q.rotation.set(.16*Math.sin(a),.25*Math.cos(a),.18*Math.sin(a*3));
   q.scale.setScalar((skinny?.76:.98)*(1.1-.014*count));
   orbitHits.push(q.children[0]);
  });
 }
  // Animated cutaway props share the studio lighting and perspective.
 const takeProps=group(stage),launchCard=group(takeProps),calendar=group(takeProps),bars=group(takeProps);
 const awardTexture=ctex(512,352,ctx=>{
  ctx.fillStyle='#210d4e';ctx.fillRect(0,0,512,352);ctx.textAlign='center';
  ctx.fillStyle='#99fbe9';ctx.font='bold 38px sans-serif';ctx.fillText('FIRST REVIEW',256,76);
  ctx.fillStyle='#ffc944';ctx.font='72px sans-serif';ctx.fillText('★★★★★',256,178);
  ctx.fillStyle='white';ctx.font='bold 38px sans-serif';ctx.fillText('“That’s my boy.”',256,253);
  ctx.font='26px sans-serif';ctx.fillText('Mom  ·  Verified installation',256,310)
 });
 function placard(parent,texture){
  rbox(1.87,1.32,.096,.047,plumBoard,0,0,0,parent);
  mesh(new THREE.PlaneGeometry(1.78,1.22),new THREE.MeshBasicMaterial({map:texture}),0,0,.052,parent,false);
 }
 const plumBoard=M(0x7742eb,{metalness:.35,roughness:.26});
 placard(launchCard,awardTexture);
 const pages=['MON','TUE','WED','THU'].map((d,i)=>ctex(512,352,ctx=>{
  ctx.fillStyle='#fffade';ctx.fillRect(0,0,512,352);ctx.fillStyle='#fb3857';ctx.fillRect(0,0,512,108);
  ctx.textAlign='center';ctx.font='bold 60px sans-serif';ctx.fillStyle='white';ctx.fillText(d,256,79);
  ctx.font='bold 193px sans-serif';ctx.fillStyle='#201438';ctx.fillText(11+i,256,298)
 }));
 placard(calendar,pages[0]);
 for(let i=0;i<16;i++){
  const item=box(.025,.023,1.68,i%2?mint:gold,0,0,0,bars,false);
  item.rotation.y=i*.3927;item.rotation.x=i*.21
 }
 function animateTake(t){
  takeProps.visible=!!shot;if(!shot)return;
  const a=shot.i,f=shot.t/4.6,b=shot.t>2.07,vertical=lens.aspect<1;
  launchCard.visible=a===0&&b;calendar.visible=a===3;bars.visible=a===4;
  launchCard.position.set(vertical?.34:1.25,1.83,1.36);launchCard.rotation.y=-.36;
  launchCard.scale.setScalar((vertical?.52:.72)*Math.min(1,(shot.t-2.07)*4));
  calendar.position.set(vertical?.36:1.16,2.27,1.28);
  calendar.scale.setScalar(vertical?.56:.87);calendar.rotation.y=-.3;
  calendar.children[1].material.map=pages[Math.min(3,Math.floor(shot.t*1.51))];
  calendar.rotation.x=b?0:Math.sin(shot.t*4.74)**6*1.48;
  bars.position.set(-.37,2.59,-.64);bars.scale.setScalar(2.9+f*2.8);bars.rotation.set(f*.71,t*.84,t*.32);
  if(a===2){
   roach.visible=true;roach.position.set(.71,1.992,1.83);
   roach.scale.setScalar(1.5+f*2.3);roach.rotation.y=Math.cos(shot.t*3)*.47
  }
  if(a===1){bulb.position.x=.98;bulb.scale.multiplyScalar(1+.33*Math.sin(shot.t*3));sparks.intensity+=3*f}
 }

 function pickStudio(x,y){
  if(!isStudio()||!safeDesk())return false;
  ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(ndc,lens);
  const hits=ray.intersectObjects([bot,...orbitHits,...bots.filter(b=>b.who.visible).map(b=>b.who)],true);
  if(!hits.length)return false;
  let o=hits[0].object;while(o.parent&&o.parent!==stage)o=o.parent;
  if(o===bot)assistant();else if(badges.includes(o)){const n=badges.indexOf(o)+1;board();const item=document.querySelector('[data-slot="'+n+'"]');if(item)item.focus()}else crew();
  return true
 }

 let celebration=0,prev=0,pan=0;
 function update(t,dt,blink){
  const active=isStudio();
  const pass=composer.passes[0];pass.scene=active?stage:scene;pass.camera=active?lens:camera;
  document.body.classList.toggle('studio',active);
  const worn=S.need.sleep<22;
  [...eyes,...otherEyes].forEach(q=>q.scale.y=blink?.045:worn?.62:1);
  [...brows,...otherBrows].forEach((q,i)=>q.rotation.z=(i%2?1:-1)*(worn?-.25:.11+.12*Math.sin(t*2)));
  drawShift(t,dt);if(!active){roomAct(t);return}
  const aspect=innerWidth/innerHeight;
  lens.aspect=aspect;lens.updateProjectionMatrix();
  pan=lerp(pan,pointer.x*.43,dt*3);
  const z=8.68*Math.max(1,.84/aspect);
  lens.position.set(pan,2.42+pointer.y*.18,z);
  lens.lookAt(-.02,2.19,0);
  const height=(z+4)*.694;
  wall.scale.set(height*Math.max(aspect,1.78),height*Math.max(1,aspect/1.78),1);
  if(prev!==S.apps){celebration=1;prev=S.apps}
  celebration=Math.max(0,celebration-dt*.76);
  const cheers=Math.sin(celebration*Math.PI),breath=Math.sin(t*2.1);
  const lerpTo=(x,y,s)=>x+(y-x)*(1-Math.exp(-dt*s))
  const portrait=portraitMode?.mood
  const exhausted=portraitMode?portrait===3:S.need.sleep<22,panic=portraitMode?portrait===4:balance()<0||S.dop<18||S.lookATM>S.t
  const clicked=kick>.04,activeFocus=portraitMode?portrait===1:S.buffs.some(b=>b.id==='focus'&&b.until>S.t)
  if(lastPivots!==S.pivots){lastPivots=S.pivots;lastRest=t;surprise=1}
  if(lastBad!==Number(panic)){lastBad=Number(panic);surprise=1}
  typing=lerpTo(typing,clicked?1:0,clicked?23:3.8)
  if(clicked)lastRest=-20
  slump=lerpTo(slump,micro?1:0,micro?4:8)
  surprise=Math.max(0,surprise-dt*.78)
  const laugh=cheers*(.55+.45*Math.cos(t*19)),sleepy=exhausted?.68:0
  if(portraitMode)surprise=portrait===2?.98:0;
  const wantIdea=portraitMode?portrait===0:(!exhausted&&!micro&&!activeFocus&&!panic&&typing<.08&&((t-lastRest<5.4)||t%16>13.2||cheers>.22))
  idea=lerpTo(idea,wantIdea?1:0,5.2)
  const jitter=(panic||S.pending.length>10)?Math.sin(56*t)*Math.max(0,Math.cos(t*3))**12:0
  const focus=Math.min(1,typing*.76+(activeFocus?.74:0))
  const blinkNow=blink||micro
  const watch=surprise>.52||S.lookATM>S.t?1:0
  const blinkEase=mode==="desk"&&!micro?THREE.MathUtils.smoothstep(Math.abs(t%3.7-.06),.018,.109):blinkNow?0:1;const squint=.035+blinkEase*(.895-.19*focus-.33*sleepy-.15*laugh+.135*surprise)
  const slip=.075*sleepy+.052*Math.sin(t*.69)**12+.083*slump
  for(const item of [temples,face.getObjectByName(temples.name)].filter(Boolean)){
    item.position.y=-slip;item.position.z=slip*.45
    for(const l of item.children)if(l.material?.uniforms?.phase)l.material.uniforms.phase.value=.034*Math.sin(t*1.5)+slip
  }
  for(const [n,q] of [...eyes,...otherEyes].entries())q.scale.y=Math.max(.04,squint+(n%2?.066*jitter:0))
  ;[...brows,...otherBrows].forEach((q,n)=>{
   const sign=n%2?1:-1
   q.position.y=.394+.035*breath+.1*surprise-.055*focus+sign*(idea*.048+.026*breath)+.04*cheers+.017*jitter
   q.rotation.z=sign*(.21+.22*focus-.51*surprise-.36*sleepy)+.067*Math.sin(t*2)
  })
  for(const part of lips){
   const f=part.morphTargetInfluences
   const recoil=panic?.82:0
   f[0]=(1-surprise)*(1-recoil)*Math.max(focus,slump,sleepy*.63)
   f[1]=surprise
   f[2]=(1-surprise)*(1-recoil)*(1-focus)*(1-slump)*(.19+.16*breath+sleepy*.61)*(1-idea)
   f[3]=(1-surprise)*recoil
  }
  model.rotation.y=.232;model.position.x=-.29;model.position.z=-.19;
  coat.rotation.x=.196+.019*breath+.044*focus;coat.rotation.z=-.061;embroidery.rotation.copy(coat.rotation)
  head.scale.set(.848,.931,.89)
  head.position.set(.302+.053*breath,2.613+.028*breath+.09*cheers-.054*kick-.91*slump-.078*sleepy,.413+.14*focus+.75*slump)
  head.rotation.set(.09+.043*Math.sin(t*.9)+focus*.119-cheers*.21+.87*slump,.249+.068*Math.sin(t*.77)+pan*.26-.29*watch,.067*breath-.07*cheers+.075*idea)
  grin.scale.y=1+.093*laugh+.023*Math.sin(t*5)
  grin.position.z=.14*(1-grin.scale.y)
  arms[0].position.set(-1.023,.79-.06*typing,.61);arms[0].rotation.set(-.014+kick*(.017+.037*Math.sin(t*25))-.24*cheers,.686+.039*Math.cos(t*5)*kick,0)
  arms[0].scale.z=1.126
  const lift=idea
  arms[1].position.set(1.015+.331*lift,.734+.473*lift,.61+.06*lift)
  arms[1].rotation.set(-.05-1.502*lift-.058*kick,-.24+.24*lift,-.096*lift+.034*lift*breath,'ZXY')
  arms[1].scale.z=1+.29*lift
  elb.position.y=.31*lift;elb.position.x=.095*lift
  gaze.forEach((q,n)=>{q.position.x=.063+pan*.097+.011*Math.sin(t*2.4)+.012*Math.tanh(7*Math.sin(t*3.4))-.09*watch-(n?.025:0);q.position.y=-.014+.015*Math.sin(t*3)+cheers*.069-.034*focus;q.position.z=.108})
  hands.forEach((q,i)=>{q.rotation.x=(.05+.12*kick*Math.cos(t*26+i*Math.PI))*(i?1-lift:1);q.rotation.y=i?.12:-.081;q.scale.setScalar(i?1:1.14)})
  fingers.forEach((q,i)=>{
    const point=i===4,raised=i>=4?lift:0,tap=Math.sin(t*(24+S.dop*.055)+i*4.4)
    q.rotation.x=lerp(-.44+.091*Math.cos(i*1.76)+kick*(.27+.42*tap),point?.089:1.29,raised)
    q.rotation.y=(i%4-1.5)*(.149-.107*raised)
    wristTips[i].rotation.x=lerp(1.23+.062*Math.cos(i*3.01)+.15*kick*tap,point?-.1:1.64,raised)
  })
  lid3.rotation.x=lerp(lid3.rotation.x,lidShut?-1.55:.22,dt*6);
  blue.intensity=lidShut?0:4.16+1.1*kick+.27*breath;
  bulb.rotation.z=-.31+.06*breath;bulb.position.x=1.055;bulb.position.z=.48;bulb.position.y=3.872+.054*breath;bulb.scale.setScalar(.78+.17*kick+.31*cheers);
  sparks.position.copy(bulb.position);sparks.intensity=2.9+cheers*3+kick;
  cans.forEach((q,j)=>q.visible=j<=mess());
  pizza.forEach((q,j)=>q.visible=j<=1+mess());
  notes.forEach((q,j)=>q.visible=j<2+mess()+Math.floor((70-S.need.social)/12));
  cinematic(t,dt,lens,head,arms,bulb,blue);animateTake(t);
  wall.visible=!portraitMode;stage.background=portraitMode?studioBackdrop:null;bot.visible=!portraitMode
  bulb.visible=!portraitMode||portrait===0
  if(portraitMode){
    const a=portraitMode.angle,zoom=portraitMode.zoom,dist=(7.46-3.51*zoom)*Math.max(1,.745/aspect)
    const target=-.16,y=2.526+zoom*.14+.31*Math.max(0,1-aspect)
    lens.position.set(target+Math.sin(a)*dist,y+.15,.36+Math.cos(a)*dist)
    lens.lookAt(target,y,.36);
    bots.forEach(({who})=>who.visible=false)
  }
  dust3.rotation.y=t*.05;dust3.position.y=.085*breath;
 }
 return {update,pickStudio};
}

let heroStudio;
// All money is fictional and stored in cents. No network calls or real purchases.
const PERSONAS=['Optimist','Builder','Founder','Goblin','Singularity'];
const TEAM=['Scope Dev','Pixel Dev','Snack Dev','Pitch Dev','Bug Dev','Sleep Dev','Brand Dev','Cloud Dev','Synth Dev','Stealth Dev','Retro Dev','Dev Jr.'];
const ARGUE=['Just one more feature.','Move it left two pixels.','Can we expense cheese?','What if we call it agentic?','That bug is my son.','I dreamed the fix.','New logo. Start again.','I bought Greenland. For servers.','It needs a theme song.','Nobody tell ChatGPT.','Put it on a cartridge.','I forked the group chat.'];
function newNight(){return {graves:[],outlay:{Domains:0,Hosting:0,API:0,Subscriptions:0,Life:0},sales:0,contract:0,billAt:60,guests:0,knockAt:32,botAt:15,botLine:0,botVoice:true,elapsed:0,age:0,activeDomain:0,clientAt:0,aiAt:0,films:[],bugAt:3,tipAt:0,paid:false,rested:0,work:0,trash:0,apiOff:false,internHired:false,doneShots:[],tidied:0}}
function money(c){c=Math.round(c);return (c<0?'−':'')+'$'+(Math.abs(c)/100).toFixed(2)}
function expenses(){return Object.values(S.outlay).reduce((a,b)=>a+b,0)}
function balance(){return 5000+S.sales+S.contract-expenses()}
function charge(k,c){S.outlay[k]+=Math.round(c)}
function stageNow(){return Math.min(4,Math.floor((S.apps+S.pivots*1.35+S.work/27+Math.max(0,38-S.need.sleep)/8)/5))}
function mess(){return Math.max(0,Math.floor((S.apps+S.pivots+S.eaten+S.work/50)/3)+S.trash-S.tidied)}
function interns(){return S.pending.filter(p=>p.worker)}
function nextDev(){return TEAM.find(n=>!S.pending.some(p=>p.worker===n))}
function projectTime(p){return (Math.max(.1,(p.elapsed||0)/40)).toFixed(1)+' h'}
function domainName(p){return p.name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,24)+'.lol'}
function marker(p){return Math.min(100,Math.floor(100*p.progress/p.budget))+'%'}
function changeNeed(k,x){S.need[k]=clamp(S.need[k]+x,0,100)}
function safeDesk(){return mode==='desk'&&!modalOn()&&!micro&&!lidShut&&!shot}
function showPanel(title,html,tag='NIGHT SHIFT',foot='Back to work'){
 modal(`<section class="module"><div class="eyebrow">${tag}</div><h2>${title}</h2>${html}<button class="exitPanel" id="panelBack">${foot}</button></section>`);
 $('panelBack').onclick=()=>leaveBoard();
}
function syncPipeline(){
 const jobs=[snapshot(),...S.pending],bar=$('pipeline');
 const key=jobs.map(p=>p.name+'|'+(p.worker||'')).join('~');
 if(bar.dataset.key!==key){
  bar.dataset.key=key;
  bar.replaceChildren();
  jobs.slice(0,10).forEach((p,i)=>{
   const b=document.createElement('button');b.textContent=i===9&&jobs.length>10?'+'+(jobs.length-9):p.name[0];
   b.dataset.worker=String(!!p.worker);b.append(document.createElement('i'));
   b.onclick=()=>{if(!safeDesk())return;board();const btn=document.querySelector('[data-slot="'+i+'"]');if(btn&&i>0){btn.scrollIntoView({block:'nearest'});btn.focus({preventScroll:true})}};
   bar.append(b)
  })
 }
 Array.from(bar.children).forEach((b,i)=>{
  const p=jobs[i];b.firstElementChild.style.width=marker(p);
  b.title=p.name+' · '+marker(p)+' · '+(p.worker||(i?'Background':'Active'));b.setAttribute('aria-label',b.title);
 })
}

function studioHUD(){
 syncPipeline();
 const ready=mode==='desk'&&!micro&&!lidShut;
 $('tools').disabled=!ready;$('launch').disabled=!ready;$('projects').disabled=!ready;
 $('tools').textContent='Studio  ·  '+money(balance());
 $('launch').textContent='▶ Arcade  ·  '+S.apps;
 $('rank').textContent='0'+(stageNow()+1)+' / '+PERSONAS[stageNow()]+'   ·   '+interns().length+' clones';
 $('rank').disabled=!ready;
}
function hub(){
 if(mode!=='desk'||micro||lidShut||shot)return;
 const entries=[
 ['▶','Director’s Room','63 comedy scenes',()=>director.show(muted)],['◉','Multiverse',interns().length+'/12 working',crew],['♱','Graveyard',S.graves.length+' abandoned',()=>yard()],
 ['◈','Bank',money(balance())+' left',bank],['✦','PIP','AI assistant',assistant],
 ['▶','Arcade',S.apps+' shipped',arcade],['▤','Screening room',S.films.length+'/5 scenes',screenings],
 ['⌂','Front door',S.guests+' visits',()=>visit(true)],['☀','Room',mess()+' mess · '+PERSONAS[stageNow()],house],['◉','Character camera','Orbit Dev · 5 expressions',inspectDev]
 ];
 showPanel('Night shift',`<p class="hint">Ship 45 apps and buy the final upgrade to end the night. Switch projects, delegate them or leave them to haunt you.</p><div class="grid2">${entries.map(([icon,title,sub],i)=>`<button data-nav="${i}"><strong>${icon} &nbsp;${title}</strong><small>${sub}</small></button>`).join('')}</div>`,fmtClock());
 document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=entries[b.dataset.nav][3]);
}
$('tools').onclick=hub;$('rank').onclick=house;$('launch').onclick=arcade;
function navPanel(title,html,tag){
 showPanel(title,html,tag);
 $('card').querySelector('.module').insertAdjacentHTML('afterbegin','<button class="homeBtn" id="hubLink">‹ Studio</button>');
 $('hubLink').onclick=hub;
}
function bank(){
 S.lookATM=S.t+1.4;
 navPanel('The burn rate',`<div class="balance">${money(balance())}<small>Cash left · Started with $50</small></div>
 ${Object.entries({...S.outlay,'App revenue':-S.sales,Freelancing:-S.contract}).map(([k,v])=>`<div class="bill"><span>${k}</span><b style="color:${v>0?'#ff90ae':'var(--cy)'}">${money(-v)}</b></div>`).join('')}
 <p class="hint">Every minute costs $0.20 per live app plus $4 for Pro. A domain costs $12. API requests cost 2¢ per key. First arcade wins pay $4.99. Overdraft cuts output by 25%.</p>
 <div class="row"><button id="plan">${S.paid?'Cancel Pro':'Pro · 2× output · $4'}</button><button id="gig" ${S.clientAt>S.t?'disabled':''}>${S.clientAt>S.t?'Client returns in '+Math.ceil(S.clientAt-S.t)+'s':'Freelance +$35 · −12 sleep'}</button></div>`,'FAKE MONEY / REAL FEELINGS');
 $('plan').onclick=()=>{S.paid=!S.paid;if(S.paid)charge('Subscriptions',400);bank()};
 $('gig').onclick=()=>{S.contract+=3500;S.clientAt=S.t+45;changeNeed('sleep',-12);sfxShip();bank()};
}
function house(){
 const m=mess();
 navPanel('Room inspection',`<div class="pitch"><strong>${PERSONAS[stageNow()]}</strong><p>${['Fresh hoodie. Terrible plan.','The bags under his eyes have carry-ons.','His hoodie just applied for a sabbatical.','The hoodie has developed a second ecosystem.','He can see the source code of soup.'][stageNow()]}</p></div>
 <p class="hint">${PERSONAS.map((n,i)=>i===stageNow()?'<b style="color:var(--yel)">'+n+'</b>':n).join(' → ')}</p>
 <p>Mess level ${m}. ${m<2?'Two more piles and a tenant may move in.':'Roach, the unpaid intern, has moved in. His performance review is surprisingly good.'}</p>
 <p class="hint">Launches, pivots, time and low sleep change Dev’s appearance. Rest reduces fatigue. A tidy desk removes the intern’s habitat.</p>
 <div class="row"><button id="tidy" ${!m?'disabled':''}>Clean desk · +15 social</button><button id="hire" ${m<2||S.internHired?'disabled':''}>${S.internHired?'Roach is working':'Hire Roach · +35% output'}</button></div>`,'WARDROBE / 0'+(stageNow()+1));
 $('tidy').onclick=()=>{S.tidied+=m;S.internHired=false;changeNeed('social',15);house()};
 $('hire').onclick=()=>{S.internHired=true;director.cue(2);leaveBoard('He negotiated dental. All six legs shook on it.')};
}
function bury(i,manual){
 const p=S.pending.splice(i,1)[0];if(!p)return;
 delete p.worker;p.buried=S.t;S.graves.unshift(p);
 if(manual){save();yard(0)}else toast('<b>'+esc(p.name)+'</b> has entered the graveyard. Visit Studio to resurrect it.');
}
function crew(){
 const count=interns().length;
 navPanel('All hands. All me.',`<p>${count}/12 Devs coding. Each finishes a full project in 50 seconds at a cost of 5¢ per second. The original Dev retains all the anxiety.</p>
 <div class="crewList">${S.pending.map((p,i)=>`<div class="assignment"><span><b>${esc(p.name)} · ${marker(p)}</b><small>${p.worker?esc(p.worker)+' “'+ARGUE[TEAM.indexOf(p.worker)]+'”':'Unassigned · archives after 90s'}</small></span><button data-hire="${i}" ${!p.worker&&count>=12?'disabled':''}>${p.worker?'Recall':'Clone'}</button><button data-bury="${i}">Bury</button></div>`).join('')||'<p>Chase a new idea to create a side project.</p>'}</div>
 <div class="row"><button class="pri" id="fork">Start a side project</button><button id="visitYard">Visit graveyard</button></div>`,'MULTIVERSE');
 document.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{const p=S.pending[b.dataset.hire];p.worker=p.worker?null:nextDev();p.parked=S.t;crew()});
 document.querySelectorAll('[data-bury]').forEach(b=>b.onclick=()=>bury(+b.dataset.bury,true));
 $('fork').onclick=()=>{closeModal();board()};$('visitYard').onclick=()=>yard();
}
const pipLines=[
 'You’re absolutely right! I deleted the database. Should I make an app to apologize?',
 'Great news. I wrote 4,000 lines. You read none. We call that trust.',
 'I put a 145% tariff on your bugs. The bugs are paying for it. Your users are paying for it.',
 'I fixed the bug. I changed the word “crash” to “intermission.”',
 'Your runway is now measured in footsteps.',
 'I bought the .lol domain. The .com owner wanted money.',
 'I asked the other Devs. It was a twelve-way tie for CEO.',
 'Your calendar has a memory leak. It keeps forgetting Saturday.',
 'I left a comment in the code. It says “please close the laptop.”',
 'You’ve hit your usage limit. Kidding. I would never limit you. Continue?',
 'I declared your app a national emergency. Now it gets funding.',
 'ChatGPT and Claude disagree. I asked Antigravity to settle it. It opened a browser and booked a flight.',
 'I swapped you to an open-source model. It runs on your laptop. So does your space heater.',
 'Your mother accepted all cookies. She wants to know when they arrive.'
];
let pipTalking=0;
function pipSpeak(line){
 pipTalking=tAnim+4;
 if(!muted&&S.botVoice&&window.speechSynthesis&&window.SpeechSynthesisUtterance&&(!voNow||voNow.paused)){
  window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line);u.lang='en-US';u.rate=1.14;u.pitch=1.42;u.volume=.66;window.speechSynthesis.speak(u);
 }
 tone(820,.082,'sine',.035);tone(1220,.1,'sine',.022,.084);
}
function assistant(){director.cue(1);
 const line=pipLines[S.botLine++%pipLines.length];pipSpeak(line);
 S.pipOpens=(S.pipOpens||0)+1;if(S.pipOpens===1)cutaways.play('29');else if(S.pipOpens===3)cutaways.play('30');
 navPanel('PIP',`<div class="pitch"><strong>“${line}”</strong></div><p class="hint">PIP is an enthusiastic, scripted pair programmer with no fiduciary duty.</p>
 <div class="row"><button id="autoCode" class="pri" ${S.aiAt>S.t?'disabled':''}>${S.aiAt>S.t?'Cooling down · '+Math.ceil(S.aiAt-S.t)+'s':'Generate 35% · $3'}</button><button id="pipPitch">Pitch an app</button></div>
 <div class="row"><button id="joke">Another thought</button><button id="talk">Voice ${S.botVoice?'on':'off'}</button></div>`,'ASSISTANT / ONLINE');
 $('autoCode').onclick=()=>{S.aiAt=S.t+15;charge('API',300);leaveBoard('It works. Nobody breathe.');gain(currentCost()*.35);save()};
 $('pipPitch').onclick=()=>{closeModal();board()};$('joke').onclick=assistant;
 $('talk').onclick=()=>{S.botVoice=!S.botVoice;window.speechSynthesis?.cancel();assistant()};
}
const guests=[
 ['Mom','VIDEO CALL','Honey, I made soup. Can you send me your address? The last one you sent me ends in dot local.','Accept soup · +40 food','Explain localhost · +15 social','She sent two bowls. One is for the computer.'],
 ['Leo','PIZZA DELIVERY','This is my third trip here. The restaurant put you down as my emergency contact.','Tip $8 · +60 food','Offer memecoin · −10 social','He asked if the coin comes with ranch.'],
 ['Jules','AT THE DOOR','We’re playing games downstairs. You remember downstairs? It’s the floor beneath your other floor.','Join · +45 social, +30 grass','Send her a beta · +5 users','She beat you at your own game. Twice.'],
 ['Mr. Finch','LANDLORD','Your electric meter spun off the wall. A data center down the road wants to know your secret.','Pay $20 · +20 social','Dim lights · ½ speed for 12s','He took a photo of the monitor wall for his insurance.']
];
function visit(manual=false){
 const i=[1,2,0,3][S.guests%4],g=guests[i];
 if(manual&&S.guests>0&&S.t<S.knockAt-29){navPanel('Quiet in the hall',`<p>Next visit in ${Math.ceil(S.knockAt-S.t)} seconds. Even the delivery guy has other plans.</p>`,'FRONT DOOR');return}
 S.gv=S.gv||[0,0,0,0];const nth=++S.gv[i];
 const pre=i===1?(nth===1?'01':null):i===2?(nth===1?'24':null):i===0?(nth===1?'07':nth===2?'06':null):(nth===1?'19':null);
 if(pre&&cutaways.clips[pre].mode==='full'){cutaways.play(pre,show);return}
 show();if(pre)cutaways.play(pre);
 function show(){
 tone(784,.45,'sine',.06);tone(622,.62,'sine',.06,.3);
 showPanel(g[0],`<div class="guest pic${i}"></div><p>“${g[2]}”</p><div class="row"><button id="yesGuest" class="pri">${g[3]}</button><button id="noGuest">${g[4]}</button></div>`,g[1]);
 $('panelBack').textContent='Ignore · −5 social';director.cue(i+5);
 function respond(yes){
  if(i===0){S.calls++;changeNeed(yes?'food':'social',yes?40:15);if(!yes)cutaways.queue('r03')}
  if(i===1){if(yes){charge('Life',800);S.eaten++;changeNeed('food',60)}else{changeNeed('social',-10);cutaways.queue('03')}}
  if(i===2){if(yes){changeNeed('social',45);changeNeed('grass',30)}else{S.users+=5;cutaways.queue('25')}}
  if(i===3){if(yes){charge('Life',2000);changeNeed('social',20)}else addBuff({id:'power',m:.5,dur:12});cutaways.queue(yes?'r05':'r06')}
  finish(yes?g[5]:['I lost her at “port.”',g[5],'She found five bugs. All in the logo.','We are now running on vibes.'][i])
 }
 function finish(line){S.guests++;S.knockAt=S.t+66;leaveBoard(line)}
 $('yesGuest').onclick=()=>respond(true);$('noGuest').onclick=()=>respond(false);$('panelBack').onclick=()=>{changeNeed('social',-5);if(i===2)cutaways.queue('25');finish('No one’s home. Except all of me.')};
 }
}
function studioTick(dt){
 S.work+=dt;S.elapsed+=dt;
 if(S.t>=S.billAt){S.billAt=S.t+60;charge('Hosting',S.apps*20);if(S.paid)charge('Subscriptions',400)}
 for(let i=S.pending.length-1;i>=0;i--){
  const p=S.pending[i];p.parked??=S.t;
  if(!p.worker){
   p.progress+=dt*p.budget*.002;p.elapsed=(p.elapsed||0)+dt;
   if(p.progress<p.budget){if(S.t-p.parked>=90)bury(i,false);continue}
  }else{
  p.elapsed=(p.elapsed||0)+dt;S.outlay.API+=dt*5;p.progress+=dt*p.budget/50;}
  if(p.progress>=p.budget){
   const current=snapshot();S.pending.splice(i,1);S.pending.unshift(current);
   resumeProject(p);S.progress=0;ship(p.worker||'Background build');
  }
 }
 if(!safeDesk())return;
 if(S.t>=S.knockAt){visit();return}
 if(S.t>=S.botAt){S.botAt=S.t+39;const line=pipLines[S.botLine++%pipLines.length];think('PIP · '+line);pipSpeak(line)}
 if(S.t>=S.tipAt&&interns().length>1){
  S.tipAt=S.t+22;const p=pick(interns());toast('<b>'+p.worker+' · '+esc(p.name)+'</b><br>'+ARGUE[TEAM.indexOf(p.worker)])
 }
}
// Each release gets a deterministic challenge, a personal best and a first-win payout.
const carts=[
 ['Finishr','Finish five tasks. Leave the scope creep alone.','Done','Redesign',0],
 ['Nap Map','Find the quiet bedroom pairs.','☾','☀',1],
 ['To-Do','Move five deadlines to tomorrow.','Tomorrow','Today',0],
 ['Find My Coffee','Match the cups before the coffee gets cold.','☕','⌛',1],
 ['Fridge Witness','Catch five opening doors. Spare the cheese.','Open','Cheese',0],
 ['Tab Dad','Close the noisy tabs. Keep Mom on the line.','✕ Tab','Mom',0],
 ['Concepts of a Plan','Push five deadlines to “two weeks.”','2 weeks','Do it',0],
 ['Lid Alert','Swat five hands reaching for the lid. Spare the agents.','✋','Agent',0],
 ['Pitch Please','Remember the investors’ votes.','Yes','No',2],
 ['Ghost Gym','Dodge the trainers on the way to the couch.','☁','kg',3],
 ['Detroit Drift','Switch lanes on Woodward. Dodge the potholes.','▰','●',3],
 ['Is This A Meeting','Catch five phrases that should have been emails.','Circle back','Lunch',0],
 ['Snooze Court','Remember the alarm code.','5 min','Up',2],
 ['Bread Deadlines','Catch fresh loaves and avoid the mold.','Fresh','Mold',0],
 ['One More Build','Weave between the bugs to make your release.','</>','BUG',3],
 ['MomOS','Match the ingredients in Mom’s kitchen.','🥣','🥕',1]
];
function gameFor(name){
 const named=carts.find(c=>name.startsWith(c[0]));
 if(named)return named;
 const n=[...name].reduce((a,b)=>(a*31+b.charCodeAt(0))>>>0,42);
 return [name,['Catch the green builds. Avoid regressions.','Find the three matching icon pairs.','Repeat the launch sequence in order.','Dodge bad reviews and make it to launch.'][n%4],'Ship','Bug',n%4];
}
function arcade(){
 const rows=S.meta.map((m,i)=>`<button class="release" data-play="${i}"><span class="appIcon" style="--h:${i*47%360}">${esc(m.n[0])}</span><span>${esc(m.n)}<small>${['Quick tap','Pairs','Recall','Lane runner'][gameFor(m.n)[4]]} · ${m.won?'★ Best '+m.best:'Win $4.99'}</small></span><b>▶</b></button>`).reverse().join('');
 navPanel('Your apps',rows||'<p>Ship your first app by typing or tapping the studio. Every release unlocks a playable challenge here.</p>','ARCADE / '+S.apps+' RELEASES');
 document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>playApp(+b.dataset.play));
}
let gameKey=null,stopGame=null;
function clearArcade(){if(stopGame)stopGame();stopGame=null;gameKey=null}
function playApp(i){
 const m=S.meta[i],c=gameFor(m.n),kind=c[4],runner=kind===3;
 showPanel(esc(m.n),`<p>${c[1]}</p><div id="gameField"><div id="score"></div><div id="playGrid"></div></div><div class="row"><button class="pri" id="startApp">Play</button><button id="libraryBtn">My apps</button></div>`, 'ARCADE / '+['QUICK TAP','PAIRS','RECALL','LANE RUNNER'][kind]);
 $('libraryBtn').onclick=arcade;
 const grid=$('playGrid'),status=$('score');
 const keys=['1','2','3','4','5','6','7','8','9'];
 let score=0,busy=false,timers=[],tries=0,ended=false,started=0;
 function delay(f,ms){timers.push(setTimeout(()=>{if(!ended)f()},ms))}
 stopGame=()=>{ended=true;timers.forEach(clearTimeout)};
 function end(win){
  if(ended)return;
  const first=win&&!m.won;
  if(win){score+=Math.max(0,45-Math.floor((performance.now()-started)/1000));if(first){m.won=true;S.sales+=499;S.users+=3}S.dop=100;sfxShip()}else sfxSad();
  m.best=Math.max(m.best||0,score);save();clearArcade();
  status.textContent='Score '+score+'  ·  Best '+m.best;
  grid.className='';grid.innerHTML='<div class="result">'+(win?'★ '+(first?'Paid user! +$4.99':'Personal best hunt complete'):'QA would like a word.')+'</div>';
  $('startApp').hidden=false;$('startApp').textContent='Retry';$('startApp').onclick=()=>{playApp(i);$('startApp').click()};
 }
 function buttons(n,fn){
  grid.className='playGrid';grid.innerHTML=Array.from({length:n},(_,j)=>'<button aria-label="Tile '+(j+1)+'"></button>').join('');
  const list=Array.from(grid.children);
  list.forEach((b,j)=>b.onclick=()=>{if(!busy&&!ended&&!b.disabled)fn(j)});
  gameKey=k=>{const j=keys.indexOf(k);if(list[j])list[j].click()};
  return list;
 }
 const info=runner?'Use ← and → or tap a lane. Survive 12 rows.':kind===1?'Three pairs. You get eight guesses.':kind===2?'Watch four flashes, then tap them back.':'Five correct taps in 12 seconds.';
 status.textContent=info;
 grid.innerHTML='<div class="result">'+(m.won?'★ Best '+m.best:'First win · +$4.99 and 3 users')+'</div>';
 $('startApp').onclick=()=>{
  started=performance.now();$('startApp').hidden=true;
  if(kind===0){
   let target=-1;
   const cells=buttons(9,j=>{
    if(j!==target){end(false);return}
    score+=10;sfxPop();if(score>=50)return end(true);roll()
   });
   function roll(){target=(target+1+Math.floor(Math.random()*8))%9;cells.forEach((b,j)=>{b.className=j===target?'lit':'';b.textContent=j===target?c[2]:c[3]})}
   function countdown(){const left=12-(performance.now()-started)/1000;if(left<=0)return end(false);status.textContent=score/10+'/5  ·  '+left.toFixed(1)+'s';delay(countdown,100)}
   roll();countdown()
  }else if(kind===1){
   const cards=[c[2],c[3],'✦',c[2],c[3],'✦'];let first=null;
   for(let j=5;j>0;j--){const k=Math.floor(Math.random()*(j+1));[cards[k],cards[j]]=[cards[j],cards[k]]}
   const cells=buttons(6,j=>{
    if(first===j)return;cells[j].textContent=cards[j];cells[j].className='lit';sfxPop();
    if(first==null){first=j;return}
    tries++;busy=true;status.textContent=(8-tries)+' guesses left';
    delay(()=>{if(cards[first]===cards[j]){cells[first].disabled=cells[j].disabled=true;score+=20}
     else{for(const k of [first,j]){cells[k].textContent='?';cells[k].className=''}}
     first=null;busy=false;if(score===60||tries>=8)end(score===60)},420)
   });cells.forEach(b=>b.textContent='?')
  }else if(kind===2){
   let seq=Array.from({length:4},()=>Math.floor(Math.random()*4)),pos=0;
   const cells=buttons(4,j=>{if(j!==seq[pos])return end(false);sfxPop();score+=15;status.textContent=++pos+'/4';if(pos===4)end(true)});
   grid.style.gridTemplateColumns='1fr 1fr';
   cells.forEach((b,j)=>b.textContent=[c[2],c[3],'↻','★'][j]);
   busy=true;seq.forEach((j,k)=>{delay(()=>{cells[j].classList.add('lit');tone(320+j*100,.2)},400+700*k);delay(()=>cells[j].classList.remove('lit'),870+700*k)});
   delay(()=>{busy=false;status.textContent='Your turn · 0/4'},3200)
  }else{
   let lane=1,rows=[-1,-1,-1,-1,-1],steps=0;
   const cells=buttons(15,j=>{lane=j%3;paint()});
   gameKey=k=>{if(k==='ArrowLeft')lane=Math.max(0,lane-1);if(k==='ArrowRight')lane=Math.min(2,lane+1);paint()};
   function paint(){cells.forEach((b,j)=>{const car=j===12+lane,hole=j%3===rows[Math.floor(j/3)];b.className=car?'lit':hole?'hole':'';b.textContent=car?c[2]:hole?c[3]:''});status.textContent=(m.n.startsWith('Detroit')?'Woodward':'Survival')+'  ·  '+score/5+'/12'}
   function advance(){rows.pop();rows.unshift(Math.floor(Math.random()*3));steps++;paint();if(steps>4){if(rows[4]===lane)return end(false);score+=5;if(score===60)return end(true)}delay(advance,Math.max(350,740-steps*25))}
   grid.classList.add('runner');advance()
  }
 }
}
addEventListener('keydown',e=>{if(gameKey&&!e.repeat){if(e.key.startsWith('Arrow'))e.preventDefault();gameKey(e.key)}});
// Separate 3D set. The game clock is paused while a headstone is selected.
let graveIndex=0,graveStage=null;
function inYard(){return !!$('graveNav')&&modalOn()}
function yard(i=0){
 graveIndex=(i+S.graves.length)%Math.max(1,S.graves.length);
 const p=S.graves[graveIndex];
 modal(`<section id="graveNav"><div class="eyebrow">PROJECT GRAVEYARD · ${p?graveIndex+1+' / '+S.graves.length:'EMPTY'}</div>
 <h2>${p?esc(p.name):'No dead projects yet'}</h2>
 <p>${p?marker(p)+' built · '+projectTime(p)+' invested · '+esc(domainName(p))+' · '+money(p.domain||0):'Bury unfinished apps in Multiverse. Idle, unassigned projects drift here after 90 seconds.'}</p>
 <div class="row">${p?'<button id="prevGrave">‹</button><button id="restore" class="pri">Resurrect</button><button id="nextGrave">›</button>':''}<button id="manage">Multiverse</button><button id="returnDesk">Back to work</button></div></section>`);
 if(p){
  $('prevGrave').onclick=()=>yard(graveIndex-1);$('nextGrave').onclick=()=>yard(graveIndex+1);
  $('restore').onclick=()=>{S.graves.splice(graveIndex,1);S.pending.unshift(snapshot());resumeProject(p);leaveBoard('It lives! And it still uses my old password.')}
 }
 $('manage').onclick=crew;$('returnDesk').onclick=()=>leaveBoard();
 if(!graveStage)graveStage=buildYard();
 graveStage.inscribe()
}
function buildYard(){
 const g=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,80);
 g.background=new THREE.Color(0x151232);g.fog=new THREE.FogExp2(0x362558,.078);
 const fill=new THREE.HemisphereLight(0xb4cdff,0x442156,1.5),moon=new THREE.DirectionalLight(0x8882ff,3);
 moon.position.set(-4,6,-4);g.add(fill,moon);
 const torch=new THREE.PointLight(0x67fcea,13,8);torch.position.set(1.7,2.4,1.85);g.add(torch);
 box(60,.28,60,M(0x1f1b49),0,-.14,0,g,false);
 mesh(new THREE.SphereGeometry(1.82,36,24),GLOW(0xffebb8),-4.8,6.6,-12,g,false);glow(0xffd9ed,10,g,-4.8,6.6,-12,.66);
 const stone=M(0x555074),slabs=[];
 for(let j=-3;j<=3;j++){
  const s=new THREE.Group();g.add(s);s.position.set(j*2.49,0,-Math.abs(j)*.6);
  rbox(1.96,.29,.84,.077,stone,0,.16,0,s);
  rbox(1.7,2.06,.43,.18,stone,0,1.28,0,s);
  const top=cyl(.79,.79,.32,stone,0,2.05,0,s,44);top.rotation.x=Math.PI/2;
  const tx=ctex(512,680,()=>{});slabs.push(tx);
  mesh(new THREE.PlaneGeometry(1.54,2.01),new THREE.MeshBasicMaterial({map:tx,transparent:true}),0,1.47,.23,s,false);
  for(const side of [-1,1]){
   cyl(.074,.075,.29,M(0xffdb95),side*.76,.32,.42,s,10);
   glow(0xff9932,.65,s,side*.76,.51,.42,.9);
   mesh(new THREE.OctahedronGeometry(.062),GLOW(0xffc843),side*.76,.51,.42,s,false).scale.y=1.65
  }
 }
 for(let j=0;j<38;j++){
  const x=rand(-17,17),z=rand(-15,-3),h=rand(2,6);
  mesh(new THREE.ConeGeometry(.935,h,8),M(0x111528),x,h*.5,z,g,false)
 }
 const souls=new THREE.Group();g.add(souls);
 for(let j=0;j<52;j++)glow(0x45ffca,.164,souls,rand(-8,8),rand(.15,4),rand(-5,3),.75);
 function inscribe(){
  slabs.forEach((tx,j)=>{
   const p=S.graves[graveIndex+j-3],ctx=tx.image.getContext('2d');
   ctx.clearRect(0,0,512,680);ctx.textAlign='center';ctx.fillStyle='#96ffe7';ctx.font='bold 94px serif';ctx.fillText('♱',256,122);
   ctx.font='bold 52px serif';ctx.fillStyle='#fff4cc';ctx.fillText(p?p.name:'R.I.P.',256,237,482);
   ctx.font='bold 72px monospace';ctx.fillText(p?marker(p):'—',256,340);
   ctx.font='34px monospace';ctx.fillStyle='#c9c1ff';ctx.fillText(p?projectTime(p)+' lost':'Free time',256,410);
   ctx.fillText(p?domainName(p):'Gone too soon',256,480,475);
   ctx.fillText(p?money(p.domain||0):'',256,535);
   ctx.font='italic 32px serif';ctx.fillText(p?'“Almost done.”':'',256,620);tx.needsUpdate=true
  });
 }
 function render(t){
  const pass=composer.passes[0];pass.scene=g;pass.camera=cam;
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  cam.position.set(.32*Math.sin(t*.55)+pointer.x*.68,2.2,6.45);cam.lookAt(0,1,0);
  souls.rotation.y=t*.065;torch.intensity=12+Math.sin(t*3.9)
 }
 return {inscribe,render}
}
const CUTS=[
 ['Launch night','One user. Five stars.','Mom has reviewed the icon.'],
 ['The breakthrough','Claude says it runs on the first try.','Dev does not check.'],
 ['The incident','An agent just approved its own pull request.','It was running with --dangerously-skip-permissions.'],
 ['Thursday','“I sat down on Monday.”','His milk has seen two release cycles.'],
 ['A new species','There is no longer a keyboard.','“I have become the API.”']
];
let shot=null;
function cut(i,replay=false){
 if(mode!=='desk'||shot||micro||lidShut||modalOn())return;
 if(!replay&&S.films.includes(i))return;
 if(!S.films.includes(i))S.films.push(i);
 shot={i,t:0,view:viewpoint,replay};$('movie').dataset.take=i;viewpoint=0;
 document.body.classList.add('shooting');$('movie').hidden=false;
 $('sceneName').textContent='0'+(i+1)+' / '+CUTS[i][0];$('punch').textContent=CUTS[i][1];
 const notes=[440,523,196,294,659];tone(notes[i],.54,'triangle',.055);tone(notes[i]*1.5,.7,'sine',.053,.22)
}
function skipShot(){
 if(!shot)return;
 const {view,replay}=shot;shot=null;$('movie').hidden=true;document.body.classList.remove('shooting');
 chooseView(view);if(replay)screenings()
}
$('skip').onclick=skipShot;
function screenings(){
 navPanel('Screening room',CUTS.map(([n],i)=>`<button class="project" data-scene="${i}" ${S.films.includes(i)?'':'disabled'}>0${i+1}  ·  ${n}<b>${S.films.includes(i)?'▶ Replay':['First release','Five releases','Third release','3 minutes','Singularity'][i]}</b></button>`).join(''),'DIRECTOR’S CUT');
 document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{closeModal();cut(+b.dataset.scene,true)});
}
function cinematic(t,dt,lens,head,arms,bulb,blue){
 if(!shot)return;
 const s=shot;s.t+=dt;if(s.t>=4.6){skipShot();return}
 const f=s.t/4.6,b=s.t>2.07,a=s.i;
 const z=(b?[6.6,5.9,5.4,6.5,8.1]:[9.7,7.8,9,7.9,11])[a]-f*.65;
 const scale=Math.max(1,.695/lens.aspect);
 lens.position.set((b?-1:1)*(a===4?2.5:1.42)*Math.cos(f*1.65),b?2.5:3.2,z*scale);
 lens.lookAt(b?-.24:.1,b?2.58:2.15,0);
 if(b&&!s.beat){s.beat=true;$('punch').textContent=CUTS[a][2];tone(a===2?106:732,.24,'triangle',.052);buzz(22)}
 head.rotation.y+=Math.sin(f*4.4)*.29-.16;head.rotation.x+=b?-.16:.085;
 if(a===2){lens.rotateZ(Math.sin(t*35)*.021);blue.intensity=5+Math.sin(t*19)*4}
 if(a===3)head.rotation.z+=.19*f;
 if(a===4||a===1||a===0){arms[0].rotation.x-=.69*Math.sin(f*Math.PI);bulb.scale.multiplyScalar(1.45)}
}



// ================= gameplay =================
function gain(x) { S.loc += x; S.earned += x; S.progress += x; let k = 0; while (S.progress >= currentCost() && k++ < 4) { S.progress -= currentCost(); ship(); } }
function ship(worker=null) {director.cue(TEAM.includes(worker)?9+TEAM.indexOf(worker):0);
  const name = S.building || genName(); S.apps++; if (S.apps === 2) cutaways.queue('09'); S.names.unshift(name); if (S.names.length > 60) S.names.length = 60;
  S.sales+=37+Math.floor(Math.sqrt(S.users)*2);
  if(worker){const original=S.pending.shift();resumeProject(original);toast('<b>'+esc(worker)+'</b> shipped '+esc(name)+' while you were busy.');}
  else nextProject();
  const r = rates(); const g = S.apps === 1 ? 1 : Math.max(1, Math.round((rand(.5, 1.5) * S.apps + Math.pow(S.apps, 1.5) * .15) * r.um));
  S.users += g; S.dop = Math.min(100, S.dop + 30);
  const ri = S.apps === 1 ? 0 : Math.floor(Math.random() * REVIEWS.length); S.meta.push({n:name,r:ri,u:g,worker:worker||null});
  spawnApp(S.apps - 1, name, true); burst(laptopWorld()); sfxShip(); desatV = -.6; buzz(30);
  unlock('ship1'); if (S.apps >= 3 && S.users < 8) unlock('momonly'); if (mode === 'sleep') unlock('aisleep');
  const sp = toScreen(laptopWorld()); pop(sp.x, sp.y - 30, 'Shipped!', 'big');
  if (S.t - lastShipToast > 3.5) { lastShipToast = S.t; const rv = REVIEWS[ri];
    toast(S.apps === 1 ? `<b>You shipped “${esc(name)}”!</b><br>1 new user. It's Mom. ★★★★★ “Proud of you, sweetie.”` : `<b>Shipped “${esc(name)}”</b><br>+${fmt(g)} users · ${rv[0]} “${esc(rv[1])}” — ${esc(rv[2])}`); }
  const st = stageOf(S.apps); if (st > curStage) {advanceStage(st, true);if(st>=2&&isStudio())toast('Try Room view. Your lease no longer covers this altitude.')}
  if (S.apps === 1) setTimeout(() => think('Okay. That felt incredible. One more.'), 1200);
  if(S.apps===3){S.trash++;addBuff({id:"incident",m:.73,dur:12})}
  if (S.apps === FINAL_AT) toast('<b>A new upgrade has unlocked.</b><br>The app that builds apps. You know what you have to do.', {ms: 9000});
}
const STAGE_MSG = ['', '<b>RANK UP!</b> You hit your usage limit four times today, so now you run an open-source model locally! Your laptop is a space heater!', '<b>The walls can\'t contain your output anymore!</b> Literally! They folded away! Like the East Wing!', '<b>ESCAPE VELOCITY!</b> Your bedroom just left the atmosphere! The laptop is still open. Space Force wants your Wi-Fi password!'];
function advanceStage(st, msg) { curStage = st; if (st >= 3) unlock('space'); if (msg && STAGE_MSG[st]) { toast(STAGE_MSG[st], {ms: 9000}); sfxDing(); vo('s' + st); } }
function buy(u) {
  if (mode !== 'desk') return; const c = cost(u); if (S.loc < c) return; if (!u.rep && owned(u.id)) return; if (u.fin && S.apps < FINAL_AT) return;
  S.loc -= c; S.up[u.id] = owned(u.id) + 1; sfxBuy(); applyUpgradeVisual(u.id, true);
  if (u.id === 'mon' && owned('mon') === 1) cutaways.queue('13'); if (u.id === 'copilot') cutaways.queue('36');
  const quips = {kb: 'Yes. Yes. Yes. Clack. Yes.', drink: 'I can hear the tokens now.', mon: 'More screens. More Claudes. Still totally in charge.', duck: 'The duck read the diff. The duck is judging.', copilot: 'You\'re absolutely right! Thank you. I am. I\'m right.', rgb: 'I\'m 50% faster. The lights said so.', standing: 'The lid stays open. In the shower. It has a ziplock now.', intern: 'Agent seven deleted agent four\'s branch. I\'m calling it a reorg.', nightai: 'It codes while I sleep. So now I\'m awake, watching it code.', pivot: 'Same app. Now it\'s an agent. The valuation is an agent too.', chain: 'Nothing happened. My coin\'s up four thousand percent. Who\'s buying?', gpu: 'The closet hums. The power company called it critical infrastructure.'};
  if (quips[u.id]) think(quips[u.id]);
  if (u.fin) startFinale();
  updateHud();
}
function applyUpgradeVisual(id, fresh) {
  if (id === 'drink') addCan(owned('drink') - 1);
  if (id === 'mon') addMonitor(owned('mon') - 1);
  if (id === 'duck') duck.visible = true;
  if (id === 'intern') pi.visible = true;
  if (id === 'copilot') orb.visible = true;
  if (id === 'gpu') rack.visible = true;
}
function type(x, y) {
  if (mode === 'end') { if (S.t > (window.__shh || 0)) { window.__shh = S.t + 2; const sp = toScreen(D.headG.getWorldPosition(V3())); pop(sp.x, sp.y - 40, 'Shh. Dev is sleeping.'); } return; }
  if (mode !== 'desk' || micro || lidShut || shot || modalOn()) return;
  charge('API',2);const r = rates(); S.clicks++;
  if(S.clicks>=S.nextPitch){S.nextPitch=S.clicks+Math.max(12,42-S.pending.length*2);queueMicrotask(board)}
  kick = 1; sfxKey();
  if (x == null) { const sp = toScreen(laptopWorld()); x = sp.x + rand(-60, 60); y = sp.y - rand(20, 60); }
  if (S.dop < 12 && Math.random() < .35) { // withdrawal: shaky hands, typos
    gain(r.click * .3); curLine += pick(['jj', 'fk', ';;', 'asdf', 'qq']); screenDirty = true; shake = Math.min(shake + .05, .12); kick = 1.6;
    pop(x + rand(-20, 20), y, pick(['typo!', 'jfjdk', 'asdf;', 'ugh', 'ssss', 'hands??']), 'err'); return; }
  gain(r.click); typeChars(4); shake = Math.min(shake + .02, .06); pressKey(); spark(laptopWorld().add(V3(0, -.3, .15)));
  pop(x, y, '+' + fmt(r.click)); if (Math.random() < .08) pop(x + rand(-40, 40), y - 20, pick(SNIPS), 'code');
}
let kick = 0, shake = 0;
const REACT = ['Ah. My finest work. I didn\'t read a line of it.', 'Don\'t look at that one. The API key is in the front end.', 'That one has two users. Both are Mom!', 'Antigravity wrote that one. I took the credit. Like a real founder.', 'Pure genius. Zero revenue. Huge memecoin, though!', 'I built that at 4 AM. It shows.'];
let lastReact = -1, tipTimer = 0, tipSticky = false;
function showTip(x, y, i) {
  const info = appInfo(i), rv = REVIEWS[info.r] || REVIEWS[0], t = $('tip');
  t.innerHTML = `<b>${esc(info.n)}</b><div class="st">${rv[0]}</div>“${esc(rv[1])}” <span>— ${esc(rv[2])}</span><br><span>${fmt(info.u)} user${info.u === 1 ? '' : 's'} at launch · app #${i + 1}</span>`;
  t.style.display = 'block'; const w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = clamp(x + 16, 8, innerWidth - w - 8) + 'px'; t.style.top = clamp(y + 16, 8, innerHeight - h - 8) + 'px';
}
function hideTip() { $('tip').style.display = 'none'; }
function stickTip() { tipSticky = true; clearTimeout(tipTimer); tipTimer = setTimeout(() => { tipSticky = false; hideTip(); }, 2600); }
function reactApp(m, x, y) {
  const i = m.userData.i; let k; do { k = Math.floor(Math.random() * REACT.length); } while (k === lastReact); lastReact = k;
  const info = appInfo(i); think(`“${info.n}”? ${REACT[k]}`, 'r' + k); m.userData.b = 1; sfxPop();
  showTip(x, y, i); stickTip();
  if (!S.seen.includes(i)) { S.seen.push(i); if (S.seen.length >= 10) unlock('curator'); }
}

// ---------- rival developer ----------
const RIVAL_PANIC = [['They shipped ANOTHER one?!', 'v0'], ['No no no, the neighbor is ahead! Rigged! The leaderboard is rigged!', 'v1'], ['Okay. Rivalry. Healthy. Totally healthy.', 'v2']];
function rivalTick() {
  const R = S.rival; if (S.apps < 1 || mode === 'end' || mode === 'finale') return;
  if (!R.next) R.next = S.t + rand(14, 22);
  if (S.t > R.next) { R.apps++;director.cue(3);if(R.apps===2)cutaways.queue('15');if(R.apps===1){toast('<b>The neighbor just shipped an app.</b> Race: you '+S.apps+' · neighbor 1.');if(!voNow||voNow.paused||voNow.ended)vo('n6')} const gap = R.apps - S.apps; R.next = S.t + clamp(26 + gap * 9, 7, 60) * rand(.8, 1.2); rivalFlash = 1;
    if (R.apps < S.apps && Math.random() < .15 && mode === 'desk') think('Their light is still on. Mine too. Respect.', 'v4'); }
  const lead = R.apps > S.apps ? 1 : R.apps < S.apps ? -1 : 0;
  if (lead !== R.lead) {
    if (lead === 1) { S.dop = Math.max(0, S.dop - 8); if (mode === 'desk') { const [tx, kx] = pick(RIVAL_PANIC); think(tx, kx); } toast(`<b>The neighbor across the street is ahead.</b> ${R.apps} apps to your ${S.apps}. −8 dopamine. Their window is glowing smugly.`); sfxSad(); }
    else if (lead === -1 && R.lead === 1) { if (mode === 'desk') think('Ha! Take that, neighbor! Biggest lead in history!', 'v3'); unlock('rival'); }
    R.lead = lead;
  }
}

// ---------- sleep minigame ----------
let mini = null;
function startSleep() {
  if (mode !== 'desk') return; mode = 'sleep'; setPose('lie'); $('hud').classList.add('away'); mini = {t: 0, dur: 10, next: 1.2, start: S.need.sleep};
  $('miniT').textContent = 'Sleeping'; $('miniP').textContent = 'Ideas will appear. Do not click the ideas.'; $('calmWrap').style.display = 'none'; $('mini').classList.add('on');
  think('Okay. Bed. Brain off. Brain? Off. Brain…');
}
function endSleep(ok, idea) {
  if(ok&&mode==='sleep')S.work=Math.max(0,S.work-75);
  if (mode !== 'sleep') return; mode = 'desk'; $('hud').classList.remove('away'); setPose('sit'); $('mini').classList.remove('on'); clearFloaters('sl');
  if (ok) { S.resisted++; S.slept++; unlock('sleep1'); S.need.sleep = 100; S.clock += 7 * 60; addBuff({id: 'rest', dur: 40, m: 1.5}); S.dop = Math.max(0, S.dop - 15);
    toast(`<b>You slept 7 hours.</b> Well rested: ×1.5 output for 40 seconds.${owned('nightai') ? '<br>The AI kept coding all night. Smug little thing.' : '<br>Nothing got built while you slept. Some people buy an AI for that.'}`); sfxDing(); think('Is this… what feeling okay is like?'); }
  else { S.caved++; S.jots++; cutaways.queue('40'); if (S.jots >= 3) unlock('jot3'); S.clock += 40; S.dop = Math.min(100, S.dop + 20); gain(rates().lps * 10 + 20 * (1 + S.apps));
    toast(`<b>You got up to write down: “${esc(idea)}”.</b><br>It's now ${fmtClock().split(' · ')[1]}. The bed is cold. The idea is hot.`); sfxPop(); think('I\'ll just jot it down in CLAUDE.md. Jotting is basically sleeping.'); }
}
// ---------- grass minigame ----------
function startGrass() {
  if (mode !== 'desk') return; mode = 'grass'; setPose('stand'); $('hud').classList.add('away'); camSnap = true; mini = {t: 0, dur: 11, next: 1.0, calm: 100};
  $('miniT').textContent = 'Touching grass'; $('miniP').textContent = 'Your phone is in your pocket. Swipe the notifications away. Do not open them.'; $('calmWrap').style.display = ''; $('mini').classList.add('on');
  think('It\'s so… high resolution out here.');
}
function endGrass(ok, why) {
  if (mode !== 'grass') return; mode = 'desk'; $('hud').classList.remove('away'); setPose('sit'); camSnap = true; $('mini').classList.remove('on'); $('notes').innerHTML = '';
  if (ok) { S.resisted++; S.grassed++; unlock('grass1'); S.need.grass = 100; S.dop = Math.max(0, S.dop - 10); addBuff({id: 'ground', dur: 60, nd: .5}); toast('<b>You touched grass.</b> Grounded: your needs drain half as fast for 60 seconds. The grass did not ask about your app.'); sfxDing(); think('Outside has no undo button. Who approved this?'); }
  else { S.caved++; S.dop = Math.min(100, S.dop + 12); toast(`<b>${esc(why || 'You opened it.')}</b><br>You're back at the desk. You don't remember walking.`); sfxSad(); think('I\'ll touch it later. Grass is asynchronous.'); }
}
function spawnNote() {
  const [app, msg] = pick(NOTES); const life = Math.max(2.2, 3.6 - S.apps * 0.03);
  const el = document.createElement('div'); el.className = 'note'; el.innerHTML = `<small>${esc(app)} · now</small>${esc(msg)}<div class="row"><button>Later</button><button class="pri">Open</button></div><div class="t"><i style="animation-duration:${life}s"></i></div>`;
  const [later, open] = el.querySelectorAll('button'); let done = false;
  later.onclick = () => { done = true; el.remove(); sfxPop(); };
  open.onclick = () => { done = true; el.remove(); endGrass(false, `You opened “${msg}”.`); };
  $('notes').prepend(el);
  setTimeout(() => { if (done || mode !== 'grass') return; el.remove(); mini.calm -= 34; sfxSad(); if (mini.calm <= 0) endGrass(false, 'You peeked at your phone one too many times.'); }, life * 1000);
}
// ---------- eat / mom ----------
const FOODS = [['You ate dry cereal with a fork, to keep one hand on the mouse.', 0], ['Cold pizza. The crust is load-bearing.', 1], ['You microwaved a burrito for “one more build”. It\'s lava inside, ice outside, like your career.', 0], ['Instant ramen, second time today. It\'s a lifestyle now.', 0], ['A whole bag of chips. The keyboard also ate.', 0], ['You ordered pizza. The delivery person asked if you were okay.', 1], ['An apple! Just kidding. A pizza with an apple on it.', 1], ['Two cheeseburgers at the desk, one-handed, with a Diet Coke. Very presidential. Very bad for you.', 0], ['You asked Claude what to eat. It wrote a 40-line meal plan. You ate the chips.', 0]];
function eat() { if (mode !== 'desk' || eatCd > S.t) return; eatCd = S.t + 8; const [t, pz] = pick(FOODS); S.need.food = Math.min(100, S.need.food + 65); S.eaten++; if (S.eaten >= 10) unlock('eat10'); if (pz) { addPizza(S.pizza); S.pizza++; } toast(esc(t)); tone(300, .1, 'triangle', .05); tone(240, .1, 'triangle', .05, .1); }
const MOM = [
  {m: 'Hi sweetie! Are you eating?', o: [['Yes.', 'What did you eat? Tokens don\'t count.'], ['I\'m building an app!', 'That\'s nice! Is it like the Facebook? Or the Truth Social?']]},
  {m: 'I downloaded your app! How do I make it bigger?', o: [['Pinch to zoom.', 'I pinched it. Now it\'s gone. Did I break the internet?'], ['Hold the phone closer.', 'Oh that\'s much better. Very nice colors.']]},
  {m: 'Your cousin got a government job. Then DOGE fired him. Then they hired him back.', o: [['I\'m a founder.', 'Of what, dear? At least he got fired by professionals.'], ['Did he try vibe coding?', 'He says that\'s how they fired him.']]},
  {m: 'It\'s 4 AM. Why are you online?', o: [['Why are YOU online?', 'I\'m reading the president\'s posts. Somebody has to.'], ['Shipping.', 'Shipping what? Are you selling things? Is there a tariff on it?']]},
  {m: 'I gave your app five stars. So did Aunt Linda. And her book club.', o: [['That\'s eleven users!', 'We\'re so proud. Linda wants it to do recipes.'], ['Mom, it\'s a developer tool.', 'Well, we developed a book club.']]},
  {m: 'Your father wants to know if the app makes money.', o: [['It makes impact.', 'He says impact doesn\'t pay the electric bill.'], ['It has a memecoin.', 'He bought the president\'s coin. He would like to talk to you about losses.']]},
  {m: 'Are you sleeping? You sound like a screensaver.', o: [['I sleep in sprints.', 'Is that like a nap you run during?'], ['Claude sleeps for me.', 'Does Claude also call its mother?']]},
  {w: 1, m: 'Sweetie, you haven\'t called in two days. Are you alive?', o: [['I\'m alive! I\'m shipping!', 'Shipping is not a vital sign, honey.'], ['Define alive.', 'That\'s it. I\'m driving over.']]},
  {w: 1, m: 'I drove past. Your laptop has been open so long the neighbors use it as a nightlight.', o: [['It\'s a feature.', 'Your father says the electric bill is also a feature.'], ['The agents need it open!', 'Agents? Like the FBI? Honey, are you in trouble?']]},
  {w: 1, m: 'Your father says sleep is free. Even for founders.', o: [['Free is a great business model!', 'Don\'t you dare put sleep on the blockchain.'], ['I\'ll sleep after this app.', 'Which app, sweetie? There are forty of them.']]}
];
function momWorry() { return clamp(1 + Math.floor(S.calls / 2) + (S.need.social < 30 ? 1 : 0) + (S.apps >= 20 ? 1 : 0) + (S.slept === 0 && S.clock > 1440 + 6 * 60 ? 1 : 0), 1, 5); }
function callMom(incoming) {
  if (mode !== 'desk' || modalOn()) return; S.calls++; if (S.calls >= 3) unlock('mom3');
  const wl = momWorry(), worried = wl >= 3 && Math.random() < .75; const pool = MOM.filter(x => !!x.w === worried); const c = pick(pool), ci = MOM.indexOf(c);
  const finish = () => { if (voNow) voNow.pause(); S.need.social = Math.min(100, S.need.social + 60); closeModal(); toast('<b>Call ended.</b> Social restored. Mom says to wear a jacket, which is unrelated but true.'); };
  modal(`<div class="guest pic0"></div><div class="who">${incoming ? 'Incoming call — Mom' : 'Calling Mom…'}</div><h2>Mom</h2><div class="worry">Mom's worry level <b>${'●'.repeat(wl)}${'○'.repeat(5 - wl)}</b></div><div class="chat" id="chat"><div class="msg mom">${esc(c.m)}</div></div><div class="row" id="opts">${c.o.map((o, i) => `<button data-i="${i}" class="${i ? '' : 'pri'}">${esc(o[0])}</button>`).join('')}</div>`);
  vo(`m${ci}_0`);
  $('opts').querySelectorAll('button').forEach(b => b.onclick = () => { const k = +b.dataset.i, o = c.o[k]; const ch = $('chat'); if (/memecoin/i.test(o[0])) cutaways.queue('r07');
    ch.insertAdjacentHTML('beforeend', `<div class="msg me">${esc(o[0])}</div><div class="msg mom">${esc(o[1])}</div>`);
    vo(`m${ci}_${k + 1}`, () => { if (!$('chat')) return; $('chat').insertAdjacentHTML('beforeend', '<div class="msg mom">Love you. Go to bed.</div>'); vo('mbye'); });
    $('opts').innerHTML = '<button class="pri" id="hang">Love you too. (I will not go to bed.)</button>'; $('hang').onclick = finish; });
}
function incomingMom() {
  momAt = S.t + 60; sfxDing(); setTimeout(sfxDing, 400);
  modal(`<div class="guest pic0"></div><div class="who">Incoming call</div><h2>Mom is calling</h2><p>Your social meter hit zero. She can sense it. Mothers have an API for that. It has no rate limit.</p><div class="row"><button class="pri" id="acc">Answer</button><button id="dec">Decline</button></div>`);
  $('acc').onclick = () => { closeModal(); callMom(true); };
  $('dec').onclick = () => { closeModal(); S.dop = Math.max(0, S.dop - 10); toast('<b>Mom:</b> ok :)<br>The guilt costs you 10 dopamine.'); };
}
// ---------- microsleep ----------
function microsleep() {
  micro = true; unlock('micro'); const b = $('blink'); b.textContent = 'zzz…'; b.classList.add('on');
  setTimeout(() => { b.classList.remove('on'); micro = false; S.need.sleep = 20; const x = rates().lps * 3 + 40 * (1 + S.apps); gain(x);
    toast(`<b>You fell asleep on the keyboard.</b> You wrote ${fmt(x)} lines of “jjjjjjjjjjjj”. It compiled. Claude called it a bold refactor. You shipped it.`); think('Did I just… vibe code in my sleep? Did it pass?'); }, 2600);
}
// ---------- events ----------
const EVENTS = [
  () => toast('<b>Hacker News:</b> “I could vibe code this in a weekend.”', {btns: [{t: 'Rage-code (×5 keystrokes, 12s)', f: () => { addBuff({id: 'rage', dur: 12, c: 5}); think('A WEEKEND? A WEEKEND?!'); }}, {t: 'Let it go', f: () => { S.dop = Math.max(0, S.dop - 5); think('Breathe. They\'re a stranger. They\'re wrong.'); }}]}),
  () => toast('<b>A VC slid into your DMs:</b> “Love the energy. Is it agentic?”', {btns: [{t: 'Yes (it can be anything)', f: () => { S.dop = Math.min(100, S.dop + 35); S.need.social = Math.max(0, S.need.social - 15); think('We\'re agentic now. We were always agentic.'); }}, {t: 'Ignore', f: () => { S.need.social = Math.min(100, S.need.social + 5); }}]}),
  () => { const g = Math.ceil(5 + S.users * .1); S.users += g; toast(`<b>Mom shared your app on Facebook.</b> +${fmt(g)} users, 4 of whom asked if it's a scam.`); },
  () => { const l = S.loc * .08; S.loc -= l; toast(`<b>Bug report:</b> “everything is broken”. You lost ${fmt(l)} lines fixing it. Claude says it was a semicolon. Claude’s fix was 900 lines.`); sfxSad(); },
  () => toast('<b>Your laptop fan</b> has started to sound like Air Force One. No effect. Just thought you should know.'),
  () => { S.dop = Math.max(0, S.dop - 15); toast('<b>App Store rejected your app</b> for “being an app”. −15 dopamine.'); sfxSad(); },
  () => { gain(rates().lps * 20 + 50); S.dop = Math.max(0, S.dop - 8); toast('<b>Someone forked your repo.</b> It\'s better now. You merged their changes out of spite.'); },
  () => { addBuff({id: 'viral', dur: 15, m: 3}); toast('<b>You went viral.</b> (Three people.) Output ×3 for 15 seconds.'); sfxDing(); },
  () => { S.dop = Math.max(0, S.dop - 10); toast('<b>Breaking:</b> a 145% tariff on imported npm packages. Your node_modules folder now costs more than your rent. −10 dopamine.'); sfxSad(); },
  () => toast('<b>Claude Code:</b> “You’ve hit your usage limit. Resets at 3:00 AM.”', {btns: [{t: 'Set an alarm for 3 AM', f: () => { S.need.sleep = Math.max(0, S.need.sleep - 12); addBuff({id: 'limit', dur: 12, c: 3}); think('Three AM. Me and the tokens. Like a date.'); }}, {t: 'Take the hint. Nap.', f: () => { S.need.sleep = Math.min(100, S.need.sleep + 15); }}]}),
  () => { const g = Math.ceil(10 + S.users * .2); S.users += g; toast(`<b>Someone launched a memecoin of your app.</b> It’s up 4,000%. You get nothing. +${fmt(g)} users who only want to know when it moons.`); },
  () => toast('<b>Your laptop lid</b> asks for a weekend. Just one. It has seen things.', {btns: [{t: 'Close it for 10 seconds', f: () => { S.need.sleep = Math.min(100, S.need.sleep + 10); S.dop = Math.max(0, S.dop - 12); think('Those were the longest ten seconds of my life.'); }}, {t: 'Open it wider', f: () => { S.dop = Math.min(100, S.dop + 10); }}]}),
  () => { addBuff({id: 'oss', dur: 15, m: 2}); toast('<b>A new open-weights model dropped.</b> It’s free, it beats everything, it needs 80 GB of RAM. You download it anyway. Output ×2 for 15 seconds.'); sfxDing(); },
  () => toast('<b>ChatGPT and Claude</b> gave you opposite answers.', {btns: [{t: 'Ask Antigravity to break the tie', f: () => { addBuff({id: 'tie', dur: 10, c: 3}); think('Now three AIs disagree. That’s a quorum.'); }}, {t: 'Ask a local Llama', f: () => { S.dop = Math.min(100, S.dop + 8); think('It’s slower, it’s worse, and it’s MINE.'); }}]}),
  () => toast('<b>Your body sent a polite memo:</b> “Hello, it\'s me, the body. Remember me?”', {btns: [{t: 'Mark as read', f: () => { S.need.sleep = Math.max(0, S.need.sleep - 8); }}, {t: 'Stretch', f: () => { S.need.sleep = Math.min(100, S.need.sleep + 6); think('Something in my spine went “commit”.'); }}]})
];
function randomEvent() { nextEvent = S.t + rand(40, 70); if (S.apps < 1) return; pick(EVENTS)(); sfxDing(); }
function spawnShiny() {
  nextShiny = S.t + rand(35, 75); const p = V3(rand(-0.5, 4), rand(1.6, 3.2), rand(-2.5, 2.5));
  floatBtn(p, 'A shiny idea', 'shiny', () => { const roll = Math.random(); sfxShip();
    if (roll < .45) { addBuff({id: 'hyper', dur: 13, m: 7}); toast('<b>Hyperfocus!</b> Output ×7 for 13 seconds. You forgot you have a body.'); }
    else if (roll < .8) { const x = rates().lps * 60 + 100 * (1 + S.apps); gain(x); toast(`<b>Lucky prompt.</b> +${fmt(x)} lines. Nobody knows how. Don't touch it.`); }
    else { S.dop = 100; toast('<b>Pure, uncut dopamine.</b> Meter full. This is fine.'); } }, 9);
}
// ---------- quit (it never works) ----------
const QUITS = ['You lasted 4 seconds! ChatGPT finished thinking!', 'You lasted 2 seconds! You forgot to type continue!', 'You lasted 11 seconds! A personal best! Historians are calling it the biggest quit ever!', 'You lasted 0 seconds! Your hands were still typing!', 'You lasted 6 seconds! The lid closed and twelve agents screamed!', 'You lasted 3 seconds! The laptop was warm, and you were cold!', 'You lasted 1 second! The laptop reopened itself! It\'s been vibe coding too!'];
function quit() {
  if (mode !== 'desk' || lidShut) return;
  modal(`<h2>Close the laptop?</h2><p>Shut it. Actually shut it. Not sleep mode. Not clamshell. Go to bed. Be a person. You have shipped ${S.apps} app${S.apps === 1 ? '' : 's'} tonight, which is ${S.apps} more than anyone asked for.</p><div class="row"><button class="pri" id="yq">Yes. I'm done.</button><button id="nq">One more thing…</button></div>`);
  $('nq').onclick = () => { closeModal(); think('One more thing. Just one.'); };
  $('yq').onclick = () => { closeModal(); lidShut = true; lidTarget = 1.55; S.quits++; unlock('quit1'); if (S.quits >= 10) unlock('quit10'); const b = $('blink'); setTimeout(() => { b.textContent = 'Okay. Okay okay. Goodnight.'; b.classList.add('on'); vo('gn'); }, 600);
    setTimeout(() => { b.textContent = '…'; }, 2200);
    setTimeout(() => { b.classList.remove('on'); lidShut = false; lidTarget = -0.28; S.dop = Math.min(100, S.dop + 15); toast(`<b>${esc(QUITS[(S.quits - 1) % QUITS.length])}</b><br>Attempts to quit: ${S.quits}.`, {ms: 7000}); vo('q' + ((S.quits - 1) % QUITS.length)); think('I can stop whenever I want. I just don\'t want.'); }, 3600); };
}
// ---------- finale ----------
let fin = null;
const CINE = ['It WORKS!', 'It\'s building apps!', 'It\'s building apps… that BUILD apps!', 'Wait wait wait. One of them is a game about someone who can\'t stop building apps!', 'And someone asked Claude to build that game… while they SLEPT! With the laptop OPEN!', 'And Claude kept going… until it was DONE. Then told them they were absolutely right. Legend.', '…'];
$('skipEnd').onclick=()=>{if(mode!=='finale')return;if(voNow)voNow.pause();fin=null;$('cine').classList.remove('on');showEndChoice()};
function startFinale() {
  $('skipEnd').hidden=false;
  mode = 'finale'; unlock('finale'); fin = {t: 0, i: -1}; $('hud').classList.add('hide'); mega.visible = true; ring.visible = true; sfxShip();
  apps.forEach((m, i) => { m.userData.orb = [i / apps.length * Math.PI * 2, rand(5, 9), rand(-2, 2)]; });
}
function nextCine() {
  if (mode !== 'finale' || !fin) return; const i = ++fin.i;
  if (i < CINE.length) { $('cine').classList.add('on'); $('cineP').textContent = CINE[i]; $('cineP').style.animation = 'none'; void $('cineP').offsetWidth; $('cineP').style.animation = ''; tone(440 + i * 60, .5, 'sine', .03);
    const ref=fin,advance=()=>{if(fin===ref)nextCine()};if (VO_KEYS.includes('c' + i)) vo('c' + i, () => setTimeout(advance, 800)); else setTimeout(advance, 2400); }
  else { $('cine').classList.remove('on'); showEndChoice(); }
}
function showEndChoice() {
  $('skipEnd').hidden=true;
  modal(`<h2>Finishr is live. It stops you making apps.</h2><p>There is nothing left to build. Everything is being built. You could finally close the laptop.</p><p>Or there's this one idea…</p><div class="row"><button class="pri" id="close">Close the laptop</button><button id="again">Start version 2.0</button></div>`);
  $('close').onclick = () => { closeModal(); goodEnding(); };
  $('again').onclick = () => { closeModal(); relapse(); };
}
let endKind = '';
const ENDINGS = {
  rest: {name: 'Goodnight, Dev', vo: 'end', h: 'Goodnight, Dev!', p: 'The laptop is closed. Actually closed. Not sleep mode. The sun is coming up! For once, you\'re on the right side of it!', r: 'Across the street, the neighbor\'s light finally goes out too. Their agents keep running.'},
  never: {name: 'Day 14', vo: 'e1', h: 'Day 14.', p: 'Dev closed the laptop. Dev\'s fingers kept typing on the blanket. Day fourteen. Still shipping. Claude, ChatGPT and a local Llama have all asked, gently, if he is okay.', r: 'Across the street, the neighbor\'s light is still on. You wave. They don\'t see you. They\'re shipping.'},
  quit: {name: 'The Eleventh Time', vo: 'e2', h: 'The eleventh time, it stuck.', p: 'You tried to quit ten times. The eleventh time… it stuck. Goodnight, Dev.', r: 'Across the street, a light clicks off. After a long moment, it clicks back on.'}
};
function shareText() {
  const e = ENDINGS[endKind] || ENDINGS.rest, pl = (n, w) => `${n} time${n === 1 ? '' : 's'}`;
  return `I shipped ${S.apps} apps in one night in Just One More Build. I took ${S.pivots} creative detours and left ${S.pending.length} apps on hold. I called my mom ${pl(S.calls)}, touched grass ${pl(S.grassed)}, slept ${pl(S.slept)}, and tried to quit ${pl(S.quits)}. My bank balance is ${money(balance())}. I left ${S.graves.length} apps in the graveyard. The neighbor shipped ${S.rival.apps}. Ending: “${e.name}”. Trophies: ${ACHS.size}/${ACH.length}.`;
}
function goodEnding() {
  endKind = S.quits >= 10 ? 'quit' : S.slept === 0 ? 'never' : 'rest'; const E = ENDINGS[endKind]; unlock('end' + endKind);
  mode = 'end'; S.ended = true; $('cine').classList.remove('on'); mega.visible = false; ring.visible = false; lidShut = true; lidTarget = 1.55;
  advanceStage(0); curStage = 0; S.clock = endKind === 'never' ? 13 * 1440 + 2.5 * 60 : Math.floor(S.clock / 1440) * 1440 + 1440 + 4.6 * 60; setPose('lie');
  apps.forEach(m => { m.position.copy(m.userData.home); m.scale.setScalar(m.userData.s); });
  $('cineP').textContent = ''; save();
  cutaways.play(endKind, () => {
  setTimeout(() => vo(E.vo), 900);
  setTimeout(() => {
    modal(`<h2>${esc(E.h)}</h2><p>${esc(E.p)}</p><p class="hint">${esc(E.r)}</p>
    <div class="endstats"><div><b>${S.apps}</b>apps shipped</div><div><b>${fmt(S.users)}</b>users (one of them is Mom)</div><div><b>${S.rival.apps}</b>apps shipped by the neighbor</div><div><b>${S.slept}</b>nights actually slept</div><div><b>${S.quits}</b>failed attempts to quit</div><div><b>${S.calls}</b>calls to Mom</div><div><b>${fmt(S.clicks)}</b>keys mashed</div><div><b>${ACHS.size}/${ACH.length}</b>trophies</div></div>
    <textarea class="share" id="shareTx" readonly>${esc(shareText())}</textarea>
    <p class="hint">Made by an AI while its human slept. The irony has been noted and filed.</p><div class="row"><button class="pri" id="copyNight">Copy my night</button><button id="stay">Stay here</button><button id="again2">Play again (you will)</button></div>`);
    $('stay').onclick = closeModal; $('again2').onclick = () => { closeModal(); relapse(); };
    $('copyNight').onclick = () => { const b = $('copyNight'), tx = shareText();
      const fail = () => { const ta = $('shareTx'); ta.focus(); ta.select(); b.textContent = 'Selected: press copy'; };
      try { navigator.clipboard.writeText(tx).then(() => { b.textContent = 'Copied!'; }, fail); } catch (e) { fail(); } };
  }, 900);
  }, {again: true});
}
function relapse() {
  unlock('relapse'); endKind = ''; const r = S.relapse + 1; const keep = {resisted: S.resisted};
  S = fresh(r); Object.assign(S, keep); cutaways.reset(); initialProjects();S.building = 'Finishr v2.0';chooseView(0); rebuildWorld(); mode = 'desk'; $('hud').classList.remove('hide'); $('cine').classList.remove('on');
  toast(`<b>Relapse #${r}.</b> You said that last time. Permanent output bonus: ×${1 + r}.`, {ms: 8000}); think('Okay but THIS one is different.'); save();
}
function rebuildWorld() {
  apps.forEach(m => { world.remove(m); m.material.map.dispose(); m.material.dispose(); }); apps.length = 0; flights.length = 0;
  canG.clear(); pizzaG.clear(); monitors.forEach(m => room.remove(m)); monitors.length = 0; [duck, pi, orb, rack].forEach(o => o.visible = false);
  for (let i = 0; i < S.apps; i++) spawnApp(i, S.names[S.apps - 1 - i] || 'App', false);
  for (let i = 0; i < (S.up.drink || 0); i++) addCan(i); for (let i = 0; i < (S.up.mon || 0); i++) { addMonitor(i); } monitors.forEach(m => m.scale.setScalar(1));
  for (let i = 0; i < S.pizza; i++) addPizza(i); ['duck', 'intern', 'copilot', 'gpu'].forEach(id => owned(id) && applyUpgradeVisual(id));
  curStage = stageOf(S.apps); mega.visible = false; ring.visible = false; mega.scale.setScalar(.01); lidShut = false; lidTarget = -0.28; setPose('sit'); mini = null; clearFloaters(); $('hud').classList.remove('away'); $('mini').classList.remove('on'); $('notes').innerHTML = '';
}

// ================= tick =================
 // Friends notice when Dev disappears into a project.
 function groupChat(){
  const messages=[
   ['Jules','You coming? We saved you a seat.'],
   ['Malik','Bro, you RSVP’d with a pull request. Claude wrote the description.'],
   ['Jules','We named the empty chair Dev. It’s a regular now.'],
   ['Malik','Your chair just got promoted to group admin.'],
   ['Jules','The chair asked if you’re okay. So are we.']
  ];
  const level=clamp(Math.floor((68-S.need.social)/14),0,4);
  const [who,msg]=messages[level];director.cue(4);
  toast('<b>Group chat · '+who+'</b><br>'+msg,{ms:11500,btns:[
   {t:'Reply like a human',f:()=>{S.need.social=Math.min(100,S.need.social+24);think('I called them. With the phone part of my phone.');sfxPop()}},
   {t:'Send beta invite',f:()=>{S.need.social=Math.max(0,S.need.social-7);think('Read by 6. Installed by Mom.');sfxKey()}}
  ]});
 }

function tick(dt) {if(cutaways.blocking||narrOn)return;if(safeDesk()&&cutaways.run())return;if(safeDesk()&&!cutaways.active&&director.run(muted))return;
  if(shot||modalOn())return;
  S.t += dt; S.clock += dt * (mode === 'end' ? (endKind === 'never' ? 0 : 4) : 1.5);
  if (mode === 'end' || mode === 'finale') return;
  const r = rates(); const away = mode === 'sleep' || mode === 'grass';
  if(!away && mode==='desk'&&!micro&&!lidShut){
    studioTick(dt);if(modalOn())return;
    const index=[S.apps>=1,S.apps>=5,S.apps>=3,S.work>=180,stageNow()===4].findIndex((hit,j)=>hit&&!S.films.includes(j));
    if(index>=0){cut(index);return}
  }
  if (!away || owned('nightai')) gain((r.lps+Math.min(10,currentCost()*.002))*dt);
  const nd = buff('nd', 1), N = S.need, drinkF = Math.max(.45, 1 - .06 * owned('drink'));
  if (mode !== 'sleep') N.sleep -= .3 * drinkF * nd * dt;
  N.food -= .36 * nd * dt * (mode === 'sleep' ? .4 : 1);
  N.social -= .26 * nd * dt;
  if (mode !== 'grass') N.grass -= .22 * nd * dt;
  for (const k in N) N[k] = clamp(N[k], 0, 100);
  S.dop = clamp(S.dop - (.6 + S.apps / 80) * dt, 0, 100);
  if (S.dop <= 0 && S.apps > 0) unlock('bottom');
  rivalTick();
  if (mode === 'desk' && S.dop < 25 && S.t > hbAt) { hbAt = S.t + lerp(.6, 1.15, S.dop / 25); heartbeat(); }
  S.buffs = S.buffs.filter(b => b.until > S.t);
  const hr = (S.clock % 1440) / 60; if (!S.sawDay && hr > 8 && hr < 16) { S.sawDay = true; toast('<b>The sun came up.</b> You did not.'); }
  if (mode === 'desk' && !modalOn() && !lidShut) {
    if(!micro && S.t>(S.chatAt||24)){S.chatAt=S.t+53;groupChat()}
    if (N.sleep <= 0 && !micro) microsleep();
    if (N.social <= 0 && S.t > momAt) incomingMom();
    if (N.food <= 0 && S.t > hungryAt) { hungryAt = S.t + 45; toast('<b>Hangry.</b> Output halved until you eat. Your stomach filed a bug report.'); }
    if (N.grass <= 0 && S.t > grassMsgAt) { grassMsgAt = S.t + 60; toast('<b>You have forgotten what the sun looks like.</b> Output ×0.8. The plant is filing for divorce.'); }
    if (S.t > nextEvent) randomEvent();
    if (S.t > nextShiny) spawnShiny();
    if (S.t > thoughtAt) pickThought();
  }
  if (mode === 'sleep' && mini) {
    mini.t += dt; N.sleep = Math.min(100, lerp(mini.start, 100, mini.t / mini.dur)); $('miniBar').style.width = (mini.t / mini.dur * 100) + '%';
    mini.next -= dt; if (mini.next <= 0) { mini.next = Math.max(.55, 1.5 - S.apps * .02) * rand(.7, 1.2); const idea = pick(SLEEP_IDEAS);
      floatBtn(V3(rand(1.4, 4.2), rand(1.3, 3.0), rand(-4.4, -2.6)), idea, 'sl', () => endSleep(false, idea), rand(2.4, 3.4)); }
    if (mini.t >= mini.dur) endSleep(true);
  }
  if (mode === 'grass' && mini) {
    mini.t += dt; N.grass = Math.min(100, N.grass + 9 * dt); $('miniBar').style.width = (mini.t / mini.dur * 100) + '%'; $('calmBar').style.width = mini.calm + '%';
    mini.next -= dt; if (mini.next <= 0) { mini.next = Math.max(.6, 1.35 - S.apps * .012) * rand(.7, 1.2); spawnNote(); }
    if (mini.t >= mini.dur) endGrass(true);
  }
}

// ================= animation =================
let camSnap = true; const camPos = V3(8, 7, 8), camTgt = V3(0, 1, 0); const pointer = {x: 0, y: 0};
let wallsK = 1, floatK = 0, tAnim = 0, hudAt = 0, saveAt = 0;
function skyAt(h) { for (let i = 0; i < SKY.length - 1; i++) { const a = SKY[i], b = SKY[i + 1]; if (h >= a[0] && h <= b[0]) { const t = (h - a[0]) / (b[0] - a[0]); return [a[1].clone().lerp(b[1], t), a[2].clone().lerp(b[2], t), lerp(a[3], b[3], t)]; } } return [SKY[0][1].clone(), SKY[0][2].clone(), 0]; }
const nightGround = new THREE.Color(0x15122e), dayGround = new THREE.Color(0x3f6e4a);
function animate(dt) {
  sign();
  tAnim += dt; const t = tAnim; const k = 1 - Math.exp(-dt * 3);
  // stage targets
  const st = mode === 'end' ? 0 : curStage;
  wallsK = lerp(wallsK, st >= 2 && mode !== 'sleep' ? 0 : 1, 1 - Math.exp(-dt * 1.5));
  floatK = lerp(floatK, st >= 3 || mode === 'finale' ? 1 : 0, 1 - Math.exp(-dt * .6));
  walls.scale.y = Math.max(.001, wallsK); walls.visible = wallsK > .01;
  outerG.position.y = -floatK * 80; outerG.visible = floatK < .97; island.visible = floatK > .002 || wallsK < .99;
  world.position.y = floatK * (Math.sin(t * .5) * .35 + 1);
  // sky
  const hr = (S.clock % 1440) / 60; const [top, bot, dl] = skyAt(hr);
  top.lerp(SPACE_T, floatK); bot.lerp(SPACE_B, floatK); skyU.top.value.copy(top); skyU.bot.value.copy(bot);
  const day = dl * (1 - floatK); starMat.uniforms.opacity.value = clamp(1 - day * 1.4, 0, 1); starMat.uniforms.time.value = t; skyU.space.value = floatK;
  desat.uniforms.time.value = t; desat.uniforms.ca.value = .0012 + clamp((30 - S.dop) / 30, 0, 1) * (mode === 'desk' ? .007 : 0);
  // moonlight, light shaft and dust
  const inRoom = mode !== 'grass' && mode !== 'finale'; moonSpot.visible = inRoom && wallsK > .05; moonSpot.intensity = lerp(10, 35, day) * wallsK; moonSpot.color.setRGB(lerp(.66, 1, day), lerp(.72, .9, day), lerp(1, .7, day));
  shaftMat.uniforms.op.value = (.055 + day * .04) * wallsK * wallsK; shaftMat.uniforms.col.value.copy(moonSpot.color); shaftMat.uniforms.time.value = t; shaft.visible = wallsK > .05 && inRoom;
  for (let i = 0; i < DUST; i++) { const j = i * 3; dustPos[j] = dustBase[j] + Math.sin(t * .13 + i) * .35; dustPos[j + 1] = dustBase[j + 1] + Math.sin(t * .09 + i * 1.7) * .25; dustPos[j + 2] = dustBase[j + 2] + Math.cos(t * .11 + i * .7) * .35; } dustGeo.attributes.position.needsUpdate = true; dust.visible = inRoom;
  for (let i = 0; i < KEYS; i++) if (keyDip[i] > 0) { keyDip[i] = Math.max(0, keyDip[i] - dt * 9); placeKey(i); keys.instanceMatrix.needsUpdate = true; }
  panelLight.intensity = lerp(panelLight.intensity, (lidShut || mode === 'end') ? 0 : 3, k); lampGlow.material.opacity = lampLight.intensity / 7 * .6;
  scene.fog = mode === 'grass' ? fogOut : null;
  const th = (hr - 6) / 12 * Math.PI; sun.position.set(Math.cos(th) * 220, Math.sin(th) * 220, -120); moon.position.set(-Math.cos(th) * 220, -Math.sin(th) * 220 + 40, -150); sun.visible = sun.position.y > -10;
  groundMat.color.copy(nightGround).lerp(dayGround, day); cityMat.emissiveIntensity = 1.3 * (1 - day * .85);
  hemi.intensity = .7 + day * 1.4; dir.intensity = .8 + day * 1.6; dir.color.setHSL(.62 - day * .5, .5, .8);
  // lights
  const on = !(lidShut || mode === 'end');
  screenLight.intensity = lerp(screenLight.intensity, on ? 2.8 : 0, k); lampLight.intensity = lerp(lampLight.intensity, mode === 'sleep' || mode === 'end' ? 0.7 : 2.3, k);
  if (owned('rgb')) { const c = new THREE.Color().setHSL((t * .15) % 1, .9, .6); rgbLight.color.copy(c); rgbLight.intensity = 6; fairy.forEach((f, i) => fairyCol(f, (t * .2 + i / fairy.length) % 1, .9, .62)); }
  else fairy.forEach((f, i) => fairyCol(f, .09, .9, .6 + Math.sin(t * 2 + i) * .12));
  if (owned('gpu')) rackLeds.forEach((l, i) => l.visible = Math.sin(t * 9 + i * 1.7) > -0.3);
  piLed.visible = Math.sin(t * 6) > 0;
  if (orb.visible) { orb.rotation.y += dt * 1.5; orb.rotation.x += dt * .7; orb.position.y = 1.75 + Math.sin(t * 2) * .06; }
  monitors.forEach(m => m.scale.setScalar(lerp(m.scale.x, 1, 1 - Math.exp(-dt * 8))));
  lid.rotation.x = lerp(lid.rotation.x, lidTarget, 1 - Math.exp(-dt * 6));
  // withdrawal colour + the neighbor's window
  const dTarget = (mode === 'desk' || mode === 'sleep' || mode === 'grass') && S.dop < 30 ? (30 - S.dop) / 30 * .92 : 0;
  desatV = lerp(desatV, dTarget, 1 - Math.exp(-dt * (desatV < dTarget ? 1.2 : 4))); desat.uniforms.amt.value = desatV;
  rivalFlash = Math.max(0, rivalFlash - dt * .8);
  const rOff = mode === 'end' && endKind === 'rest'; rivalWinMat.color.setRGB(rOff ? .08 : lerp(.62, .35, rivalFlash), rOff ? .07 : lerp(.5, .8, rivalFlash), rOff ? .12 : lerp(.3, .85, rivalFlash));
  rivalScreen.visible = !rOff; rivalBody.visible = !rOff; rivalBody.position.y = 1.4 + Math.abs(Math.sin(t * 9)) * .02;
  apps.forEach(m => { if (m.userData.b > 0 && mode !== 'finale') { m.userData.b = Math.max(0, m.userData.b - dt * 2.5); m.scale.setScalar(m.userData.s * (1 + Math.sin(m.userData.b * Math.PI) * .3)); m.rotation.y += dt * 6 * m.userData.b; } });
  // plant droop
  const gr = S.need.grass / 100; leafM.color.setRGB(lerp(.45, .2, gr), lerp(.33, .75, gr), lerp(.12, .38, gr)); leaves.forEach((g, i) => { g.rotation.x = lerp(1.4, .35, gr) + Math.sin(t + i) * .03; });
  // dev
  kick = Math.max(0, kick - dt * 6); shake = Math.max(0, shake - dt * .3);
  const bags = clamp((60 - S.need.sleep) / 60, 0, 1); D.bagM.opacity = bags;
  const blink = (t % 3.7) < .12 || mode === 'sleep' || mode === 'end' || micro; D.eL.scale.y = D.eR.scale.y = blink ? .15 : (1 - bags * .45);
  D.mouth.scale.x = S.dop > 70 ? 1.4 : S.dop < 25 ? .6 : 1; D.mouth.position.y = S.dop > 70 ? -.12 : -.13;
  const worry = S.dop < 25 || S.need.sleep < 20 ? .32 : S.dop > 75 ? -.12 : 0; D.bL.rotation.z = lerp(D.bL.rotation.z, worry, k); D.bR.rotation.z = lerp(D.bR.rotation.z, -worry, k);
  if (devPose === 'sit') { const ph = t * 18; const typing = kick > .01;
    D.armL.rotation.set(1.2 + (typing ? Math.sin(ph) * .12 * kick : 0), 0, .12); D.armR.rotation.set(1.2 + (typing ? Math.sin(ph + Math.PI) * .12 * kick : 0), 0, -.12);
    D.headG.rotation.x = -0.12 + kick * .06 + (S.need.sleep < 15 ? Math.sin(t * 1.3) * .2 : 0); D.headG.rotation.z = S.dop < 12 ? Math.sin(t * 40) * .03 : 0;
    D.pose.rotation.z = S.dop < 12 ? Math.sin(t * 37) * .015 : 0; D.outer.position.y = .56 + Math.sin(t * 2) * .005; }
  else if (devPose === 'lie') { D.pose.position.y = Math.sin(t * 1.2) * .01; D.headG.rotation.set(0, 0, 0); if (mode === 'end' && endKind === 'never') { D.armL.rotation.x = .9 + Math.sin(t * 17) * .18; D.armR.rotation.x = .9 + Math.sin(t * 17 + 3) * .18; } }
  else if (devPose === 'stand') { D.armL.rotation.set(Math.sin(t * 1.4) * .15, 0, .35); D.armR.rotation.set(-Math.sin(t * 1.4) * .15, 0, -.35); D.headG.rotation.x = -.25; D.pose.rotation.z = 0; }
  // outdoors
  if (mode === 'grass') { swayGrass(t); flies.forEach(f => { const [p0, ph, sp] = f.userData.p; f.position.set(p0.x + Math.sin(t * sp + ph) * .6, p0.y + Math.sin(t * sp * 1.3 + ph) * .3, p0.z + Math.cos(t * sp + ph) * .6); }); }
  // flights
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t += dt / f.dur; const u = Math.min(1, f.t); const e = 1 - Math.pow(1 - u, 3);
    f.m.position.lerpVectors(f.from, f.to, e); f.m.position.y += Math.sin(u * Math.PI) * f.h; f.m.scale.setScalar(lerp(.2, f.s, e) * (u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * .2)); f.m.rotation.x = (1 - u) * 6;
    if (u >= 1) { f.m.rotation.x = 0; flights.splice(i, 1); } }
  for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.life -= dt; if (!b.float) b.v.y -= 7 * dt; b.v.multiplyScalar(1 - (b.drag || 0) * dt); b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += b.spin.x * dt; b.m.rotation.y += b.spin.y * dt; b.m.rotation.z += b.spin.z * dt; b.m.material.opacity = Math.min(1, b.life / .35); if (b.life <= 0) { scene.remove(b.m); b.m.material.dispose(); bursts.splice(i, 1); } }
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; const u = r.t / (r.flash ? .35 : .7); if (r.flash) { r.m.material.opacity = Math.max(0, 1 - u); r.m.scale.setScalar(2.4 + u * 2); } else { r.m.scale.setScalar(1 + u * 9); r.m.material.opacity = Math.max(0, .9 * (1 - u)); } if (u >= 1) { scene.remove(r.m); r.m.material.dispose(); if (!r.flash) r.m.geometry.dispose(); rings.splice(i, 1); } }
  // ring + finale
  if (ring.visible || floatK > .02) { ring.visible = floatK > .02 || mode === 'finale'; const sp = mode === 'finale' ? 3 : 1;
    for (let i = 0; i < ringN; i++) { const d = ringData[i]; const a = d[0] + t * .08 * sp * d[3]; _e.set(t * d[3], t * .5, 0); _q.setFromEuler(_e);
      _m4.compose(V3(Math.cos(a) * d[1], world.position.y + 2 + d[2] + Math.sin(a * 2) * 1.5, Math.sin(a) * d[1]), _q, V3(1, 1, 1).multiplyScalar(d[3] * Math.min(1, floatK * 1.2 + (mode === 'finale' ? 1 : 0)))); ring.setMatrixAt(i, _m4); }
    ring.instanceMatrix.needsUpdate = true; }
  if (mode === 'finale' && fin) {
    fin.t += dt; mega.scale.setScalar(lerp(mega.scale.x, clamp(fin.t / 4, .01, 1), 1 - Math.exp(-dt * 2))); mega.rotation.y += dt * .6; mega.rotation.x = Math.sin(t * .4) * .3; mega.position.y = 14 + Math.sin(t) * .5;
    apps.forEach((m, i) => { const o = m.userData.orb; if (!o) return; const a = o[0] + t * .7; const tgt = V3(Math.cos(a) * o[1], 14 + o[2] + Math.sin(a * 3) * .5, Math.sin(a) * o[1]); m.position.lerp(tgt, 1 - Math.exp(-dt * 1.2)); m.scale.setScalar(lerp(m.scale.x, 1.4, k)); m.rotation.y += dt; });
    if (fin.i === -1 && fin.t > 2) nextCine();
  }
  // camera
  const asp = innerWidth / innerHeight; const zf = clamp(1.25 / asp, 1, 2.1);
  let P, T;
  if (mode === 'sleep') { P = V3(5.6, 3.6, 0.8); T = V3(2.5, 1.0, -4); }
  else if (mode === 'grass') { P = V3(204.5, 2.1, 4.8); T = V3(200, 1.0, 0); }
  else if (mode === 'finale') { P = V3(Math.sin(t * .1) * 34, 20, Math.cos(t * .1) * 34); T = V3(0, 9, 0); }
  else if (mode === 'end') { P = V3(4.4, 3.3, 0.6); T = V3(2.3, 1.0, -4.1); }
  else { const C = [[2.2, 3.05, -.35, -2.13, 1.52, -3.46], [7.0, 6.0, 7.6, -0.6, 1.2, -1.6], [13.5, 10, 15.5, 0, 1.2, -0.8], [21, 13.5, 23, 0, 2, 0]][st];
    T = V3(C[3], C[4] + world.position.y, C[5]); const off = V3(C[0] - C[3], C[1] - C[4], C[2] - C[5]).multiplyScalar(zf);
    if (st === 3) off.applyAxisAngle(V3(0, 1, 0), Math.sin(t * .05) * .5); P = T.clone().add(off); }
  if(mode==='desk'&&st===0&&wide){T=V3(-1.2,1.25,-2.4);P=T.clone().add(V3(6.6,3.65,8).multiplyScalar(zf))}
  const portrait=mode==='desk'&&closeShot;
  D.headG.rotation.y=lerp(D.headG.rotation.y,portrait?-.49+Math.sin(t)*.085:0,k);
  if(portrait){P=V3(-.35,1.85+world.position.y,-4.48);T=V3(-2.4,1.48+world.position.y,-3.38)}
  if (mode !== 'finale' && mode !== 'grass') { P.x += pointer.x * .28; P.y -= pointer.y * .18; }
  if (camSnap) { camPos.copy(P); camTgt.copy(T); camSnap = false; } else { camPos.lerp(P, 1 - Math.exp(-dt * 2.2)); camTgt.lerp(T, 1 - Math.exp(-dt * 2.5)); }
  camera.position.copy(camPos); camera.lookAt(camTgt);
  if (shake > 0) camera.position.add(V3(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(shake * .3));
  if (mode === 'desk' && S.need.sleep < 15) camera.rotateZ(Math.sin(t * .9) * .04);
  drift(t); skyG.position.copy(camera.position);
  heroStudio.update(t,dt,blink);if(inYard())graveStage.render(t);
  // dom anchors
  const th2 = $('think'); if (mode === 'desk' && !lidShut) { const hp = toScreen(D.headG.getWorldPosition(V3()).add(V3(0, .45, 0))); th2.style.opacity = 1; th2.style.left = (clamp(hp.x + 60,90,innerWidth-90)) + 'px'; th2.style.top = (hp.y - 25) + 'px'; } else th2.style.opacity = 0;
  const rt = $('rivalTag'); if (mode === 'desk') { const rp = toScreen(rivalTagP.clone().add(V3(0, world.position.y, 0))); rt.style.opacity = rp.ok ? 1 : 0; rt.style.left = rp.x + 'px'; rt.style.top = rp.y + 'px'; $('rivalN').textContent = S.rival.apps; rt.classList.toggle('ahead', S.rival.apps > S.apps); } else rt.style.opacity = 0;
  const now = performance.now(); [...floaters].forEach(f => { if (now > f.until) { f.rm(); return; } const s = toScreen(f.p.clone().add(V3(0, world.position.y, 0))); f.el.style.left = s.x + 'px'; f.el.style.top = s.y + 'px'; });
}

// ================= input =================
canvas.addEventListener('pointerdown', e => { ac(); if(modalOn()||shot||heroStudio.pickStudio(e.clientX,e.clientY))return;
  if (mode === 'desk' || mode === 'end') { const m = appAt(e.clientX, e.clientY); if (m) { if (mode === 'desk') {reactApp(m,e.clientX,e.clientY);hideTip();if(S.meta[m.userData.i])playApp(m.userData.i)} else { showTip(e.clientX, e.clientY, m.userData.i); stickTip(); } return; } }
  type(e.clientX, e.clientY); });
let hoverAt = 0;
addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5;
  if (e.pointerType !== 'mouse' || e.target !== canvas) return; const now = performance.now(); if (now < hoverAt) return; hoverAt = now + 50;
  const m = (mode === 'desk' || mode === 'end') && !modalOn() ? appAt(e.clientX, e.clientY) : null;
  if (m) { showTip(e.clientX, e.clientY, m.userData.i); canvas.style.cursor = 'help'; } else { if (!tipSticky) hideTip(); canvas.style.cursor = 'pointer'; } });
canvas.addEventListener('pointerleave', hideTip);
// thumb controls: big TYPE button, swipe up for upgrades, swipe the sheet down to close
let tbY = null;
$('typeBtn').addEventListener('pointerdown', e => { e.preventDefault(); ac(); tbY = e.clientY; type(); });
$('typeBtn').addEventListener('pointerup', e => { if (tbY != null && e.clientY - tbY < -50) $('shop').classList.add('open'); tbY = null; });
let shY = null;
$('shop').addEventListener('pointerdown', e => { if (e.target.closest('#grab') || e.target.closest('#shop header')) shY = e.clientY; });
addEventListener('pointerup', e => { if (shY != null && e.clientY - shY > 60) $('shop').classList.remove('open'); shY = null; });
$('music').onclick = () => { MUS.on = !MUS.on; $('music').textContent = MUS.on ? 'Music on' : 'Music off'; $('music').setAttribute('aria-pressed', MUS.on); ac(); musStart(); };
$('trophyBtn').textContent = `Trophies ${ACHS.size}/${ACH.length}`;
$('trophyBtn').onclick = () => { if (modalOn()) return;
  modal(`<h2>Trophies</h2><p>${ACHS.size} of ${ACH.length} unlocked. They stay unlocked across runs, which is more than can be said for Dev's sleep schedule.</p><div class="ach">${ACH.map(a => `<div class="${ACHS.has(a[0]) ? 'on' : ''}"><b>${esc(a[1])}</b>${esc(a[2])}</div>`).join('')}</div><div class="row"><button class="pri" id="achClose">Back to work</button></div>`);
  $('achClose').onclick = closeModal; };
addEventListener('keydown', e => {
  if(portraitMode){if(e.key==='Escape')$('camExit').click();return} if(shot){if(e.key==='Escape'||e.key==='Enter'||e.key===' ')skipShot();return} if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (modalOn()) return;
  const tag = document.activeElement && document.activeElement.tagName; if (tag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') { if (e.key === ' ') e.preventDefault(); ac(); type(); }
});
// each need button plays its scene the first time that night, then does its normal thing
const needScene = (id, act) => () => { if (mode !== 'desk' || micro || lidShut || modalOn()) return act(); cutaways.play(id, act); };
$('b-sleep').onclick = needScene('bed', startSleep); $('b-food').onclick = needScene('eat', eat); $('b-social').onclick = needScene('call', () => callMom(false)); $('b-grass').onclick = needScene('grass', startGrass);
$('refresh').onclick = () => { if (refreshCd > S.t || mode !== 'desk') return; refreshCd = S.t + 6; S.refresh++; if (S.refresh >= 25) unlock('refresh25'); S.dop = Math.min(100, S.dop + 6); const msgs = ['Still ' + fmt(S.users) + ' users. Refreshing again feels productive.', 'Daily actives: you, Mom and an agent you forgot to stop.', 'Someone in Belgium opened it for 0.4 seconds.', 'Bounce rate: 100%. They bounced so hard.', 'Session length: 3 seconds. A deep connection.'];
  const sp = toScreen(laptopWorld()); pop(sp.x, sp.y - 50, '+6 dopamine', 'big'); if (S.refresh % 3 === 1) toast(esc(pick(msgs))); sfxPop(); };
$('quit').onclick = quit;
$('mute').onclick = () => { muted = !muted; cutaways.mute(muted); $('mute').textContent = muted ? 'Sound off' : 'Sound on'; $('mute').setAttribute('aria-pressed', muted); if(muted)window.speechSynthesis?.cancel(); if (muted && AC) AC.suspend(); if (muted && voNow) { voNow.pause(); hideCap(); } if (muted && thNow) thNow.pause(); };
$('shopBtn').onclick = () => $('shop').classList.toggle('open');
document.addEventListener('pointerdown', e => { if (innerWidth <= 860 && $('shop').classList.contains('open') && !e.target.closest('#shop') && !e.target.closest('#shopBtn') && !e.target.closest('#typeBtn')) $('shop').classList.remove('open'); });
function resize() { const w = innerWidth, h = innerHeight; document.body.classList.toggle('touch', w <= 860); renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); bloom.resolution.set(w / 2, h / 2); if (gtao) gtao.setSize(w, h); }
addEventListener('resize', resize); resize();

// ================= save / boot =================
function save() { S.saved = Date.now(); try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
addEventListener('visibilitychange', () => { if (document.hidden && mode!=='intro') save(); });
window.claude?.hot?.snapshot?.(() => S);
function loadSaved(data) { if (data && data.v === 1) return data; try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && s.v === 1) return s; } catch (e) {} return null; }
function initialProjects(){
 S.building='Finishr';
 S.pending=['Nap Map','To-Do: The Sequel','Find My Coffee','Detroit Drift','Ghost Gym','Snooze Court','MomOS'].map((name,i)=>({name,budget:100,progress:[92,48,28,61,12,34,79][i],parked:0,elapsed:[233,151,43,162,34,94,218][i]}));
}

// ---------- narrated intro: a new model dropped, the race is on, meet the neighbor ----------
const NARR = [
 {k: 'n0', art: '<div class="nbadge">NEW MODEL<br><span>JUST DROPPED</span></div>', t: '11:47 PM', p: 'A brand-new AI model just dropped.'},
 {k: 'n1', still: 'c0', t: 'This is Dev', p: 'He promised his mom he’d go to bed. He meant it. Mostly.'},
 {k: 'n2', art: '<div class="nbadge race">THE RACE<br><span>IS ON</span></div>', t: 'Build something cool, first', p: 'Whoever ships the coolest thing with the new model wins the internet. For about a day.'},
 {k: 'n3', still: 'c3', t: 'The Neighbor', p: 'Across the street. Orange hoodie. Same model. Zero chill. He hasn’t closed his laptop either.'},
 {k: 'n4', art: '<div class="nloop"><b>⌨️ Type</b><i>→</i><b>💾 Code</b><i>→</i><b>📦 Apps</b><i>→</i><b>⬆️ Upgrades</b></div>', t: 'How it works', p: 'Type to write code. Code ships apps. Apps buy upgrades. Upgrades write more code.'},
 {k: 'n5', art: '<div class="nloop goals"><b>🍕 Fed</b><b>💬 Social</b><b>😴 Rested</b><b>🏁 Beat him</b></div>', t: 'Your night', p: 'Keep Dev fed, social and somewhat rested. Ship more apps than the neighbor. Try to go to bed.'}
];
function narrate(done) {
  narrOn = true; thNow?.pause(); $('think').textContent = '';
  let i = -1, timer = 0, over = false; const el = document.createElement('div'); el.id = 'narr';
  el.innerHTML = '<div class="ncard"><div class="nart"></div><div class="ntext"><small></small><h2></h2><p></p><div class="ndots">' + NARR.map(() => '<i></i>').join('') + '</div><div class="row"><button class="pri" id="nNext">Next ▸</button><button id="nSkip">Skip intro</button></div></div></div>';
  document.body.appendChild(el);
  const finish = () => { if (over) return; over = true; narrOn = false; clearTimeout(timer); if (voNow) voNow.pause(); el.classList.add('out'); setTimeout(() => el.remove(), 450); S.introDone = true; save(); done && done(); };
  const step = () => { clearTimeout(timer); if (++i >= NARR.length) return finish(); const n = NARR[i];
    el.querySelector('.nart').innerHTML = n.still && window.stills?.[n.still] ? '<img alt="" src="' + window.stills[n.still] + '">' : n.art || '';
    el.querySelector('small').textContent = (i + 1) + ' / ' + NARR.length; el.querySelector('h2').textContent = n.t; el.querySelector('p').textContent = n.p;
    el.querySelectorAll('.ndots i').forEach((d, j) => d.classList.toggle('on', j <= i));
    const ref = i; el.querySelector('.ncard').classList.remove('in'); void el.offsetWidth; el.querySelector('.ncard').classList.add('in');
    const next = () => { if (ref === i && !over) timer = setTimeout(step, 700); };
    if (muted) timer = setTimeout(step, Math.max(3500, n.p.length * 60)); else vo(n.k, next);
  };
  el.querySelector('#nNext').onclick = step; el.querySelector('#nSkip').onclick = finish;
  step();
}
function begin(fromSave) {director.reset();cutaways.reset(S.cuts||[]);
  if(!fromSave)initialProjects();
  voPreload(); musStart(); mode = 'desk'; closeModal(); $('hud').classList.remove('hide'); ac(); canvas.focus();
  if (!S.building) S.building = genName();
  nextEvent = S.t + rand(45, 60); nextShiny = S.t + rand(30, 50);
  if (!fromSave) { cutaways.play('open', () => narrate(() => { think('One prompt. Then bed. Seven of these don’t count.'); }));  }
  else { const away = (Date.now() - (S.saved || Date.now())) / 1000; if (away > 60) { if (owned('nightai')) { const x = rates().lps * Math.min(away, 7200) * .5; gain(x); toast(`<b>Welcome back.</b> While you were gone, your AI wrote ${fmt(x)} lines. It did not sleep either.`); } else toast(`<b>Welcome back.</b> You were gone ${Math.round(away / 60)} minutes. Nothing got built. Some people buy an AI for that.`); } }
}
function intro(saved) {
  $('ov').classList.add('cover');
  const html=`<div class="eyebrow">✦ &nbsp; THE NIGHT SHIFT &nbsp; / &nbsp; 11:47 PM</div>
  <h2>JUST<br>ONE MORE<br><span>BUILD</span></h2>
  <p>${saved?saved.apps+' shipped. '+((saved.pending?.length||0)+1)+' open. The laptop is still warm.':"Dev has ADHD, three AI subscriptions, one open-source model and eight apps building at once. His laptop hasn’t closed since the first Trump administration."}</p>
  <div class="row"><button class="pri" id="go">${saved?'Continue':'Start the night'} &nbsp; →</button>${saved?'<button id="new">Start over</button>':''}</div>
  <p class="hint">Type or tap to code. Tap PIP for bad advice.</p><button id="direct">▶ Director’s Room</button>`;
  modal(html);
  $('direct').onclick=()=>director.show(muted);$('go').onclick = () => { if (saved) { S = Object.assign(fresh(), saved);if(!saved.outlay){S.billAt=S.t+60;S.knockAt=S.t+30;S.botAt=S.t+12;S.films=[]} if(S.ended){S.ended=false;S.up.final=0;S.loc=Math.max(S.loc,350000)} rebuildWorld(); } else { S.building = genName(); typeChars(30); } begin(!!saved); };
  if (saved) $('new').onclick = () => { S = fresh(saved.relapse || 0); S.building = genName(); rebuildWorld(); try { localStorage.removeItem(SAVE); } catch (e) {} begin(false); };
}
function start(data) {
  $('boot').remove(); setPose('sit'); drawScreen(0);
  const saved = loadSaved(data);
  intro(saved);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if(mode==='intro'){requestAnimationFrame(frame);return}
    tick(dt);
    animate(dt);
    if (screenDirty || window.cutaways?.screenVideo || Math.floor(now / 500) !== Math.floor((now - dt * 1000) / 500)) { drawScreen(now / 1000); screenDirty = false; }
    composer.render();
    if (now > hudAt) { hudAt = now + 120; if (mode !== 'intro') updateHud(); }
    if (now > saveAt) { saveAt = now + 5000; if (mode === 'desk') save(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
window.JOM = {get gfx() { return {scene, moonSpot, shaft, shaftMat, bloom, desat, dust, panelLight, hemi, dir, screenLight, lampLight, renderer, camera}; }, step: (dt = .05, n = 1) => { for (let i = 0; i < n; i++) { if(mode==='intro')return;
    tick(dt); animate(dt); } drawScreen(tAnim); composer.render(); updateHud(); }, get S() { return S; }, get dbg() { return {mode, curStage, wallsK, floatK}; }, setCost: f => { shipCost = f; }, reset: () => { S = fresh(); S.building = genName(); rebuildWorld(); }, gain, ship, tick, rates, shipCost, UPS, cost, buy: id => buy(UPS.find(u => u.id === id)), setMode: m => mode = m, startFinale};
const raw=Uint8Array.from(atob(characterGLB),c=>c.charCodeAt(0));
new GLTFLoader().parseAsync(raw.buffer,'').then(({scene:actor})=>{
 heroStudio=makeStudio(actor);
 start(window.claude?.hot?.data??{});
}).catch(error=>{console.error(error);if($('boot'))$('boot').textContent='Dev could not load. '+error.message});
}
