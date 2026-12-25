/* Habits — personal habit tracker (web prototype). All data stays on this phone in localStorage. */
(function () {
'use strict';

/* ---------- constants ---------- */
var COLORS = { exercise: '#F2622E', nutrition: '#22A04B', sleep: '#4B47C9', meditation: '#0FA294', reading: '#2F7FE0', journal: '#8B5CF6', vice: '#E5484D' };
var HABITS = [
  { key: 'exercise', label: 'Exercise', route: 'exercise' },
  { key: 'nutrition', label: 'Nutrition', route: 'nutrition' },
  { key: 'sleep', label: 'Sleep', route: 'sleep' },
  { key: 'meditation', label: 'Meditate', route: 'meditation' },
  { key: 'reading', label: 'Reading', route: 'reading' },
  { key: 'journal', label: 'Journal', route: 'journal' }
];
var DEFAULT_LIFTS = {
  push: { title: 'Push day', focus: 'Chest · shoulders · triceps', ex: ['Bench press', 'Overhead press', 'Incline DB press', 'Dips', 'Triceps pushdown'] },
  pull: { title: 'Pull day', focus: 'Back · biceps · rear delts', ex: ['Pull-ups', 'Barbell row', 'Lat pulldown', 'Face pull', 'Biceps curl'] },
  legs: { title: 'Leg day', focus: 'Quads · hamstrings · glutes · calves', ex: ['Back squat', 'Romanian deadlift', 'Leg press', 'Leg curl', 'Calf raise'] }
};
var PROMPTS = ['What went well today?', 'What drained your energy today?', 'What is one thing you want to do differently tomorrow?', 'What are you grateful for right now?', 'What is on your mind right now?', 'What did you learn today?'];
var KEY = 'habits.v1';
var APP_VERSION = '0.5'; // bump on each release; a new version wipes saved data on first launch (v0.2-26, v0.3-35, v0.4-25, v0.5-21)
var CHANGES_URL = 'https://claude.ai/artifact/UVAudgN8EbYJTkTJvDD6jA';
var WATER = '#38B2E3', WATER_D = '#0A7FB0', WATER_T = '#DDF2FB', OZ_ML = 29.5735; // v0.4-10
// v0.4-07: vice trackers. Alcohol counts drinks per night; added ones count times (or cigarettes) per day
var VICE_KINDS = {
  alcohol: { name: 'Alcohol', unit: 'drinks', one: 'drink', dayWord: 'night', days: 2, max: 3, icon: 'drink' },
  cigs: { name: 'Cigarettes', unit: 'cigarettes', one: 'cigarette', dayWord: 'day', days: 1, max: 1, icon: 'cigs' },
  weed: { name: 'Weed', unit: 'times', one: 'time', dayWord: 'day', days: 1, max: 1, icon: 'weed' },
  custom: { name: 'Your own', unit: 'times', one: 'time', dayWord: 'day', days: 1, max: 1, icon: 'tag' }
};
var MAX_VICES = 3;
var VAC = '#C99A12'; // v0.3-25: vacation gold
var PLANS = { // v0.2-25: Iraki 2019 (bulk), Barakat 2020 (recomp), Helms 2014 (diet), Morton 2018 (protein)
  bulk: { label: 'Bulk', mult: 1.10, pct: '+10%', gkg: 1.8, what: 'Gain muscle with a small calorie surplus. Expect to gain about 0.25 to 0.5% of body weight a week, mostly muscle if you lift.' },
  recomp: { label: 'Body recomp', mult: 0.93, pct: '−7%', gkg: 2.0, what: 'Build muscle and lose fat slowly at the same time. Eat just under maintenance and keep protein high. Weight stays about the same.' },
  diet: { label: 'Diet', mult: 0.80, pct: '−20%', gkg: 2.4, what: 'Lose fat while keeping muscle. Aim to lose about 0.5 to 1% of body weight a week. Higher protein protects muscle in a deficit.' }
};
function planGoals(plan, weightLbs, maint) { var P = PLANS[plan] || PLANS.recomp; return { protein: Math.round(weightLbs / 2.2046 * P.gkg), kcal: Math.round(maint * P.mult / 10) * 10 }; }
var ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  timer: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14V9.8M9.5 2.5h5M12 2.5v4M18 7.5l1.4-1.4"/>',
  quill: '<path d="M20.5 3.5C12 3.5 6.5 8 6.5 15.5v2C14 17.5 20 12.5 20.5 3.5zM3.5 21l3-4L15 9M10.5 13.2h5"/>',
  pin: '<path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/>',
  dots: '<path d="M12 5.5h.01M12 12h.01M12 18.5h.01"/>',
  minus: '<path d="M5 12h14"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  globe: '<path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M5 7h14M5 17h14"/>',
  palm: '<path d="M2 20.5c3-1.5 6-2 10-2s7 .5 10 2M13 18.5c0-4-.6-7.5-2.6-10.5M10.4 8C9 6 6 5.5 3.5 7M10.4 8C11 5.5 13.6 4 16.5 4.8M10.4 8c2.6-.4 5.4.9 6.8 3.4M10.4 8c-1.6 1.4-2.4 3.8-2 6.2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  today: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
  trends: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  scan: '<path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M8 8v8M11 8v8M14 8v8M17 8v8"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  flame: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5"/>',
  push: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  pull: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  legs: '<path d="M9 3v8l-3 10M15 3v8l3 10"/>',
  cardio: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',
  med: '<path d="M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 20c1-5 4-7 7-7s6 2 7 7"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  drink: '<path d="M7 3h10l-1 9a4 4 0 0 1-8 0zM12 16v5M8 21h8"/>',
  weed: '<path d="M12 21v-7M12 14C10.5 10 10.5 6.5 12 3c1.5 3.5 1.5 7 0 11zM12 14c-3-1.2-6-1.4-9-.6 2.2 2.4 5.4 2.6 9 .6zM12 14c3-1.2 6-1.4 9-.6-2.2 2.4-5.4 2.6-9 .6zM12 14c-2.6-2.4-5.2-4-8-4.6.8 3 3.6 4.6 8 4.6zM12 14c2.6-2.4 5.2-4 8-4.6-.8 3-3.6 4.6-8 4.6z"/>',
  cigs: '<path d="M2 15h15v3H2zM19 15v3M22 15v3M18.5 12c0-2 2-2 2-4.5M21.5 12c0-1.6-1-2.4-1-4"/>',
  tag: '<path d="M4 4h9l7 7-9 9-7-7zM8.5 8.5h.01"/>',
  water: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
  pulse: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  shoe: '<path d="M9 3v8l-3 10M15 3v8l3 10"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
  leaf: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l8-8"/>',
  bed: '<path d="M3 18v-8M3 14h18v4M21 18v-5a3 3 0 0 0-3-3h-7v4"/>',
  wave: '<path d="M3 12c2 0 2-3 4.5-3S10 12 12 12s2-3 4.5-3S19 12 21 12"/>',
  sun: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  glasses: '<path d="M3 14a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM15 14a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM9 14h6M3 14l2-6M21 14l-2-6"/>',
  mark: '<path d="M7 3h10v18l-5-4-5 4z"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  off: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6"/>',
  rain: '<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>',
  ocean: '<path d="M3 10c2 0 2-2 4.5-2S10 10 12 10s2-2 4.5-2S19 10 21 10M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15"/>',
  forest: '<path d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"/>',
  noise: '<path d="M3 12h2l2-5 3 10 3-8 2 6 2-3h4"/>'
};
function ic(name, color, size, sw) {
  return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="' + (sw || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
}

/* ---------- storage ---------- */
var S;
function defaults() {
  return {
    v: 1, appVersion: APP_VERSION, onboarded: false,
    settings: { weightLbs: 165, maint: 2530, plan: 'recomp', units: { weight: 'lbs', dist: 'mi', water: 'oz' }, usdaKey: '', medLen: 10, medSound: 'Rain', medVol: 0.5, medGuide: true, sleepSrc: 'manual', ring: 'protein' },
    goals: { steps: 7000, strength: 3, cardio: 150, kcal: 2350, protein: 150, fiber: 28, water: 100, bottle: 24, sleep: 7, window: 30, med: 10, read: 30, journal: 3 },
    vices: [{ id: 'alcohol', kind: 'alcohol', name: 'Alcohol', days: 2, max: 3 }], off: {},
    days: {}, usuals: [], journal: [], folders: defaultFolders(), books: [], currentBooks: [], lastLift: {}, liftPlan: {}, liftNames: {},
    vacation: { on: false, since: null }, vacDays: {},
    active: null, activeCardio: null, activeRead: null, lastSync: null
  };
}
var pendingUpgrade = null; // set when saved data comes from an older version (v0.2-26)
function load() {
  var d = defaults();
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var s = JSON.parse(raw);
      S = Object.assign(d, s);
      S.settings = Object.assign(defaults().settings, s.settings || {});
      S.goals = Object.assign(defaults().goals, s.goals || {});
      if (!Array.isArray(S.currentBooks)) S.currentBooks = [];
      if (s.currentBook && S.currentBooks.indexOf(s.currentBook) < 0) S.currentBooks.push(s.currentBook);
      delete S.currentBook;
      if (!S.vacation) S.vacation = { on: false, since: null };
      if (!S.vacDays) S.vacDays = {};
      if (!S.liftNames) S.liftNames = {};
      if (!Array.isArray(S.folders) || !folder('daily')) S.folders = defaultFolders();
      S.settings.units = Object.assign(defaults().settings.units, S.settings.units || {});
      if (!Array.isArray(S.vices) || !S.vices.length) S.vices = [{ id: 'alcohol', kind: 'alcohol', name: 'Alcohol', days: n(S.goals.nights) || 2, max: n(S.goals.perNight) || 3 }];
      if (!S.off) S.off = {};
      pendingUpgrade = s.appVersion !== APP_VERSION ? (s.appVersion || '0.1') : null;
      markVacation();
      return;
    }
  } catch (e) { console.warn('load failed', e); }
  S = d;
}
function markVacation() {
  if (!S.vacation || !S.vacation.on) return;
  var k = S.vacation.since || todayKey(), t = todayKey(), guard = 0;
  while (k <= t && guard++ < 400) { S.vacDays[k] = true; k = keyOf(addDays(parseKey(k), 1)); }
}
function isVac(k) { return !!(S.vacDays && S.vacDays[k]); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Storage may be full.'); }
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------- dates ---------- */
function pad(n) { return (n < 10 ? '0' : '') + n; }
function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function todayKey() { return keyOf(new Date()); }
function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var wd = (x.getDay() + 6) % 7; return addDays(x, -wd); }
function weekKeys(d) { var m = monday(d || new Date()); var out = []; for (var i = 0; i < 7; i++) out.push(keyOf(addDays(m, i))); return out; }
var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtTime(ts) { var d = new Date(ts); var h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM'); }
function fmtHM(str) { if (!str) return '—'; var p = str.split(':'); var h = +p[0], m = +p[1]; return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM'); }
function fmtDur(min) { min = Math.round(min || 0); var h = Math.floor(min / 60), m = min % 60; return h ? h + 'h ' + pad(m) + 'm' : m + 'm'; }
function fmtClock(sec) { sec = Math.max(0, Math.floor(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(s); }
function n(x) { var v = parseFloat(x); return isNaN(v) ? 0 : v; }
function comma(x) { return Math.round(x).toLocaleString('en-US'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function dist(mi) { return S.settings.units.dist === 'km' ? (mi * 1.609).toFixed(2) + ' km' : (+mi).toFixed(2) + ' mi'; }

/* ---------- day data ---------- */
function day(k) {
  k = k || todayKey();
  if (!S.days[k]) S.days[k] = { foods: [], workouts: [], reading: [], med: [], drinks: 0 };
  return S.days[k];
}
function peek(k) { return S.days[k] || null; }
function sum(arr, f) { var t = 0; (arr || []).forEach(function (x) { t += f(x); }); return t; }
function totals(k) {
  var d = peek(k); var f = d ? d.foods : [];
  return { kcal: sum(f, function (x) { return n(x.kcal); }), p: sum(f, function (x) { return n(x.p); }), c: sum(f, function (x) { return n(x.c); }), f: sum(f, function (x) { return n(x.f); }), fi: sum(f, function (x) { return n(x.fi); }) };
}
function journalOn(k) { return S.journal.filter(function (e) { return e.date === k && folderOf(e).goal && (e.quick || noteHas(e)); }); } // v0.5-17: only folders that count toward the goal
/* v0.5-17: journal folders */
var JCOLORS = [['Violet', '#6233D6', '#EBE3FD'], ['Orange', '#B5400F', '#FDE3D8'], ['Green', '#146B36', '#DDF2E3'], ['Blue', '#1F63B8', '#DCE9FB'], ['Teal', '#0B7D72', '#D5F1EE'], ['Red', '#B3262C', '#FBE1E2']];
var JICONS = { suitcase: ['Suitcase', 'M4 8h16v11H4zM9 8V5h6v3M4 13h16'], book: ['Book', 'M5 4h13v16H5zM9 4v16M12.5 9h3'], fork: ['Fork and knife', 'M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 12.5V21M17 21v-7M17 14c-2.5 0-2.5-11 0-11z'], cart: ['Cart', 'M4 5h2l2.5 11h9L20 8H7M10 20h.01M16 20h.01'], note: ['Note', 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 9h7M8.5 12.5h4'], bulb: ['Light bulb', 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z'],
  house: ['House', 'M4 11l8-7 8 7M6 10v10h12V10'], heart: ['Heart', 'M12 20C5 15 3.5 11.5 3.5 9a4.3 4.3 0 0 1 8.5-1 4.3 4.3 0 0 1 8.5 1c0 2.5-1.5 6-8.5 11z'], dumbbell: ['Dumbbell', 'M7 7v10M4 9v6M17 7v10M20 9v6M7 12h10'], star: ['Star', 'M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z'], case: ['Briefcase', 'M4 8h16v11H4zM9 8V5h6v3'], money: ['Money', 'M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'] };
function defaultFolders() {
  return [{ id: 'daily', name: 'Daily journal', color: 0, icon: 'book', list: false, goal: true, chapters: [] }, { id: 'recipes', name: 'Recipes', color: 1, icon: 'fork', list: false, goal: false, chapters: ['Breakfast', 'Dinners', 'Snacks'] },
    { id: 'lists', name: 'Shopping lists', color: 2, icon: 'cart', list: true, goal: false, chapters: [] }, { id: 'notes', name: 'Notes', color: 3, icon: 'note', list: false, goal: false, chapters: [] }];
}
function folder(id) { return S.folders.filter(function (f) { return f.id === id; })[0]; }
function folderOf(e) { return folder(e.folder || 'daily') || folder('daily'); }
function fCol(f) { return (JCOLORS[f.color] || JCOLORS[0])[1]; }
function fTint(f) { return (JCOLORS[f.color] || JCOLORS[0])[2]; }
function jic(key, color, size, sw) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="' + (sw || 2.1) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (JICONS[key] || JICONS.note)[1] + '"/></svg>'; }
function fBadge(f, size, r, icon) { return '<span class="fbadge" style="width:' + size + 'px;height:' + size + 'px;border-radius:' + r + 'px;background:' + fTint(f) + '">' + jic(f.icon, fCol(f), icon) + '</span>'; }
function noteBy(id) { return S.journal.filter(function (e) { return e.id === id; })[0]; }
function noteHas(e) { return !!((e.text || '').trim() || (e.title || '').trim()); }
function notes() { return S.journal.filter(noteHas).sort(function (a, b) { return b.t - a.t; }); }
function noteLines(e) { return (e.text || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
function noteTitle(e) { return (e.title || '').trim() || (e.kind === 'list' ? 'Checklist' : noteLines(e)[0]) || 'Untitled'; }
function noteLeft(e) { return (e.items || []).filter(function (x) { return !x.done; }).length; }
function noteBody(e) {
  if (e.kind === 'list') { var open = (e.items || []).filter(function (x) { return !x.done; }); return noteLeft(e) + ' of ' + (e.items || []).length + ' left' + (open.length ? ' · ' + open.slice(0, 3).map(function (x) { return itemParts(x.t)[0].toLowerCase(); }).join(', ') : ''); }
  var L = noteLines(e); if (!(e.title || '').trim()) L = L.slice(1); return L[0] || '';
}
function itemParts(t) { var i = t.lastIndexOf(','); return i > 0 && i < t.length - 1 ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : [t.trim(), '']; } // "Eggs, 18" shows the amount on the right
function syncItems(e) { // a checklist is its lines of text; ticks follow the line they belong to
  if (e.kind !== 'list') return;
  var old = (e.items || []).slice(); e.items = noteLines(e).map(function (t) { var i = old.findIndex(function (x) { return x.t === t; }); return i >= 0 ? old.splice(i, 1)[0] : { t: t, done: false }; });
}
function noteWhen(e) { var k = e.date, tk = todayKey(), d = parseKey(k); if (k === tk) return fmtTime(e.t); if (k > keyOf(addDays(new Date(), -7))) return DOW[d.getDay()]; return MON[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== new Date().getFullYear() ? ', ' + d.getFullYear() : ''); }
function words(t) { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; }
function readMin(k) { var d = peek(k); return d ? sum(d.reading, function (x) { return n(x.min); }) : 0; }
function medMin(k) { var d = peek(k); return d ? sum(d.med, function (x) { return n(x.min); }) : 0; }
function habitProgress(key, k) {
  var g = S.goals, d = peek(k);
  switch (key) {
    case 'exercise': return exerciseDone(k) ? 1 : 0; // v0.3-02: any finished lift or cardio; steps don't count
    case 'nutrition': return nutriProgress(k);
    case 'sleep': return d && d.sleep ? d.sleep.min / (g.sleep * 60) : 0;
    case 'meditation': return medMin(k) / g.med;
    case 'reading': return readMin(k) / g.read;
    case 'journal': return journalOn(k).length ? 1 : 0;
  }
  return 0;
}
function exerciseDone(k) { var d = peek(k); return !!(d && d.workouts.some(function (w) { return !w.quick; })); }
function nutriProgress(k) { // v0.4-19: what closes the nutrition ring
  var g = S.goals, t = totals(k), mode = S.settings.ring || 'protein', d = peek(k);
  if (mode === 'plus') return g.kcal ? t.kcal / g.kcal : 0;
  if (mode === 'minus') { if (!d || !d.foods.length) return 0; return t.kcal <= g.kcal ? 1 : g.kcal / t.kcal; }
  return g.protein ? t.p / g.protein : 0;
}
function ringWord() { return { protein: 'protein', plus: '+calorie', minus: '−calorie' }[S.settings.ring || 'protein']; }
function isOn(key) { return !(S.off && S.off[key]); } // v0.4-16
function activeHabits() { return HABITS.filter(function (h) { return isOn(h.key); }); }
function closedOn(k) { return activeHabits().filter(function (h) { return habitProgress(h.key, k) >= 1; }).length; }
function hasAnyData(k) { var d = peek(k); return !!(d && (d.foods.length || d.workouts.length || d.reading.length || d.med.length || d.steps != null || d.sleep)) || journalOn(k).length > 0; }
// v0.4-07: vice trackers
function viceKind(v) { return VICE_KINDS[v.kind] || VICE_KINDS.custom; }
function viceIcon(v) { return viceKind(v).icon; }
function viceOn() { return isOn('vice') ? S.vices : []; }
function viceCount(k, id) { var d = peek(k); if (!d) return 0; return id === 'alcohol' ? (d.drinks || 0) : ((d.vice && d.vice[id]) || 0); }
function setViceCount(k, id, v) { var d = day(k); v = Math.max(0, v); if (id === 'alcohol') d.drinks = v; else { if (!d.vice) d.vice = {}; d.vice[id] = v; } }
function viceWeek(v, ref) { var ks = weekKeys(ref), days = 0, total = 0, vals = ks.map(function (k) { var c = viceCount(k, v.id); if (c > 0) { days++; total += c; } return c; }); return { keys: ks, days: days, total: total, vals: vals }; }
function viceDayWord(v) { return viceKind(v).dayWord; }
function viceUnit(v, c) { var K = viceKind(v); return c === 1 ? K.one : K.unit; }
function waterOz(k) { var d = peek(k); return d ? n(d.water) : 0; } // v0.4-10: stored in oz
function wUnit() { return S.settings.units.water === 'ml' ? 'ml' : 'oz'; }
function wShow(oz) { return S.settings.units.water === 'ml' ? Math.round(oz * OZ_ML) : Math.round(oz); }
function wFmt(oz) { return comma(wShow(oz)) + ' ' + wUnit(); }
function streak() {
  var c = 0, d = new Date(), guard = 0, all = activeHabits().length;
  if (closedOn(keyOf(d)) < all) d = addDays(d, -1);
  while (guard++ < 3650) { // vacation days neither count nor break the streak (v0.2-24)
    var k = keyOf(d);
    if (isVac(k) && closedOn(k) < all) { d = addDays(d, -1); continue; }
    if (closedOn(k) !== all) break;
    c++; d = addDays(d, -1);
  }
  return c;
}
function liftName(kind) { return (S.liftNames && S.liftNames[kind]) || DEFAULT_LIFTS[kind].title; }
function liftShort(kind) { return (S.liftNames && S.liftNames[kind]) || cap(kind); }
function fromLog() { return route && route.params && route.params.from === 'log'; }
function fl(h) { return h + (h.indexOf('?') >= 0 ? '&' : '?') + 'from=log'; }
function suggestWeight(w) { var v = parseFloat(w); if (!v || /^\+/.test(String(w))) return ''; return Math.max(v + 5, Math.round(v * 1.05 / 5) * 5); }
function bookCover(b, w, h) {
  var cols = ['#2F7FE0', '#174A8A', '#1F63B8', '#5C9BEA', '#0F3A6E'], i = 0, id = String(b.id || b.title || '');
  for (var j = 0; j < id.length; j++) i = (i + id.charCodeAt(j)) % cols.length;
  var letter = esc((String(b.title || '?').trim().charAt(0) || '?').toUpperCase());
  return '<span class="book" aria-hidden="true" style="width:' + w + 'px;height:' + h + 'px;background:' + cols[i] + ';font-size:' + Math.round(h * 0.4) + 'px"><span class="spine"></span>' + letter + '</span>';
}
function weekStats(ref) {
  var ks = weekKeys(ref), strength = {}, cardio = 0, nights = 0, drinks = 0, journal = 0, kinds = {};
  ks.forEach(function (k) {
    var d = peek(k);
    if (d) {
      d.workouts.forEach(function (w) {
        if (w.kind === 'cardio') cardio += n(w.min); else { strength[k] = 1; kinds[w.kind] = 1; }
      });
      if (d.drinks > 0) { nights++; drinks += d.drinks; }
    }
    if (journalOn(k).length) journal++;
  });
  return { keys: ks, strength: Object.keys(strength).length, kinds: kinds, cardio: cardio, nights: nights, drinks: drinks, journal: journal };
}
function nextLift() {
  var w = weekStats(), order = ['push', 'pull', 'legs'];
  var last = null, keys = Object.keys(S.days).sort();
  for (var i = keys.length - 1; i >= 0 && !last; i--) {
    var ws = S.days[keys[i]].workouts.filter(function (x) { return x.kind !== 'cardio'; });
    if (ws.length) last = ws[ws.length - 1].kind;
  }
  for (var j = 1; j <= 3; j++) {
    var cand = order[((last ? order.indexOf(last) : -1) + j) % 3];
    if (!w.kinds[cand]) return cand;
  }
  return order[((last ? order.indexOf(last) : -1) + 1) % 3];
}

/* ---------- ui helpers ---------- */
function ring(size, r, sw, color, p, trackOpacity, inner) {
  var C = 2 * Math.PI * r, f = Math.max(0, Math.min(p, 1)) * C, c = size / 2;
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-opacity="' + (trackOpacity || 0.16) + '" stroke-width="' + sw + '"/>' +
    (f > 0 ? '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + f.toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + c + ' ' + c + ')"/>' : '') + (inner || '') + '</svg>';
}
function tileRing(color, p) {
  return ring(40, 15.7, 5, color, p, 0.16, p >= 1 ? '<path d="M14.3 20.4l3.9 3.9 7.5-7.5" fill="none" stroke="' + color + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' : '');
}
function hdr(title, back, aside) {
  if (fromLog()) back = 'log'; // v0.2-09: pages opened from the Log sheet go back to it
  return '<header class="hdr"><a class="round" href="#' + (back || '') + '" aria-label="Back">' + ic('back', '#111113', 20, 2.4) + '</a><h1>' + esc(title) + '</h1>' + (aside ? '<span class="aside">' + aside + '</span>' : '') + '</header>';
}
function weekDots(vals, color, labels) {
  var ks = weekKeys(), tk = todayKey();
  return '<div class="week">' + ks.map(function (k, i) {
    var v = vals[i], past = k < tk, today = k === tk;
    var bg = v ? color : (past ? '#E9E9EE' : '#FFFFFF');
    var border = today ? '2px solid #111113' : (v || past ? 'none' : '1.5px dashed #C9C9D0');
    return '<div class="d' + (today ? ' today' : '') + '"><span class="c" style="background:' + bg + ';border:' + border + '">' + (labels && labels[i] ? labels[i] : '') + '</span><span class="l">' + 'MTWTFSS'[i] + '</span></div>';
  }).join('') + '</div>';
}
function swRow(key, label, inner, moveId) { // v0.3-04/14/21: swipe left to remove
  return '<div class="swrow" data-swdel="' + key + '"' + (moveId ? ' data-swopen="1"' : '') + '>' + (moveId ? '<span class="swbtns"><button data-act="jMove" data-k="' + moveId + '">Move</button><button data-act="delJournal" data-k="' + moveId + '">Delete</button></span>' : '<span class="swlbl">' + label + '</span>') + '<div class="swin">' + inner + '</div></div>';
}
function bars(items, maxH) {
  var max = Math.max.apply(null, items.map(function (x) { return x.v; }).concat([1]));
  return '<div class="bars" style="height:' + (maxH || 110) + 'px">' + items.map(function (x) {
    return '<div class="b">' + (x.top != null ? '<span class="bn">' + x.top + '</span>' : '') + '<span class="bar" style="height:' + Math.max(4, Math.round(x.v / max * ((maxH || 110) - 36))) + 'px;background:' + x.c + '"></span><span class="bl" style="' + (x.strong ? 'color:#111113' : '') + '">' + x.l + '</span></div>';
  }).join('') + '</div>';
}
function toggleEl(on, act, data) { return '<button class="toggle' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" data-act="' + act + '"' + (data ? ' data-k="' + data + '"' : '') + '></button>'; }
var toastTimer;
function toast(msg) {
  var t = document.querySelector('.toast'); if (t) t.remove();
  t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 2600);
}
function nav(active) {
  return '<nav class="nav" aria-label="Main"><a href="#" class="' + (active === 'today' ? 'on' : '') + '">' + ic('today', 'currentColor', 22) + '<span>Today</span></a>' +
    '<a href="#log' + (active === 'trends' ? '?from=trends' : '') + '" class="plus" aria-label="Log something">' + ic('plus', '#fff', 24, 2.6) + '</a>' +
    '<a href="#trends" class="' + (active === 'trends' ? 'on' : '') + '">' + ic('trends', 'currentColor', 22) + '<span>Trends</span></a></nav>';
}

// v0.5-22: every slide-up sheet closes by swiping down or tapping outside; the handle also closes it when tapped
var GRAB = '<button class="grab" data-act="closeTop" aria-label="Close"></button>';

/* sheets that float over a page without their own address (edit workout, manual entry, folders) */
var SHEET = {};
function openSheet(kind, data) { UI.sheet = Object.assign({ kind: kind }, data || {}); drawSheet(); }
function drawSheet() {
  var old = document.getElementById('dsheet'), y = 0;
  if (old) { y = old.querySelector('.sheet').scrollTop; old.remove(); }
  if (!UI.sheet) return;
  var el = document.createElement('div'); el.id = 'dsheet'; el.className = 'sheet-back' + (old ? ' still' : ''); el.setAttribute('data-act', 'closeDyn');
  el.innerHTML = '<section class="sheet" data-stop="1" role="dialog" aria-label="' + esc(SHEET[UI.sheet.kind].label) + '">' + GRAB + SHEET[UI.sheet.kind].body(UI.sheet) + '</section>';
  document.body.appendChild(el);
  if (y) el.querySelector('.sheet').scrollTop = y;
}
function sheetHead(title, sub) { return '<div style="display:flex;flex-direction:column;gap:2px;margin:0 4px;min-width:0"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">' + title + '</h1>' + (sub ? '<span class="small muted" style="font-size:13px;font-weight:600">' + sub + '</span>' : '') + '</div>'; }
function whenField(label, type, val, act, extra) { return '<label class="wfield"><span>' + label + '</span><input type="' + type + '" value="' + esc(val) + '" data-in="' + act + '"' + (extra || '') + '></label>'; }
function hhmm(ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function stampOf(k, time) { var d = parseKey(k), p = String(time || '').split(':'); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d.getTime(); }

/* ---------- screens ---------- */
var V = {}; // views
var UI = {}; // transient UI state

V.today = function () {
  var tk = todayKey(), now = new Date(), g = S.goals, d = peek(tk) || {};
  var t = totals(tk), done = closedOn(tk), w = weekStats();
  var AH = activeHabits(), NH = AH.length; // v0.4-16: only habits that are on
  var R = 66, CR = 2 * Math.PI * R, seg = CR / NH, gap = NH > 1 ? 14 : 0;
  var segs = AH.map(function (h, i) {
    var p = habitProgress(h.key, tk);
    return '<circle cx="80" cy="80" r="66" fill="none" stroke="' + COLORS[h.key] + '" stroke-opacity="' + (p >= 1 ? 1 : 0.18) + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + Math.max(0.1, seg - gap).toFixed(2) + ' ' + (CR - seg + gap).toFixed(2) + '" stroke-dashoffset="' + (-(i * seg) - gap / 2).toFixed(2) + '"/>';
  }).join('');
  var open = AH.filter(function (h) { return habitProgress(h.key, tk) < 1; }).map(function (h) {
    return { exercise: 'exercise', nutrition: S.settings.ring === 'protein' || !S.settings.ring ? 'protein' : 'calories', sleep: 'sleep', meditation: 'meditation', reading: 'reading', journal: 'journal' }[h.key];
  });
  var nl = nextLift(), liftDue = !w.kinds[nl];
  var summary = open.length === 0 ? 'Every goal is closed. Nice work.' : (open.length === NH && NH > 1 ? 'Nothing closed yet today.' : cap(listJoin(open)) + ' still open.');
  if (liftDue && w.strength < 7 && isOn('exercise')) summary += ' ' + liftName(nl) + ' is due.';
  var st = streak();
  var exTile = { k: 'exercise', value: exerciseDone(tk) ? 'Done' : 'Not yet', sub: d.steps != null ? comma(d.steps) + ' steps' : 'steps not synced' };
  if (S.active) exTile = { k: 'exercise', live: 'workout', href: '#workout/' + S.active.kind, value: fmtClock((Date.now() - S.active.start) / 1000), sub: liftShort(S.active.kind) + ' · live' };
  else if (S.activeCardio) exTile = { k: 'exercise', live: 'cardio', href: '#cardio', value: fmtClock(cardioElapsed(S.activeCardio)), sub: (S.activeCardio.type || 'Cardio') + ' · live' };
  var tiles = [
    exTile,
    S.settings.ring === 'plus' ? { k: 'nutrition', value: comma(t.kcal), sub: 'of ' + comma(g.kcal) + ' kcal' } :
      S.settings.ring === 'minus' ? { k: 'nutrition', value: comma(t.kcal), sub: t.kcal > g.kcal ? 'over ' + comma(g.kcal) + ' kcal' : '≤ ' + comma(g.kcal) + ' kcal' } :
      { k: 'nutrition', value: Math.round(t.p) + ' g', sub: 'of ' + g.protein + ' g protein' },
    { k: 'sleep', value: d.sleep ? fmtDur(d.sleep.min) : '—', sub: d.sleep ? (d.sleep.manual ? 'entered today' : 'from Apple Health') : (S.settings.sleepSrc === 'health' ? 'not synced yet' : 'tap to enter') },
    { k: 'meditation', value: medMin(tk) + ' min', sub: medMin(tk) >= g.med ? 'goal met' : 'of ' + g.med + ' min' },
    { k: 'reading', value: Math.round(readMin(tk)) + ' min', sub: readMin(tk) >= g.read ? 'goal met' : 'of ' + g.read + ' min' },
    { k: 'journal', value: journalOn(tk).length ? 'Done' : 'Not yet', sub: w.journal + ' of ' + g.journal + ' this week' }
  ].filter(function (x) { return isOn(x.k); });
  var html = '<div class="screen has-nav">' +
    '<header class="big-hdr"><div style="display:flex;flex-direction:column;gap:2px"><span class="date">' + DOWL[now.getDay()] + ', ' + MON[now.getMonth()] + ' ' + now.getDate() + '</span><h1>Today</h1></div>' +
    '<a href="#settings" class="round" aria-label="Settings">' + ic('gear', '#111113', 21, 2) + '</a></header>' +
    (S.vacation && S.vacation.on ? '<a href="#settings" class="banner" style="background:#FFF8E6;color:#6B4A00;box-shadow:inset 0 0 0 1.5px ' + VAC + '">Vacation mode is on. These days won\'t count against you. <span class="link" style="color:#6B4A00">Turn it off in Settings</span></a>' : '') +
    (!S.lastSync && S.settings.sleepSrc === 'health' ? '<a href="#health" class="banner">Sleep and steps aren\'t syncing yet. <span class="link">Set up the Apple Health shortcut</span></a>' : '') +
    '<section class="card" style="display:flex;align-items:center;gap:20px;padding:18px 20px">' +
    '<div style="position:relative;width:124px;height:124px;flex-shrink:0"><svg width="124" height="124" viewBox="0 0 160 160" role="img" aria-label="' + done + ' of ' + NH + ' daily goals done"><g transform="rotate(-90 80 80)">' + segs + '</g></svg>' +
    '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center"><span style="font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1">' + done + '<span style="font-size:18px;color:#8A8A92;font-weight:700">/' + NH + '</span></span></div></div>' +
    '<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:20px;font-weight:700;letter-spacing:-.01em">' + done + ' goal' + (done === 1 ? '' : 's') + ' closed</span><span style="font-size:14px;color:#5F5F66;line-height:1.4">' + summary + '</span>' +
    (st > 0 ? '<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600">' + ic('flame', '#F2622E', 14, 2.4) + st + '-day streak</span>' : '') + '</div></section>' +
    '<div class="grid2">' + tiles.map(function (x) {
      var h = HABITS.filter(function (y) { return y.key === x.k; })[0], p = habitProgress(x.k, tk);
      return '<a href="' + (x.href || '#' + h.route) + '" class="tile htile' + (x.live ? ' live' : '') + '">' + ring(46, 18, 6, COLORS[x.k], p, 0.16, p >= 1 ? '<path d="M16.5 23.5l4.5 4.5 8.5-8.5" fill="none" stroke="' + COLORS[x.k] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
        '<div class="htxt"><span class="lbl"><span class="dot" style="width:7px;height:7px;background:' + COLORS[x.k] + '"></span>' + h.label + '</span><span class="num"' + (x.live ? ' data-tick="' + x.live + '"' : '') + '>' + x.value + '</span><span class="small ' + (x.live ? 'livesub' : 'muted') + '">' + esc(x.sub) + '</span></div></a>';
    }).join('') +
    viceTile() + '</div></div>' + nav('today');
  return html;
};
function viceTile() { // v0.4-08: one row per vice
  var vs = viceOn(); if (!vs.length) return '';
  return '<a href="#vice" class="tile" style="grid-column:span 2;display:flex;flex-direction:column;gap:12px;padding:14px 16px">' + vs.map(function (v, i) {
    var w = viceWeek(v), left = Math.max(0, v.days - w.days), dw = viceDayWord(v);
    return (i ? '<div style="height:1px;background:#EEEEF1"></div>' : '') + '<div style="display:flex;align-items:center;gap:14px">' +
      ring(56, 22, 7, COLORS.vice, v.days ? w.days / v.days : (w.days ? 1 : 0), 0.16, '<text x="28" y="33" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#111113">' + w.days + '/' + v.days + '</text>') +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="lbl"><span class="dot" style="background:#E5484D"></span>Vice · ' + esc(v.name.toLowerCase()) + '</span><span class="small muted" style="white-space:nowrap">' + (w.days > v.days ? 'Over by ' + (w.days - v.days) : left + ' ' + dw + (left === 1 ? '' : 's') + ' left this week') + '</span></div>' +
      weekDots(w.vals.map(function (x) { return x > 0; }), '#E5484D', w.vals.map(function (x) { return x ? String(x) : ''; })) + '</div></div>';
  }).join('') + '</a>';
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function listJoin(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

/* Log sheet */
function goalMetToday(k) { // v0.2-07: a Log button fills in once that goal is met today
  var tk = todayKey(), d = peek(tk);
  if (k === 'read') return readMin(tk) >= S.goals.read;
  if (k === 'med') return medMin(tk) >= S.goals.med;
  if (k === 'journal') return journalOn(tk).some(function (e) { return (e.text || '').trim(); });
  return !!(d && d.workouts.some(function (w) { return w.kind === k && !w.quick; }));
}
function logBody() {
  var tk = todayKey(), d = peek(tk) || { workouts: [], reading: [], med: [], drinks: 0 }, nl = nextLift();
  var food = [['Scan', 'scan', '#food?scan=1&from=log'], ['Search', 'search', '#food?from=log'], ['New meal', 'plus', '#food-new?from=log']];
  var wk = ['push', 'pull', 'legs', 'cardio'];
  var rm = Math.round(readMin(tk)), mm = medMin(tk);
  var q = [
    { k: 'read', href: '#reading-session?from=log', label: 'Read', icon: 'book', dark: '#1F63B8', tint: '#DCE9FB', sub: goalMetToday('read') ? 'Goal met' : rm + ' / ' + S.goals.read + ' min' },
    { k: 'med', href: '#meditate?from=log', label: 'Meditate', icon: 'med', dark: '#0B7D72', tint: '#D5F1EE', sub: goalMetToday('med') ? 'Goal met' : mm + ' / ' + S.goals.med + ' min' },
    { k: 'journal', href: '#journal-new?from=log', label: 'Journal', icon: 'pen', dark: '#6233D6', tint: '#EBE3FD', sub: goalMetToday('journal') ? 'Done today' : 'New entry' }
  ].filter(function (x) { return isOn({ read: 'reading', med: 'meditation', journal: 'journal' }[x.k]); });
  var wOz = waterOz(tk), wOn = wOz > 0, bottle = n(S.goals.bottle) || 24;
  // v0.4-11: water counter, one bottle per tap, styled like the drink counter
  var waterBtn = '<div class="qbtn drinkbtn' + (wOn ? ' on' : '') + '" style="height:100px;background:' + (wOn ? WATER_D : '#fff') + ';color:' + (wOn ? '#fff' : '#111113') + '"><button data-act="waterAdd" aria-label="Add a bottle of water. ' + wFmt(wOz) + ' today."><span class="ic" style="background:' + (wOn ? 'rgba(255,255,255,.22)' : WATER_T) + '">' + ic('water', wOn ? '#fff' : WATER_D) + '</span>Water' + (wOn ? '' : '<span class="sub">+' + wFmt(bottle) + '</span>') + '</button>' +
    (wOn ? '<div class="drinkrow"><button data-act="waterSub" aria-label="Remove one bottle">' + ic('minus', '#fff', 14, 3) + '</button><span style="font-size:12px">' + wShow(wOz) + '</span></div>' : '') + '</div>';
  // v0.4-20: one counter per vice
  var viceBtns = viceOn().map(function (v) {
    var c = viceCount(tk, v.id), on = c > 0, label = v.kind === 'alcohol' ? 'Drink' : v.kind === 'cigs' ? 'Cigarette' : v.name;
    return '<div class="qbtn drinkbtn' + (on ? ' on' : '') + '" style="height:104px;background:' + (on ? '#B3262C' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + '"><button data-act="viceAdd" data-k="' + v.id + '" aria-label="Add one ' + esc(viceKind(v).one) + ' of ' + esc(v.name) + '. ' + c + ' logged today."><span class="ic" style="background:' + (on ? 'rgba(255,255,255,.22)' : '#FBE1E2') + '">' + ic(viceIcon(v), on ? '#fff' : '#B3262C') + '</span><span class="qlabel">' + esc(label) + '</span>' + (on ? '' : '<span class="sub">+1 ' + (v.kind === 'alcohol' ? 'tonight' : 'today') + '</span>') + '</button>' +
      (on ? '<div class="drinkrow"><button data-act="viceSub" data-k="' + v.id + '" aria-label="Remove one">' + ic('minus', '#fff', 14, 3) + '</button><span>' + c + '</span></div>' : '') + '</div>';
  }).join('');
  return GRAB + '<div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">Quick Log</h1></div>' +
    (isOn('nutrition') ? '<div style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-label" style="margin:0 4px">Nutrition</h2><div class="grid4">' + food.map(function (f) {
      return '<a href="' + f[2] + '" class="qbtn" style="height:100px;text-align:center;padding:0 4px"><span class="ic" style="background:#DDF2E3">' + ic(f[1], '#146B36') + '</span><span class="qlabel">' + f[0] + '</span></a>';
    }).join('') + waterBtn + '</div></div>' : '') +
    (isOn('exercise') ? '<div style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-label" style="margin:0 4px">Workout</h2><div class="grid4">' + wk.map(function (k) {
      var on = goalMetToday(k), next = k === nl && !on, live = (S.active && S.active.kind === k) || (k === 'cardio' && S.activeCardio);
      var label = k === 'cardio' ? 'Cardio' : liftShort(k);
      return '<a href="#preview/' + k + '?from=log" class="qbtn' + (on ? ' on' : '') + '" aria-label="' + esc(label) + (on ? ', done today' : '') + (live ? ', in progress' : '') + '. Opens a preview." style="height:84px;padding:0 4px;text-align:center;background:' + (on ? '#C2480F' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + ';border:' + (next || live ? '2px solid #F2622E' : 'none') + '"><span class="ic" style="background:' + (on ? 'rgba(255,255,255,.22)' : '#FDE3D8') + '">' + ic(k, on ? '#fff' : '#B5400F') + '</span><span class="qlabel">' + esc(label) + '</span></a>';
    }).join('') + '</div></div>' : '') +
    (q.length || viceBtns ? '<div style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-label" style="margin:0 4px">Habits</h2><div class="grid4">' + q.map(function (x) {
      var on = goalMetToday(x.k);
      return '<a href="' + x.href + '" class="qbtn' + (on ? ' on' : '') + '" style="height:104px;background:' + (on ? x.dark : '#fff') + ';color:' + (on ? '#fff' : '#111113') + '"><span class="ic" style="background:' + (on ? 'rgba(255,255,255,.22)' : x.tint) + '">' + ic(x.icon, on ? '#fff' : x.dark) + '</span>' + x.label + '<span class="sub">' + x.sub + '</span></a>';
    }).join('') +
    viceBtns + '</div></div>' : '');
}
V.log = function () { // v0.3-07: opened from Trends keeps Trends behind the sheet
  return (UI.logFrom === 'trends' ? V.trends() : V.today()) + '<div class="sheet-back" data-act="closeSheet"><section class="sheet" data-stop="1" aria-label="Quick Log">' + logBody() + '</section></div>';
};

/* Trends */
V.trends = function () { // v0.2-21..23
  var range = UI.range === 'Week' ? 'Week' : 'Month', off = UI.trOff || 0, hide = S.trHide || (S.trHide = {}); // v0.3-10: filter is saved
  var now = new Date(), tk = todayKey(), days = [], lead = 0, label;
  if (range === 'Month') {
    var first = new Date(now.getFullYear(), now.getMonth() + off, 1);
    lead = (first.getDay() + 6) % 7;
    for (var d = new Date(first); d.getMonth() === first.getMonth(); d = addDays(d, 1)) days.push(keyOf(d));
    label = MONL[first.getMonth()] + ' ' + first.getFullYear();
  } else {
    var m = addDays(monday(now), off * 7);
    for (var i = 0; i < 7; i++) days.push(keyOf(addDays(m, i)));
    var e = parseKey(days[6]);
    label = MON[m.getMonth()] + ' ' + m.getDate() + ' – ' + (e.getMonth() !== m.getMonth() ? MON[e.getMonth()] + ' ' : '') + e.getDate();
  }
  var AH = activeHabits(), shown = AH.filter(function (h) { return !hide[h.key]; });
  var sz = range === 'Month' ? 40 : 44, CR = 2 * Math.PI * 15, segL = shown.length ? CR / shown.length : 0, gap = shown.length > 1 ? 3.2 : 0;
  var counted = days.filter(function (k) { return k <= tk && !isVac(k); }); // v0.4-04: every day so far counts, vacation days don't
  var cells = '';
  for (i = 0; i < lead; i++) cells += '<span></span>';
  days.forEach(function (k) {
    var fut = k > tk, vac = isVac(k), today = k === tk, segs = '';
    if (!fut) shown.forEach(function (h, j) { // v0.3-11: vacation days still show what was logged
      var ok = habitProgress(h.key, k) >= 1;
      segs += '<circle cx="20" cy="20" r="15" fill="none" stroke="' + COLORS[h.key] + '" stroke-opacity="' + (ok ? 1 : 0.16) + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + Math.max(0.1, segL - gap).toFixed(2) + ' ' + (CR - segL + gap).toFixed(2) + '" stroke-dashoffset="' + (-(j * segL) - gap / 2).toFixed(2) + '"/>';
    });
    var tc = today ? '#111113' : fut ? '#E3E3E8' : 'transparent', tw = today ? 2 : fut ? 1.5 : 0;
    cells += '<span class="calday" style="width:' + sz + 'px;height:' + sz + 'px"><svg width="' + sz + '" height="' + sz + '" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="' + tc + '" stroke-width="' + tw + '"/>' + (vac ? '<circle cx="20" cy="20" r="19" fill="none" stroke="' + VAC + '" stroke-width="1.6" stroke-dasharray="3 2.6"/>' : '') + '<g transform="rotate(-90 20 20)">' + segs + '</g></svg><span style="font-size:' + (range === 'Month' ? 10 : 11) + 'px;font-weight:' + (today ? 800 : 600) + ';color:' + (fut ? '#8A8A92' : '#111113') + '">' + parseKey(k).getDate() + '</span></span>';
  });
  var subs = { exercise: 'any workout', nutrition: { protein: 'protein goal', plus: 'calorie goal reached', minus: 'under calories' }[S.settings.ring || 'protein'], sleep: S.goals.sleep + 'h or more', meditation: S.goals.med + ' min days', reading: S.goals.read + ' min days', journal: 'days with an entry' };
  var C = 2 * Math.PI * 22, atNow = off >= 0;
  var rows = AH.map(function (h, ix) {
    var hit = counted.filter(function (k) { return habitProgress(h.key, k) >= 1; }).length, pct = counted.length ? Math.round(hit / counted.length * 100) : null, on = !hide[h.key];
    return '<div class="trrow" style="opacity:' + (on ? 1 : 0.55) + ';border-bottom:' + (ix < AH.length - 1 ? '1px solid #EEEEF1' : 'none') + '"><a href="#' + h.route + '" class="trlink"><svg width="40" height="40" viewBox="0 0 56 56" aria-hidden="true" style="flex-shrink:0"><circle cx="28" cy="28" r="22" fill="none" stroke="' + COLORS[h.key] + '" stroke-opacity=".16" stroke-width="7"/><circle cx="28" cy="28" r="22" fill="none" stroke="' + COLORS[h.key] + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * (pct || 0) / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 28 28)"/></svg><span class="grow" style="display:flex;flex-direction:column;gap:1px"><span style="font-size:15px;font-weight:700">' + h.label + '</span><span class="small muted">' + subs[h.key] + ' · ' + hit + ' of ' + counted.length + ' day' + (counted.length === 1 ? '' : 's') + '</span></span><span style="font-size:17px;font-weight:800;font-variant-numeric:tabular-nums">' + (pct == null ? '—' : pct + '%') + '</span></a>' +
      '<button class="trdot" role="checkbox" aria-checked="' + on + '" aria-label="' + (on ? 'Hide ' : 'Show ') + h.label + ' in the rings" data-act="trToggle" data-k="' + h.key + '"><span style="background:' + (on ? COLORS[h.key] : '#fff') + ';border:' + (on ? 'none' : '1.5px solid #C9C9D0') + '">' + (on ? ic('check', '#fff', 13, 3.4) : '') + '</span></button></div>';
  }).join('');
  // v0.4-08: Vice tile for the period on screen, one section per vice
  var past = days.filter(function (k) { return k <= tk; });
  var viceSecs = viceOn().map(function (v) {
    var dw = viceDayWord(v), used = 0, total = 0, most = 0, stats, note;
    past.forEach(function (k) { var c = viceCount(k, v.id); if (c > 0) { used++; total += c; most = Math.max(most, c); } });
    if (range === 'Month') {
      var wk = {}, wkOver = {};
      past.forEach(function (k) { var mk = keyOf(monday(parseKey(k))), c = viceCount(k, v.id); wk[mk] = (wk[mk] || 0) + (c > 0 ? 1 : 0); if (c > v.max) wkOver[mk] = true; });
      var wks = Object.keys(wk), okW = wks.filter(function (w) { return wk[w] <= v.days && !wkOver[w]; }).length;
      stats = [[used, v.kind === 'alcohol' ? 'drinking nights' : 'days used'], [total, viceKind(v).unit + ' in all'], [okW + ' of ' + wks.length, 'weeks within limits']];
      note = wks.length - okW ? 'Over your limits ' + (wks.length - okW) + ' week' + (wks.length - okW === 1 ? '' : 's') + ' this month.' : 'Within your limits every week this month.';
    } else {
      stats = [[used + ' of ' + v.days, dw + 's this week'], [total, viceKind(v).unit + ' in all'], [most, 'most in a ' + dw]];
      note = used > v.days || most > v.max ? 'Over your limits this week.' : 'Within your limits' + (off === 0 ? ' so far this week.' : ' that week.');
    }
    return { v: v, stats: stats, note: note };
  });
  var viceHtml = viceSecs.length ? '<a href="#vice" class="card" style="display:flex;flex-direction:column;gap:12px">' + viceSecs.map(function (x, i) {
    return (i ? '<div style="height:1px;background:#EEEEF1"></div>' : '') + '<div style="display:flex;align-items:center;gap:8px"><span class="dot" style="background:#E5484D"></span><h2 style="margin:0;flex:1;font-size:15px;font-weight:700">Vice · ' + esc(x.v.name.toLowerCase()) + '</h2>' + (i ? '' : '<span class="small" style="font-weight:700;color:#B3262C;background:#FDECEC;border-radius:8px;padding:4px 8px">Limits, not a goal</span>') + '</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + x.stats.map(function (v) { return '<div style="background:#F4F4F6;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:2px"><span style="font-size:20px;font-weight:800">' + v[0] + '</span><span class="small muted" style="line-height:1.3">' + v[1] + '</span></div>'; }).join('') + '</div><span class="small muted">' + x.note + '</span>';
  }).join('') + '</a>' : '';
  return '<div class="screen has-nav"><header class="big-hdr"><div style="display:flex;flex-direction:column;gap:2px"><span class="date">' + (range === 'Month' ? 'MONTH VIEW' : 'WEEK VIEW · MONDAY START') + '</span><h1>Trends</h1></div></header>' +
    '<div class="seg">' + ['Week', 'Month'].map(function (r) { return '<button class="' + (r === range ? 'on' : '') + '" data-act="range" data-k="' + r + '">' + r + '</button>'; }).join('') + '</div>' +
    '<section class="card trcal" data-calswipe="tr" data-cannext="' + (atNow ? 0 : 1) + '"><div style="display:flex;align-items:center;gap:4px"><button class="calnav" data-act="trPrev" aria-label="Previous ' + range.toLowerCase() + '">' + ic('back', '#111113', 16, 2.6) + '</button><span style="flex:1;text-align:center;font-size:16px;font-weight:800">' + label + '</span><button class="calnav' + (atNow ? ' off' : '') + '" data-act="trNext" aria-label="Next ' + range.toLowerCase() + '"' + (atNow ? ' aria-disabled="true"' : '') + '>' + ic('chev', atNow ? '#C9C9D0' : '#111113', 16, 2.6) + '</button></div>' +
    '<div class="calslide"><div class="calgrid calhead">' + 'MTWTFSS'.split('').map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
    '<div class="calgrid" role="img" aria-label="Daily goal rings for ' + label + '" style="row-gap:' + (range === 'Month' ? 6 : 0) + 'px">' + cells + '</div></div>' +
    '<div class="callegend"><span><i style="border:2px solid #111113"></i>Today</span><span><i style="border:1.5px dashed ' + VAC + '"></i>Vacation day</span><span>Swipe for other ' + (range === 'Month' ? 'months' : 'weeks') + '</span></div></section>' +
    '<section class="card list" style="padding:4px 8px 4px 16px">' + rows + '</section>' +
    viceHtml + '</div>' + nav('trends');
};

/* Nutrition */
V.nutrition = function () {
  var tk = todayKey(), t = totals(tk), g = S.goals, d = peek(tk);
  var left = g.kcal - t.kcal, pct = Math.round((g.kcal / S.settings.maint - 1) * 100);
  var foods = d ? d.foods : [];
  return '<div class="screen">' + hdr('Nutrition', '', 'Today') +
    '<section class="card" style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:20px"><div style="position:relative;width:180px;height:180px">' +
    ring(180, 70, 16, '#22A04B', t.kcal / g.kcal, 0.14) +
    '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px"><span class="huge">' + comma(Math.abs(left)) + '</span><span class="small muted" style="font-weight:600;font-size:13px">kcal ' + (left >= 0 ? 'left' : 'over') + '</span></div></div>' +
    '<div style="display:flex;justify-content:center;gap:6px;font-size:13px;color:#5F5F66;flex-wrap:wrap"><span><b style="color:#111113">' + comma(t.kcal) + '</b> eaten</span><span>·</span><span>target <b style="color:#111113">' + comma(g.kcal) + '</b></span><span>·</span><span>' + (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct) + '% of maintenance</span></div></section>' +
    '<div class="grid3">' + [['Protein', t.p, g.protein, '#146B36', 'g', ''], ['Fiber', t.fi, g.fiber, '#6CC283', 'g', ''], ['Water', wShow(waterOz(tk)), wShow(n(g.water)), WATER, wUnit(), '#water']].map(function (m) { // v0.4-10
      var tag = m[5] ? 'a href="' + m[5] + '"' : 'div';
      return '<' + tag + ' class="tile" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 8px">' + ring(56, 22, 7, m[3], m[2] ? m[1] / m[2] : 0, 0.16) + '<div style="display:flex;flex-direction:column;align-items:center;gap:1px"><span class="small" style="font-weight:600;color:#3A3A40">' + m[0] + '</span><span style="font-size:17px;font-weight:800">' + comma(m[1]) + '<span style="font-size:12px;color:#5F5F66;font-weight:600"> / ' + comma(m[2]) + ' ' + m[4] + '</span></span></div></' + (m[5] ? 'a' : 'div') + '>';
    }).join('') + '</div>' +
    '<div style="display:flex;gap:20px;padding:0 4px;font-size:13px;color:#5F5F66"><span>Carbs <b style="color:#111113">' + Math.round(t.c) + ' g</b></span><span>Fat <b style="color:#111113">' + Math.round(t.f) + ' g</b></span></div>' +
    '<section class="card list"><div style="display:flex;justify-content:space-between;align-items:baseline;padding-top:10px"><h2 style="margin:0;font-size:15px;font-weight:700">Logged today</h2><span class="small muted">' + foods.length + ' item' + (foods.length === 1 ? '' : 's') + '</span></div>' +
    (foods.length ? foods.map(function (f) {
      return '<div class="row"><div class="grow"><span class="t">' + esc(f.name) + '</span><span class="s">' + Math.round(f.p) + ' g protein · ' + fmtTime(f.t) + (f.serving ? ' · ' + esc(f.serving) : '') + '</span></div><span style="font-size:15px;font-weight:700">' + comma(f.kcal) + '</span><button class="round" style="width:36px;height:36px;box-shadow:none;background:#F4F4F6" data-act="delFood" data-k="' + f.id + '" aria-label="Remove ' + esc(f.name) + '">' + ic('close', '#5F5F66', 14, 2.6) + '</button></div>';
    }).join('') : '<div class="empty">Nothing logged yet today.</div>') + '</section></div>' +
    '<div class="bottom"><a href="#food" class="btn">' + ic('plus', '#fff', 20, 2.4) + 'Log food</a><a href="#water" class="btn sq" style="background:' + WATER_T + ';border-radius:28px" aria-label="Log water">' + ic('water', WATER_D, 22, 2.2) + '</a><a href="#food?scan=1" class="btn light sq" aria-label="Scan a barcode">' + ic('scan', '#111113', 22) + '</a></div>';
};
V.water = function () { // v0.4-10: log water pop-up
  var tk = todayKey(), oz = waterOz(tk), goal = n(S.goals.water), b = n(S.goals.bottle) || 24, left = Math.max(0, goal - oz);
  return V.nutrition() + '<div class="sheet-back" data-act="closeSheet"><section class="sheet" data-stop="1" aria-label="Log water">' + GRAB + '' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">Log water</h1></div>' +
    '<section class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:700">Bottles</span><span class="small muted">' + wFmt(b) + ' each · set in Goals</span></div><div class="stepper"><button data-act="waterSub" aria-label="One bottle less">−</button><span style="font-size:32px;font-weight:800;min-width:40px;text-align:center">' + (Math.round(oz / b * 10) / 10) + '</span><button data-act="waterAdd" aria-label="One more bottle">+</button></div></section>' +
    '<form class="card" data-form="water" style="display:flex;align-items:center;gap:10px"><label class="field grow"><span class="small" style="font-weight:600;color:#3A3A40">Other amount · ' + wUnit() + '</span><input type="number" inputmode="decimal" min="0" step="any" placeholder="' + (wUnit() === 'ml' ? '250' : '8') + '" data-in="waterAmt" aria-label="Other amount in ' + wUnit() + '"></label><button class="btn" style="width:auto;padding:0 20px;align-self:flex-end;height:48px;background:' + WATER_D + '">Add</button></form>' +
    '<p class="note" style="margin:0">' + wFmt(oz) + ' of ' + wFmt(goal) + ' today' + (left > 0 ? ' · ' + wFmt(left) + ' to go' : ' · goal reached') + '. Water is tracked on its own and does not close the ring.</p>' +
    '</section></div>';
};

/* Food log: usuals, search, scan */
function cart() { if (!UI.cart) UI.cart = []; return UI.cart; }
V.food = function (params) {
  if (params.scan && !UI.scanOpened) { UI.scanOpened = true; setTimeout(openScanner, 50); }
  var t = totals(todayKey()), c = cart(), g = S.goals;
  var ck = sum(c, function (x) { return x.kcal; }), cp = sum(c, function (x) { return x.p; }), cf = sum(c, function (x) { return x.fi; });
  var usuals = S.usuals.slice().sort(function (a, b) { return (b.uses || 0) - (a.uses || 0); });
  var inCart = function (id) { return c.some(function (x) { return x.src === id; }); };
  var q = UI.q || '';
  var results = UI.results;
  var list = '';
  if (q && results) {
    list = '<section style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-label">Results</h2><div class="card list">' +
      (UI.searching ? '<div class="empty">Searching…</div>' : results.length ? results.map(function (r, i) {
        var s = r.serving ? r.serving.label : '100 g', k = r.serving ? r.n100.kcal * r.serving.g / 100 : r.n100.kcal, p = r.serving ? r.n100.p * r.serving.g / 100 : r.n100.p;
        return '<div class="row" style="min-height:60px"><div class="grow"><span class="t">' + esc(r.name) + '</span><span class="s">' + (r.brand ? esc(r.brand) + ' · ' : '') + esc(s) + ' · ' + Math.round(k) + ' kcal · ' + Math.round(p) + ' g protein</span></div><button class="add" data-act="pickResult" data-k="' + i + '" aria-label="Add ' + esc(r.name) + '">' + ic('plus', '#146B36', 18, 2.8) + '</button></div>';
      }).join('') : '<div class="empty">' + (UI.searchErr || 'No matches. Try other words, or tap + to make it.') + '</div>') + '</div></section>';
  }
  var filteredUsuals = q ? usuals.filter(function (u) { return u.name.toLowerCase().indexOf(q.toLowerCase()) >= 0; }) : usuals;
  var usualsHtml = '<section style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="sec-label">Your usuals</h2>' + (filteredUsuals.length ? '<span class="small muted" style="margin-right:4px">Swipe left to remove</span>' : '') + '</div><div class="card list">' +
    (filteredUsuals.length ? filteredUsuals.map(function (f) {
      var on = inCart(f.id);
      return swRow('usual|' + f.id, 'Remove', '<div class="row" style="min-height:60px"><div class="grow"><span class="t">' + esc(f.name) + '</span><span class="s">' + (f.serving ? esc(f.serving) + ' · ' : '') + Math.round(f.kcal) + ' kcal · ' + Math.round(f.p) + ' g protein</span></div><button class="add' + (on ? ' on' : '') + '" data-act="toggleUsual" data-k="' + f.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Add ') + esc(f.name) + '">' + (on ? ic('check', '#fff', 18, 3) : ic('plus', '#146B36', 18, 2.8)) + '</button></div>');
    }).join('') : '<div class="empty">' + (q ? 'None of your usuals match.' : 'Foods you add are saved here for one-tap logging.') + '</div>') + '</div></section>';
  var others = c.filter(function (x) { return !x.usual; });
  var cartHtml = others.length ? '<section style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-label">Adding</h2><div class="card list">' + others.map(function (x) {
    return '<div class="row"><div class="grow"><span class="t">' + esc(x.name) + '</span><span class="s">' + esc(x.serving) + ' · ' + Math.round(x.kcal) + ' kcal · ' + Math.round(x.p) + ' g protein</span></div><button class="add on" data-act="uncart" data-k="' + x.cid + '" aria-label="Remove">' + ic('check', '#fff', 18, 3) + '</button></div>';
  }).join('') + '</div></section>' : '';
  var nowT = new Date(), logT = UI.logTime || (pad(nowT.getHours()) + ':' + pad(nowT.getMinutes()));
  return '<div class="screen" style="padding-bottom:270px">' + hdr('Log food', 'nutrition') +
    '<form style="display:flex;gap:8px" data-form="search"><label class="search">' + ic('search', '#5F5F66', 18) + '<input type="search" enterkeyhint="search" placeholder="Search foods" value="' + esc(q) + '" data-in="q" aria-label="Search foods" autocomplete="off"></label>' +
    '<button type="button" class="sqbtn" data-act="scan" aria-label="Scan a barcode">' + ic('scan', '#111113') + '</button><a href="#food-new" class="sqbtn" style="background:#146B36" aria-label="Create a new meal">' + ic('plus', '#fff', 20, 2.4) + '</a></form>' +
    cartHtml + list + usualsHtml + '</div>' +
    '<div class="bottom" style="flex-direction:column"><label class="tile logtime">' + ic('clock', '#146B36', 18, 2.2) + '<span style="flex:1;display:flex;flex-direction:column"><span style="font-size:14px;font-weight:700">Log time</span><span style="font-size:11px;color:#5F5F66">Today only · starts at now</span></span><input type="time" aria-label="Log time" value="' + logT + '" data-in="logTime"></label>' + // v0.3-03
    '<div class="tile" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px"><span class="small" style="font-weight:700;color:#5F5F66">TODAY WITH ' + c.length + ' ITEM' + (c.length === 1 ? '' : 'S') + '</span>' +
    '<div class="grid3" style="gap:8px;font-size:13px;color:#5F5F66"><span><b style="color:#111113;font-size:16px">' + comma(t.kcal + ck) + '</b> / ' + comma(g.kcal) + ' kcal</span><span><b style="color:#111113;font-size:16px">' + Math.round(t.p + cp) + '</b> / ' + g.protein + ' g protein</span><span><b style="color:#111113;font-size:16px">' + Math.round(t.fi + cf) + '</b> / ' + g.fiber + ' g fiber</span></div></div>' +
    '<button class="btn" data-act="addCart" style="flex:0 0 56px"' + (c.length ? '' : ' disabled') + '>Add to today</button></div>';
};

/* amount sheet for a search/scan result */
function amountSheet(r) {
  UI.amount = { r: r, unit: r.serving ? 'serving' : 'g', qty: r.serving ? 1 : 100 };
  renderSheet();
}
function amountCalc() {
  var a = UI.amount, g = a.unit === 'serving' ? a.qty * a.r.serving.g : a.qty, f = g / 100, x = a.r.n100;
  return { kcal: x.kcal * f, p: x.p * f, c: x.c * f, f: x.f * f, fi: x.fi * f, label: a.unit === 'serving' ? (a.qty + ' × ' + a.r.serving.label) : (a.qty + ' g') };
}
function renderSheet() {
  var old = document.getElementById('amount'); if (old) old.remove();
  if (!UI.amount) return;
  var a = UI.amount, v = amountCalc();
  var el = document.createElement('div'); el.id = 'amount'; el.className = 'sheet-back'; el.setAttribute('data-act', 'closeAmount');
  el.innerHTML = '<section class="sheet" data-stop="1">' + GRAB + '<h2 style="margin:0;font-size:20px;font-weight:800">' + esc(a.r.name) + '</h2>' + (a.r.brand ? '<span class="small muted" style="margin-top:-10px">' + esc(a.r.brand) + '</span>' : '') +
    (a.r.serving ? '<div class="seg"><button class="' + (a.unit === 'serving' ? 'on' : '') + '" data-act="amtUnit" data-k="serving">Servings (' + esc(a.r.serving.label) + ')</button><button class="' + (a.unit === 'g' ? 'on' : '') + '" data-act="amtUnit" data-k="g">Grams</button></div>' : '') +
    '<label class="field" style="background:#fff"><span class="small muted" style="font-weight:600">How much (' + (a.unit === 'serving' ? 'servings' : 'grams') + ')</span><input inputmode="decimal" value="' + a.qty + '" data-in="amtQty"></label>' +
    '<div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:4px" id="amtVals">' + amtVals(v) + '</div>' +
    '<label style="display:flex;align-items:center;gap:12px;font-size:14px;font-weight:600"><input type="checkbox" id="amtSave" style="width:22px;height:22px;accent-color:#146B36">Save to Your usuals</label>' +
    '<button class="btn" data-act="amtAdd" style="flex:0 0 56px">Add</button></section>';
  document.body.appendChild(el);
}
function amtVals(v) { return [['kcal', v.kcal], ['protein', v.p], ['carbs', v.c], ['fat', v.f]].map(function (x) { return '<div><div style="font-size:20px;font-weight:800">' + Math.round(x[1]) + '</div><div class="small muted">' + x[0] + (x[0] === 'kcal' ? '' : ' g') + '</div></div>'; }).join(''); }

/* food APIs */
function usdaSearch(q) {
  var key = S.settings.usdaKey || 'DEMO_KEY';
  var url = 'https://api.nal.usda.gov/fdc/v1/foods/search?api_key=' + encodeURIComponent(key) + '&pageSize=25&query=' + encodeURIComponent(q) + '&dataType=' + encodeURIComponent('Foundation,SR Legacy,Branded');
  return fetch(url).then(function (r) { if (r.status === 429) throw new Error('rate'); if (!r.ok) throw new Error('http'); return r.json(); }).then(function (j) {
    return (j.foods || []).map(function (f) {
      var nv = {};
      (f.foodNutrients || []).forEach(function (x) { nv[x.nutrientId] = x.value; });
      var kcal = nv[1008] != null ? nv[1008] : (nv[2047] != null ? nv[2047] : (nv[2048] || 0));
      var srv = null;
      if (f.servingSize && /^(g|grm|ml|mlt)$/i.test(f.servingSizeUnit || '')) srv = { g: f.servingSize, label: (f.householdServingFullText ? f.householdServingFullText + ' (' + Math.round(f.servingSize) + ' g)' : Math.round(f.servingSize) + ' g') };
      return { name: tidy(f.description), brand: f.brandName || f.brandOwner || '', serving: srv, n100: { kcal: kcal || 0, p: nv[1003] || 0, c: nv[1005] || 0, f: nv[1004] || 0, fi: nv[1079] || 0 } };
    }).filter(function (x) { return x.n100.kcal > 0 || x.n100.p > 0; });
  });
}
function tidy(s) { s = String(s || ''); return s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s,(])\w/g, function (m) { return m.toUpperCase(); }) : s; }
function offBarcode(code) {
  return fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name,brands,nutriments,serving_size,serving_quantity').then(function (r) { return r.json(); }).then(function (j) {
    if (!j || j.status !== 1 || !j.product) return null;
    var p = j.product, nu = p.nutriments || {};
    var kcal = nu['energy-kcal_100g'] != null ? nu['energy-kcal_100g'] : (nu.energy_100g ? nu.energy_100g / 4.184 : 0);
    var sq = parseFloat(p.serving_quantity);
    return { name: p.product_name || 'Scanned food', brand: p.brands || '', serving: sq > 0 ? { g: sq, label: p.serving_size || sq + ' g' } : null, n100: { kcal: +kcal || 0, p: +nu.proteins_100g || 0, c: +nu.carbohydrates_100g || 0, f: +nu.fat_100g || 0, fi: +nu.fiber_100g || 0 } };
  });
}
function doSearch() {
  var q = (UI.q || '').trim();
  if (!q) { UI.results = null; render(); return; }
  UI.searching = true; UI.results = []; UI.searchErr = null; render();
  usdaSearch(q).then(function (res) { UI.results = res; }).catch(function (e) {
    UI.results = []; UI.searchErr = e.message === 'rate' ? 'The free food database is busy right now. Try again in a few minutes, or add a free API key in Settings.' : 'Could not reach the food database. Check your connection.';
  }).then(function () { UI.searching = false; render(); });
}

/* barcode scanner */
var scanCtl = null;
function loadScript(src) {
  return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
function openScanner() {
  var el = document.createElement('div'); el.id = 'scanner'; el.className = 'sheet-back'; el.setAttribute('data-act', 'closeScanner');
  el.innerHTML = '<section class="sheet" data-stop="1">' + GRAB + '<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:20px;font-weight:800">Scan a barcode</h2></div>' +
    '<video playsinline muted></video><span class="small muted" id="scanMsg">Starting camera…</span>' +
    '<form data-form="barcode" style="display:flex;gap:8px"><label class="search" style="background:#fff"><input inputmode="numeric" placeholder="Or type the barcode number" data-in="barcode"></label><button class="btn" style="flex:0 0 80px;height:48px">Look up</button></form></section>';
  document.body.appendChild(el);
  var video = el.querySelector('video');
  var ready = window.ZXing ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js');
  ready.then(function () {
    var hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128]);
    var reader = new ZXing.BrowserMultiFormatReader(hints);
    scanCtl = reader;
    document.getElementById('scanMsg').textContent = 'Point the camera at the barcode.';
    return reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, video, function (result) {
      if (result && scanCtl) { var code = result.getText(); closeScanner(); lookupBarcode(code); }
    });
  }).catch(function () { var m = document.getElementById('scanMsg'); if (m) m.textContent = 'Camera not available. Type the number instead, or allow camera access for this site in Settings → Safari.'; });
}
function closeScanner() {
  if (scanCtl) { try { scanCtl.reset(); } catch (e) {} scanCtl = null; }
  var el = document.getElementById('scanner'); if (el) el.remove();
}
function lookupBarcode(code) {
  toast('Looking up ' + code + '…');
  offBarcode(code).then(function (r) {
    if (!r) { toast('Not found. Tap + to make it yourself.'); return; }
    amountSheet(r);
  }).catch(function () { toast('Could not reach the barcode database.'); });
}

/* custom food */
V['food-new'] = function () {
  var c = UI.custom || (UI.custom = { name: '', serving: '', p: '', c: '', f: '', fi: '', kcal: '', last: 'macros' });
  var defs = [['p', 'Protein', '#146B36'], ['c', 'Carbs', '#6CC283'], ['f', 'Fat', '#A3D9B1'], ['fi', 'Fiber', '#2FA84F']];
  return '<div class="screen">' + hdr('New meal', 'food') +
    '<section class="card list"><label class="row"><span style="width:84px;font-size:14px;font-weight:600;color:#5F5F66">Name</span><input class="plain" style="font-size:16px;font-weight:700;height:40px" placeholder="e.g. Chicken burrito bowl" value="' + esc(c.name) + '" data-in="cf.name"></label>' +
    '<label class="row"><span style="width:84px;font-size:14px;font-weight:600;color:#5F5F66">Serving</span><input class="plain" style="font-size:16px;font-weight:600;height:40px" placeholder="1 bowl" value="' + esc(c.serving) + '" data-in="cf.serving"></label></section>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:15px;font-weight:700">Nutrients per serving</h2><span class="small muted">Tap a number to edit</span></div>' +
    '<div class="grid2" style="gap:10px">' + defs.map(function (d) {
      return '<label class="field"><span class="lbl" style="font-size:12px"><span class="dot" style="background:' + d[2] + '"></span>' + d[1] + '</span><span style="display:flex;align-items:baseline;gap:4px"><input inputmode="decimal" placeholder="0" value="' + esc(c[d[0]]) + '" data-in="cf.' + d[0] + '"><span style="font-size:13px;font-weight:600;color:#5F5F66">g</span></span></label>';
    }).join('') + '</div>' +
    '<div style="display:flex;align-items:center;justify-content:space-between;background:#EAF6EE;border-radius:16px;padding:12px 14px"><div style="display:flex;flex-direction:column;gap:2px"><span class="small" style="font-weight:600;color:#146B36">Calories</span><span class="small" style="color:#3A3A40" id="kcalNote">' + (c.last === 'kcal' ? 'Protein, carbs and fat scaled to match' : 'Edit macros or calories, the other follows') + '</span></div>' +
    '<span style="display:flex;align-items:baseline;gap:4px"><input aria-label="Calories per serving" inputmode="numeric" placeholder="0" value="' + esc(c.kcal || cfKcal(c) || '') + '" data-in="cf.kcal" style="width:90px;height:40px;border:none;border-radius:10px;background:#fff;text-align:right;padding:0 8px;font-size:24px;font-weight:800;outline:none"><span style="font-size:13px;font-weight:600;color:#5F5F66">kcal</span></span></div></section>' +
    '<label style="display:flex;align-items:center;gap:12px;padding:0 4px;min-height:44px;font-size:14px;font-weight:600"><input type="checkbox" id="cfSave" style="width:22px;height:22px;accent-color:#146B36">Save to Your usuals for next time</label></div>' +
    '<div class="bottom"><button class="btn" data-act="cfAdd">Add to today</button></div>';
};
function cfKcal(c) { var k = Math.round(n(c.p) * 4 + n(c.c) * 4 + n(c.f) * 9); return k ? String(k) : ''; }

/* Exercise */
/* v0.3-27/28/34: Week/Month calendar for Exercise and Vice */
function setsOf(w) { var d = 0, t = 0; (w.ex || []).forEach(function (e) { e.sets.forEach(function (q) { t++; if (q.done) d++; }); }); return { d: d, t: Math.max(t, w.planned || 0) }; }
function gauge(w, size, icon) { // v0.5-07: fills from the bottom by sets done; cardio has no set plan, so it is always full
  var c = setsOf(w), p = w.kind === 'cardio' || !c.t ? 1 : Math.min(1, c.d / c.t), col = w.kind === 'cardio' ? '#B5400F' : '#F2622E', px = 'width:' + size + 'px;height:' + size + 'px';
  return '<span class="gauge" style="' + px + ';--g:' + col + '"><span class="gi" style="' + px + '">' + ic(w.kind, col, icon, 2.8) + '</span><span class="gf" style="height:' + Math.round(p * size) + 'px"><span class="gi" style="' + px + '">' + ic(w.kind, '#fff', icon, 2.8) + '</span></span></span>';
}
function exListWeek() { // v0.5-06: the week whose workouts are listed under the calendar
  if (UI.exSel) return monday(parseKey(UI.exSel));
  return UI.exCal === 'Month' ? monday(new Date()) : addDays(monday(new Date()), (UI.exCalOff || 0) * 7);
}
function habitCal(which, vc) { // v0.4-06: vc = the vice tracker shown; past days can be tapped
  var key = which === 'ex' ? 'exCal' : 'viceCal', range = UI[key] === 'Month' ? 'Month' : 'Week', off = UI[key + 'Off'] || 0;
  var now = new Date(), tk = todayKey(), days = [], lead = 0, label;
  if (range === 'Month') {
    var first = new Date(now.getFullYear(), now.getMonth() + off, 1);
    lead = (first.getDay() + 6) % 7;
    for (var d = new Date(first); d.getMonth() === first.getMonth(); d = addDays(d, 1)) days.push(keyOf(d));
    label = MONL[first.getMonth()] + ' ' + first.getFullYear();
  } else {
    var m = addDays(monday(now), off * 7);
    for (var i = 0; i < 7; i++) days.push(keyOf(addDays(m, i)));
    var e = parseKey(days[6]);
    label = (off === 0 ? 'This week · ' : '') + MON[m.getMonth()] + ' ' + m.getDate() + ' – ' + (e.getMonth() !== m.getMonth() ? MON[e.getMonth()] + ' ' : '') + e.getDate();
  }
  var isM = range === 'Month', sz = isM ? 34 : 38, atNow = off >= 0, cells = '', sel = which === 'vice' ? (UI.viceSel || tk) : null;
  var wk0 = exListWeek(), listKeys = which === 'ex' ? weekKeys(wk0) : [], thisWk = listKeys[0] === weekKeys()[0];
  for (i = 0; i < lead; i++) cells += '<span></span>';
  days.forEach(function (k) {
    var fut = k > tk, today = k === tk, x = fut ? null : peek(k), bg = fut ? '#FFFFFF' : '#EDEDF1', inner = '';
    var y = null;
    if (x && which === 'ex') {
      var ws = x.workouts.filter(function (y) { return y.kind; }); y = ws[ws.length - 1];
    }
    if (which === 'ex') {
      var on = k === UI.exSel, band = !thisWk && listKeys.indexOf(k) >= 0, dd = parseKey(k), wd = (dd.getDay() + 6) % 7, c = y ? setsOf(y) : null;
      cells += '<button class="hcd hcbtn exday' + (band ? ' band' + (wd === 0 ? ' b0' : wd === 6 ? ' b6' : '') : '') + '"' + (fut ? ' disabled' : ' data-act="exDay" data-k="' + k + '"') + ' aria-pressed="' + on + '" aria-label="' + DOWL[dd.getDay()] + ' ' + MON[dd.getMonth()] + ' ' + dd.getDate() + ', ' + (y ? esc(exTitle(y)) + (y.kind === 'cardio' ? ' ' + Math.round(y.min) + ' minutes' : ', ' + c.d + ' of ' + c.t + ' sets') : 'no workout') + '. Show this week below.">' +
        (y ? '<span class="ghalo"' + (today ? ' style="box-shadow:0 0 0 2px #fff,0 0 0 4px #111113"' : '') + '>' + gauge(y, sz, isM ? 15 : 17) + '</span>' : '<span class="hcc" style="width:' + sz + 'px;height:' + sz + 'px;background:' + bg + ';border:' + (today ? '2px solid #111113' : fut ? '1.5px dashed #C9C9D0' : 'none') + '"></span>') +
        '<span class="exnum' + (on ? ' on' : '') + '" style="font-weight:' + (today || on ? 800 : 600) + (today && !on ? ';color:#111113' : '') + '">' + dd.getDate() + '</span></button>';
      return;
    }
    if (which === 'vice') {
      var vcn = fut ? 0 : viceCount(k, vc.id), isSel = k === sel, pd = parseKey(k);
      if (vcn > 0) { bg = vcn > vc.max ? '#8E1B20' : '#C62F35'; inner = String(vcn); }
      cells += '<button class="hcd hcbtn"' + (fut ? ' disabled' : ' data-act="viceDay" data-k="' + k + '"') + ' aria-label="' + DOWL[pd.getDay()] + ' ' + MON[pd.getMonth()] + ' ' + pd.getDate() + ', ' + vcn + ' ' + viceKind(vc).unit + (fut ? '' : '. Tap to log this day.') + '"' + (isSel ? ' aria-pressed="true"' : '') + '><span class="hcc" style="width:' + sz + 'px;height:' + sz + 'px;background:' + bg + ';border:' + (today ? '2px solid #111113' : fut ? '1.5px dashed #C9C9D0' : 'none') + ';box-shadow:' + (isSel && !today ? '0 0 0 2px #fff,0 0 0 4px #E5484D' : 'none') + '">' + inner + '</span><span style="font-size:10px;font-weight:' + (today || isSel ? 800 : 600) + ';color:' + (today || isSel ? '#111113' : '#6B6B72') + '">' + pd.getDate() + '</span></button>';
      return;
    }
  });
  var legend = which === 'ex' ? [['push', '#F2622E', 'Push'], ['pull', '#F2622E', 'Pull'], ['legs', '#F2622E', 'Legs'], ['cardio', '#B5400F', 'Cardio']].map(function (l) { return '<span><i style="background:' + l[1] + '">' + ic(l[0], '#fff', 10, 3) + '</i>' + l[2] + '</span>'; }).join('') + '<span style="flex-basis:100%;justify-content:center">The fill shows how many of the planned sets you did</span>'
    : '<span><i style="background:#C62F35">' + Math.min(2, vc.max) + '</i>' + cap(viceKind(vc).unit) + ' that ' + viceDayWord(vc) + '</span><span><i style="background:#8E1B20">' + (vc.max + 1) + '</i>Over your daily max</span><span>Tap a past day to log it</span>';
  return '<section class="card hcal" data-calswipe="' + which + '" data-cannext="' + (atNow ? 0 : 1) + '"><div class="seg" role="tablist" aria-label="Calendar range">' + ['Week', 'Month'].map(function (r) { return '<button role="tab" aria-selected="' + (r === range) + '" class="' + (r === range ? 'on' : '') + '" data-act="calRange" data-k="' + which + '|' + r + '">' + r + '</button>'; }).join('') + '</div>' +
    '<div style="display:flex;align-items:center;gap:4px"><button class="calnav" style="width:36px;height:36px" data-act="calPrev" data-k="' + which + '" aria-label="Previous ' + range.toLowerCase() + '">' + ic('back', '#111113', 14, 2.6) + '</button><span style="flex:1;text-align:center;font-size:15px;font-weight:800">' + label + '</span><button class="calnav' + (atNow ? ' off' : '') + '" style="width:36px;height:36px" data-act="calNext" data-k="' + which + '" aria-label="Next ' + range.toLowerCase() + '">' + ic('chev', atNow ? '#C9C9D0' : '#111113', 14, 2.6) + '</button></div>' +
    '<div class="calslide"><div class="calgrid calhead">' + 'MTWTFSS'.split('').map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
    '<div class="calgrid" role="group" aria-label="' + (which === 'ex' ? 'Workouts' : esc(vc.name) + ' per day') + ' for ' + label + '" style="row-gap:' + (which === 'ex' ? 2 : 6) + 'px">' + cells + '</div></div>' +
    '<div class="hclegend">' + legend + '</div></section>';
}
function exTitle(w) { return w.kind === 'cardio' ? (w.type || 'Cardio') : liftShort(w.kind); }
V.exercise = function () {
  var w = weekStats(), g = S.goals, tk = todayKey(), d = peek(tk), nl = nextLift(), m = monday(new Date());
  var split = ['push', 'pull', 'legs', 'cardio'].map(function (k) {
    var doneDay = null;
    if (k !== 'cardio') w.keys.forEach(function (kk) { var x = peek(kk); if (x && x.workouts.some(function (y) { return y.kind === k; })) doneDay = kk; });
    var live = (S.active && S.active.kind === k) || (k === 'cardio' && S.activeCardio);
    var sub = live ? 'In progress' : k === 'cardio' ? Math.round(w.cardio) + '/' + g.cardio + ' min' : (doneDay ? 'Done ' + DOW[parseKey(doneDay).getDay()] : (k === nl ? 'Up next' : 'Not yet'));
    var done = !!doneDay && !live, next = (k === nl && !done) || live;
    var label = k === 'cardio' ? 'Cardio' : liftShort(k);
    return '<a href="#preview/' + k + '" class="tile" aria-label="Preview ' + esc(label) + ', ' + sub + '" style="padding:12px 10px;display:flex;flex-direction:column;gap:4px;min-height:84px;justify-content:space-between;background:' + (done ? '#F2622E' : '#fff') + ';border:' + (next ? '2px solid #F2622E' : done ? 'none' : '1px solid #E3E3E8') + ';color:' + (done ? '#fff' : '#111113') + '"><span style="font-size:' + (label.length > 7 ? 13 : 15) + 'px;font-weight:800;line-height:1.15;overflow-wrap:anywhere">' + esc(label) + '</span><span class="small" style="font-weight:600;color:' + (done ? '#fff' : next ? '#B5400F' : '#5F5F66') + '">' + sub + '</span></a>';
  }).join('');
  var hist = [], lk = weekKeys(exListWeek()), thisWk = lk[0] === w.keys[0], ls = parseKey(lk[0]), le = parseKey(lk[6]);
  lk.forEach(function (k) { var x = peek(k); if (x) x.workouts.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (y) { hist.push({ k: k, w: y }); }); });
  hist.reverse();
  var lab = thisWk ? 'This week' : MON[ls.getMonth()] + ' ' + ls.getDate() + ' – ' + (le.getMonth() !== ls.getMonth() ? MON[le.getMonth()] + ' ' : '') + le.getDate();
  var active = S.active;
  return '<div class="screen">' + hdr('Exercise', '', 'Week of ' + MON[m.getMonth()] + ' ' + m.getDate()) +
    (active ? '<a href="#workout/' + active.kind + '" class="banner" style="background:#FDE3D8;color:#9A3509"><b>' + esc(liftName(active.kind)) + ' in progress.</b> Tap to go back to it.</a>' : '') +
    (S.activeCardio ? '<a href="#cardio" class="banner" style="background:#FDE3D8;color:#9A3509"><b>' + esc(S.activeCardio.type || 'Cardio') + ' in progress.</b> Tap to go back to it.</a>' : '') +
    '<div class="grid3" style="gap:12px">' +
    [['Strength', w.strength, g.strength, 'days'], ['Cardio', Math.round(w.cardio), g.cardio, 'min'], ['Steps today', d && d.steps != null ? d.steps : 0, g.steps, '']].map(function (x) {
      return '<div class="tile" style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">' + ring(40, 15.7, 5, '#F2622E', x[1] / x[2]) + '<span class="small" style="font-weight:600;color:#3A3A40">' + x[0] + '</span><span style="font-size:15px;font-weight:800">' + comma(x[1]) + '<span class="small muted" style="font-weight:600"> / ' + comma(x[2]) + (x[3] ? ' ' + x[3] : '') + '</span></span></div>';
    }).join('') + '</div>' +
    habitCal('ex') +
    '<h2 class="sec-label">Start a workout</h2><div class="grid4" style="gap:8px">' + split + '</div><p class="note" style="margin-top:-6px">Tap one to preview it, then start from there.</p>' +
    '<div class="exhead"><h2 class="sec-label" style="margin:0">' + lab + '</h2>' + (thisWk ? '' : '<button data-act="exThis">Back to this week</button>') + '</div><section class="card list exlist">' + (hist.length ? hist.map(function (h) {
      var y = h.w, dt = parseKey(h.k), c = setsOf(y), title = exTitle(y) + ' · ' + DOW[dt.getDay()] + (thisWk ? '' : ' ' + dt.getDate());
      var sub = y.kind === 'cardio' ? (y.dist ? dist(y.dist) + ' · ' : '') + 'finished ' + fmtTime(y.t) : (y.ex && y.ex.length ? y.ex.map(function (e) { return e.name; }).slice(0, 2).join(', ') : 'Quick log') + (y.min ? ' · ' + Math.round(y.min) + ' min' : '');
      return '<div class="row' + (h.k === UI.exSel ? ' sel' : '') + '"><button class="exopen" data-act="exOpen" data-k="' + h.k + '|' + y.id + '" aria-label="Edit ' + esc(title) + '">' + gauge(y, 34, 15) + '<span class="grow"><span class="t">' + esc(title) + '</span><span class="s">' + esc(sub) + '</span></span><span style="font-size:13px;font-weight:700;color:#5F5F66;white-space:nowrap">' + (y.kind === 'cardio' ? Math.round(y.min) + ' min' : c.t ? c.d + '/' + c.t + ' sets' : '') + '</span></button><button class="extrash" data-act="delWorkout" data-k="' + h.k + '|' + y.id + '" aria-label="Delete ' + esc(title) + '">' + ic('trash', '#6B6B72', 17) + '</button></div>';
    }).join('') : '<div class="empty">No workouts logged this week.</div>') + '</section>' + (hist.length ? '<p class="note" style="margin-top:-6px">Tap a workout to fix its day, time or sets.</p>' : '') + '</div>';
};

/* v0.5-03/04: edit a past workout; works on a copy until Save changes */
SHEET.workout = {
  label: 'Edit workout',
  body: function (u) {
    var w = u.w, C = w.kind === 'cardio', c = setsOf(w);
    return '<div style="display:flex;align-items:center;gap:12px;margin:0 4px"><span id="edG">' + gauge(w, 48, 21) + '</span><div style="min-width:0"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">' + esc(C ? (w.type || 'Cardio') : liftName(w.kind)) + '</h1><span id="edN" class="small muted" style="font-size:13px;font-weight:600">' + (C ? 'Cardio' : c.d + ' of ' + c.t + ' sets done') + '</span></div></div>' +
      '<div class="wgrid3">' + whenField('Day', 'date', u.day, 'edDay', ' max="' + todayKey() + '"') + whenField('Finished at', 'time', u.time, 'edTime') + whenField('Minutes', 'number', u.min, 'edMin', ' inputmode="numeric" min="0" max="1440"') + '</div>' +
      (C ? '<div role="radiogroup" aria-label="Type" class="grid4" style="gap:8px">' + ['Run', 'Walk', 'Bike', 'Other'].map(function (t) { var on = t === w.type; return '<button class="pill" role="radio" aria-checked="' + on + '" style="height:44px;border-radius:22px;background:' + (on ? '#B5400F' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + ';border:' + (on ? 'none' : '1px solid #E3E3E8') + '" data-act="edType" data-k="' + t + '">' + t + '</button>'; }).join('') + '</div>' + whenField('Distance (' + S.settings.units.dist + ')', 'number', u.dist, 'edDist', ' inputmode="decimal" min="0" step="any" placeholder="0.0"') :
        (w.ex || []).map(function (e, i) {
          var dn = e.sets.filter(function (q) { return q.done; }).length;
          return '<div class="edex"><div class="edh"><h3>' + esc(e.name) + '</h3><span style="color:' + (dn === e.sets.length ? '#B5400F' : '#5F5F66') + '">' + dn + '/' + e.sets.length + '</span></div>' + e.sets.map(function (q, j) {
            var k = i + '|' + j, l = esc(e.name) + ' set ' + (j + 1);
            return '<div class="edset' + (q.done ? ' on' : '') + '"><b>' + (j + 1) + '</b><label><input inputmode="numeric" value="' + esc(q.r) + '" data-in="edR" data-k="' + k + '" aria-label="' + l + ' reps"><i>reps</i></label><label><input inputmode="decimal" value="' + esc(q.w) + '" data-in="edW" data-k="' + k + '" aria-label="' + l + ' pounds"><i>lbs</i></label><button data-act="edDone" data-k="' + k + '" aria-pressed="' + !!q.done + '" aria-label="' + l + ' done">' + ic('check', q.done ? '#fff' : '#8A8A92', 18, 3) + '</button></div>';
          }).join('') + '</div>';
        }).join('')) +
      '<button class="btn stick" data-act="edSave">Save changes</button>';
  }
};
function lastOfKind(kind) { var best = null; Object.keys(S.days).forEach(function (k) { S.days[k].workouts.forEach(function (w) { if (w.kind === kind && !w.quick && (!best || w.t > best.t)) best = w; }); }); return best; }
function liftPlan(kind) {
  var last = S.lastLift[kind];
  if (last && last.length) return last.map(function (e) { return { name: e.name, raise: false, raiseToday: !!e.raise, lastW: e.sets && e.sets[0] ? e.sets[0].w : '', sets: e.sets.map(function (s) { return { w: s.w, r: s.r, done: false }; }) }; });
  return DEFAULT_LIFTS[kind].ex.map(function (name) { return { name: name, raise: false, sets: [0, 1, 2].map(function () { return { w: '', r: '', done: false }; }) }; });
}
function lastLiftDate(kind) {
  var keys = Object.keys(S.days).sort();
  for (var i = keys.length - 1; i >= 0; i--) if (S.days[keys[i]].workouts.some(function (w) { return w.kind === kind; })) return parseKey(keys[i]);
  return null;
}
/* v0.2-16: preview sheet before a workout */
V.preview = function (params, kind) {
  var base = fromLog() ? V.today() : V.exercise(), body;
  if (kind === 'cardio') {
    var w = weekStats(), type = (S.activeCardio && S.activeCardio.type) || UI.cardioType || 'Run', lastC = null;
    Object.keys(S.days).sort().forEach(function (k) { S.days[k].workouts.forEach(function (x) { if (x.kind === 'cardio' && !x.quick) lastC = { k: k, w: x }; }); });
    var left = Math.max(0, S.goals.cardio - Math.round(w.cardio));
    body = GRAB + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div style="display:flex;flex-direction:column;gap:2px"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">Cardio</h1><span class="small muted" style="font-size:13px;font-weight:600">' + Math.round(w.cardio) + ' of ' + S.goals.cardio + ' min this week' + (left ? ' · ' + left + ' to go' : '') + '</span></div></div>' +
      (S.activeCardio ? '' : '<div style="display:flex;gap:8px">' + ['Run', 'Walk', 'Bike', 'Other'].map(function (t) { var on = t === type; return '<button class="pill" style="flex:1;height:44px;background:' + (on ? '#B5400F' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + ';border:' + (on ? 'none' : '1px solid #E3E3E8') + '" data-act="cardioType" data-k="' + t + '">' + t + '</button>'; }).join('') + '</div>') +
      '<section class="card list"><div class="row"><span class="grow t" style="font-weight:600;color:#3A3A40">Last session</span><span style="font-size:14px;font-weight:800">' + (lastC ? esc(lastC.w.type || 'Cardio') + ' · ' + DOW[parseKey(lastC.k).getDay()] + (lastC.w.dist ? ' · ' + dist(lastC.w.dist) : '') + ' · ' + Math.round(lastC.w.min) + ' min' : 'None yet') + '</span></div><div class="row"><span class="grow t" style="font-weight:600;color:#3A3A40">Distance and steps</span><span class="small muted" style="font-weight:700">Type distance for now</span></div></section>' +
      (S.activeCardio ? '<a class="btn" href="' + (fromLog() ? fl('#cardio') : '#cardio') + '">' + ic('play', '#fff', 20, 2.4) + 'Back to ' + esc(S.activeCardio.type || 'cardio').toLowerCase() + '</a>' : '<button class="btn" data-act="startCardio">' + ic('play', '#fff', 20, 2.4) + 'Start ' + type.toLowerCase() + '</button>');
  } else {
    if (!DEFAULT_LIFTS[kind]) return V.exercise();
    var live = S.active && S.active.kind === kind, plan = live ? S.active.ex : liftPlan(kind);
    var nSets = sum(plan, function (e) { return e.sets.length; }), ld = lastLiftDate(kind);
    body = GRAB + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-.02em">' + esc(liftName(kind)) + '</h1><span class="small muted" style="font-size:13px;font-weight:600">' + DEFAULT_LIFTS[kind].focus + '</span></div></div>' +
      '<div class="pills"><span class="chip" style="background:#FDE3D8;color:#9A3509;box-shadow:none;font-weight:700">' + plan.length + ' exercises</span><span class="chip" style="font-weight:700">' + nSets + ' sets</span>' + (ld ? '<span class="chip">Last: ' + DOW[ld.getDay()] + ', ' + MON[ld.getMonth()] + ' ' + ld.getDate() + '</span>' : '') + (live ? '<span class="chip" style="background:#F2622E;color:#fff">In progress</span>' : '') + '</div>' +
      '<section class="card list">' + (plan.length ? plan.map(function (e) {
        var reps = e.sets.length && e.sets[0].r ? e.sets[0].r : '—', wt = e.sets.length && e.sets[0].w ? e.sets[0].w : '';
        var sug = e.raiseToday ? suggestWeight(e.lastW) : '';
        return '<div class="row" style="min-height:58px"><div class="grow"><span class="t">' + esc(e.name) + '</span>' + (e.raiseToday ? '<span class="small" style="font-weight:700;color:#9A3509;display:inline-flex;align-items:center;gap:4px">' + ic('up', '#9A3509', 12, 3) + 'Raise today' + (sug ? ' · try ' + sug + ' lbs' : '') + '</span>' : '') + '</div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:1px"><span style="font-size:15px;font-weight:800">' + e.sets.length + ' × ' + esc(reps) + '</span><span class="small muted">' + (wt ? esc(/^\+/.test(wt) ? 'bodyweight ' + wt : wt) + ' lbs' : 'no weight yet') + '</span></div></div>';
      }).join('') : '<div class="empty">No exercises yet. Start the workout to add some.</div>') + '</section>' +
      '<p class="note">Sets, reps and weights carry over from last time. To change anything, start the workout and edit it there.</p>' +
      '<a class="btn" style="flex:0 0 56px" href="' + (fromLog() ? fl('#workout/' + kind) : '#workout/' + kind) + '">' + ic('play', '#fff', 20, 2.4) + (live ? 'Resume workout' : 'Start workout') + '</a>';
  }
  return base + '<div class="sheet-back" data-act="closeSheet"><section class="sheet" data-stop="1" aria-label="Workout preview">' + body + '</section></div>';
};
V.workout = function (params, kind) {
  if (!DEFAULT_LIFTS[kind]) return V.exercise();
  if (!S.active || S.active.kind !== kind) {
    if (S.active && S.active.kind !== kind) { UI.switchFrom = S.active.kind; }
    S.active = { kind: kind, start: Date.now(), ex: liftPlan(kind), id: uid() }; save();
  }
  var a = S.active, info = DEFAULT_LIFTS[kind], back = fromLog() ? 'log' : 'exercise';
  var title = UI.renaming ? '<form data-form="rename" style="display:flex;gap:6px;align-items:center"><input class="renamein" data-in="renameIn" value="' + esc(UI.renameDraft != null ? UI.renameDraft : liftName(kind)) + '" aria-label="Workout name" maxlength="24"><button class="pill" style="height:38px;background:#111113;color:#fff;border:none">Save</button></form>'
    : '<button class="titlebtn" data-act="startRename" aria-label="Rename ' + esc(liftName(kind)) + '"><span>' + esc(liftName(kind)) + '</span>' + ic('pen', '#8A8A92', 14, 2.4) + '</button>';
  return '<div class="screen" style="padding-bottom:140px">' +
    '<header class="hdr"><a class="round" href="#' + back + '" aria-label="Back">' + ic('back', '#111113', 20, 2.4) + '</a><div style="flex:1;min-width:0;display:flex;flex-direction:column">' + title + '<span class="small muted" style="font-weight:600">' + info.focus + '</span></div><span class="livetimer" role="timer"><span class="ldot"></span><span data-tick="workout">' + fmtClock((Date.now() - a.start) / 1000) + '</span></span></header>' +
    a.ex.map(function (e, ei) {
      var sug = e.raiseToday ? suggestWeight(e.lastW) : '';
      var allOn = e.sets.length && e.sets.every(function (s) { return s.done; });
      var nameEl = UI.exRen === ei ? '<form data-form="exRename" style="flex:1;display:flex;gap:6px;align-items:center;margin-right:8px"><input class="renamein" data-in="exRenIn" value="' + esc(UI.exRenDraft != null ? UI.exRenDraft : e.name) + '" aria-label="Exercise name" maxlength="40"><button class="pill" style="height:38px;background:#111113;color:#fff;border:none">Save</button></form>'
        : '<button class="exname" data-act="exRename" data-k="' + ei + '" aria-label="Rename ' + esc(e.name) + '">' + esc(e.name) + '</button>'; // v0.3-31
      return '<section class="card excard" data-ei="' + ei + '" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:center">' + nameEl + '<button class="small muted" style="font-weight:700;padding:8px 0 8px 12px" data-act="delExercise" data-k="' + ei + '">Remove</button></div>' +
        (e.raiseToday ? '<div class="raisenote">' + ic('up', '#9A3509', 16, 2.8) + '<span>You flagged this to raise.' + (sug ? ' Try <b>' + sug + ' lbs</b> (last ' + esc(e.lastW) + ').' : ' Add weight or reps today.') + '</span></div>' : '') +
        '<table class="sets"><thead><tr><th style="width:40px">SET</th><th>REPS</th><th>LBS</th><th style="width:40px"><button class="allchk' + (allOn ? ' on' : '') + '" data-act="allSets" data-k="' + ei + '" aria-pressed="' + !!allOn + '" aria-label="' + (allOn ? 'Uncheck' : 'Check') + ' all sets of ' + esc(e.name) + '">ALL</button></th></tr></thead><tbody>' + // v0.3-32
        e.sets.map(function (s, si) {
          return '<tr class="setrow' + (s.done ? ' done' : '') + '" data-swipe="' + ei + '|' + si + '"><td style="font-weight:700;color:#5F5F66">' + (si + 1) + '</td><td><input inputmode="numeric" value="' + esc(s.r) + '" placeholder="—" data-in="set.r" data-k="' + ei + '|' + si + '" aria-label="Reps, set ' + (si + 1) + '"></td><td><input inputmode="decimal" value="' + esc(s.w) + '" placeholder="—" data-in="set.w" data-k="' + ei + '|' + si + '" aria-label="Weight, set ' + (si + 1) + '"></td><td><button class="chk' + (s.done ? ' on' : '') + '" data-act="setDone" data-k="' + ei + '|' + si + '" aria-pressed="' + s.done + '" aria-label="Set ' + (si + 1) + ' done">' + ic('check', s.done ? '#fff' : '#B8B8BF', 18, 3) + '</button></td></tr>';
        }).join('') + '</tbody></table>' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><button class="raisebtn" data-act="addSet" data-k="' + ei + '" aria-label="Add a set to ' + esc(e.name) + '">' + ic('plus', '#5F5F66', 14, 2.8) + 'Add set</button>' +
        '<button class="raisebtn' + (e.raise ? ' on' : '') + '" data-act="toggleRaise" data-k="' + ei + '" aria-pressed="' + !!e.raise + '" aria-label="Raise ' + esc(e.name) + ' weight next time">' + ic('up', e.raise ? '#fff' : '#5F5F66', 14, 2.8) + 'Raise</button></div></section>';
    }).join('') +
    '<p class="note">Swipe a set left to delete it. Tap ALL to check every set. Tap an exercise name to rename it. Press and hold an exercise, then drag to reorder. Turn on Raise to get a heavier suggestion next time.</p>' +
    '<form class="card" style="display:flex;gap:8px;padding:10px" data-form="addExercise"><input class="plain" style="font-size:15px;padding:0 8px" placeholder="New exercise name" data-in="newEx"><button class="pill" style="background:#111113;color:#fff;border:none">Add</button></form>' +
    '<button class="small muted" style="font-weight:700;align-self:center;padding:8px" data-act="discardWorkout">Discard this workout</button></div>' +
    '<div class="bottom"><button class="btn" data-act="finishWorkout">Finish workout</button></div>';
};

/* Cardio */
function cardioElapsed(c) { var end = c.pausedAt || Date.now(); return (end - c.start - (c.pausedTotal || 0)) / 1000; }
V.cardio = function () { // v0.3-29/30: session screen in the meditation style, type locked once started
  var c = S.activeCardio, w = weekStats(), type = (c && c.type) || UI.cardioType || 'Run', back = fromLog() ? 'log' : 'exercise';
  var el = c ? cardioElapsed(c) : 0, paused = c && c.pausedAt;
  var before = Math.round(w.cardio), goal = S.goals.cardio || 1, R = 140, C = 2 * Math.PI * R;
  var fBefore = Math.min(before / goal, 1) * C, fNow = Math.min((before + el / 60) / goal, 1) * C;
  var status = c ? '<span class="cstat"><span style="background:' + (paused ? '#8A6A58' : '#7A2C08') + '"></span>' + (paused ? 'Paused' : 'Live') + '</span>' : '<span style="min-width:44px"></span>';
  var typeEl = c ? '<span class="ctype" aria-label="Type: ' + esc(type) + '. It can\'t be changed once started.">' + ic('cardio', '#3B1D0E', 16, 2.4) + esc(type) + ic('lock', '#7A4A2E', 12, 2.6) + '</span>' : '<span class="ctype">' + ic('cardio', '#3B1D0E', 16, 2.4) + 'Cardio</span>';
  var d = c && n(c.dist) ? n(c.dist) : 0, pace = d && el > 60 ? el / 60 / d : 0;
  return '<div class="cardio-screen"><div class="screen" style="align-items:center;gap:22px;padding-bottom:120px">' +
    '<header class="hdr" style="align-self:stretch;justify-content:space-between"><a class="round" style="background:rgba(255,255,255,.7);box-shadow:none" href="#' + back + '" aria-label="Back">' + ic('back', '#3B1D0E', 20, 2.4) + '</a>' + typeEl + status + '</header>' +
    (c ? '' : '<div style="align-self:stretch;display:flex;gap:8px">' + ['Run', 'Walk', 'Bike', 'Other'].map(function (t) { var on = t === type; return '<button class="pill" style="flex:1;height:44px;background:' + (on ? '#7A2C08' : 'rgba(255,255,255,.7)') + ';color:' + (on ? '#fff' : '#3B1D0E') + ';border:none" data-act="cardioType" data-k="' + t + '">' + t + '</button>'; }).join('') + '</div>') +
    '<div class="cring"><svg viewBox="0 0 300 300" role="img" aria-label="' + before + ' of ' + goal + ' weekly cardio minutes before this session"><circle cx="150" cy="150" r="124" fill="#FFFFFF" fill-opacity=".45"/><g transform="rotate(-90 150 150)" fill="none" stroke-width="14" stroke-linecap="round"><circle cx="150" cy="150" r="140" stroke="#9A3509" stroke-opacity=".16"/>' +
    (fNow > 0 ? '<circle cx="150" cy="150" r="140" stroke="#F2A27E" stroke-dasharray="' + fNow.toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + (fBefore > 0 ? '<circle cx="150" cy="150" r="140" stroke="#9A3509" stroke-dasharray="' + fBefore.toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</g></svg>' +
    '<div class="cin"><span style="font-size:13px;font-weight:700;color:#7A4A2E;letter-spacing:.06em">ELAPSED</span><span class="ctimer" role="timer" data-tick="cardio">' + fmtClock(el) + '</span><span style="font-size:14px;font-weight:600;color:#7A4A2E">' + before + ' of ' + goal + ' min this week</span></div></div>' +
    (c ? '<div class="cstats"><label><span>Distance (' + S.settings.units.dist + ')</span><input inputmode="decimal" placeholder="0.0" value="' + esc(c.dist || '') + '" data-in="cardioDist" aria-label="Distance"></label><div><span>Avg pace</span><b>' + (pace ? Math.floor(Math.round(pace * 60) / 60) + ':' + pad(Math.round(pace * 60) % 60) : '—') + '<i> /' + S.settings.units.dist + '</i></b></div></div>' +
      '<p class="note" style="margin:0;color:#7A4A2E;text-align:center">Type is set when you press Start. Type distance for now; steps and distance come from Apple Health in the real app.</p>'
      : '<p class="note" style="margin:0;color:#7A4A2E;text-align:center">Pick a type, then press Start. It can\'t be changed once the session starts.</p>') +
    '</div><div class="bottom" style="background:linear-gradient(to top,#E9C3A8 70%,rgba(233,195,168,0))">' + (c ? '<button class="btn" style="background:#fff;color:#3B1D0E" data-act="cardioPause">' + (paused ? 'Resume' : 'Pause') + '</button><button class="btn" style="background:#7A2C08" data-act="cardioEnd">End &amp; save</button>' : '<button class="btn" style="background:#7A2C08" data-act="cardioStart">Start ' + type.toLowerCase() + '</button>') + '</div></div>';
};

/* Sleep */
V.sleep = function () {
  var tk = todayKey(), d = peek(tk), s = d && d.sleep, g = S.goals;
  var nights = [], vals = [];
  for (var i = 6; i >= 0; i--) { var k = keyOf(addDays(new Date(), -i)), x = peek(k); var h = x && x.sleep ? x.sleep.min / 60 : 0; vals.push(h); nights.push({ v: h, l: i === 0 ? 'Today' : DOW[parseKey(k).getDay()].slice(0, 2), c: h >= g.sleep ? '#4B47C9' : '#C8C6F4', strong: i === 0 }); }
  var have = vals.filter(function (v) { return v > 0; });
  var avg = have.length ? sum(have, function (v) { return v; }) / have.length : 0;
  var onGoal = have.filter(function (v) { return v >= g.sleep; }).length;
  var sched = '';
  if (s && s.bed) {
    var prev = []; for (var j = 1; j <= 7; j++) { var y = peek(keyOf(addDays(new Date(), -j))); if (y && y.sleep && y.sleep.bed) prev.push(y.sleep); }
    if (prev.length >= 3) {
      var mins = function (t) { var p = t.split(':'); var m = +p[0] * 60 + +p[1]; return m < 720 ? m + 1440 : m; };
      var avgBed = sum(prev, function (p) { return mins(p.bed); }) / prev.length;
      var ok = Math.abs(mins(s.bed) - avgBed) <= g.window;
      sched = ok ? 'On schedule (±' + g.window + ' min)' : 'Off your usual bedtime';
    }
  }
  var stages = s && (s.deep || s.rem || s.light) ? [['Deep', s.deep, '#2B278A'], ['REM', s.rem, '#5C58DA'], ['Light', s.light, '#A6A3EE'], ['Awake', s.awake, '#E2E1F7']].filter(function (x) { return x[1]; }) : null;
  var manual = S.settings.sleepSrc !== 'health', entry = manual && (!s || UI.sleepEdit); // v0.4-05
  var sd = UI.sleepDraft || (UI.sleepDraft = lastSleepTimes());
  return '<div class="screen">' + hdr('Sleep', '', manual ? (s ? 'Entered by you' : '') : (S.lastSync ? 'Synced ' + fmtTime(S.lastSync) : '')) +
    (entry ? '<section class="card" style="background:#4B47C9;color:#fff;display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0;font-size:18px;font-weight:800">How did you sleep last night?</h2><span style="font-size:13px;opacity:.85;line-height:1.4">Enter when you fell asleep and woke up. You can fix it later today.</span></div>' +
      '<div class="grid2" style="gap:10px"><label class="sleepin"><span>Fell asleep</span><input type="time" value="' + sd.bed + '" data-in="sleepBed"></label><label class="sleepin"><span>Woke up</span><input type="time" value="' + sd.wake + '" data-in="sleepWake"></label></div>' +
      '<button class="btn" style="flex:none;background:#fff;color:#2B278A" data-act="sleepSave" id="sleepSaveBtn">Save · ' + fmtDur(sleepDur(sd.bed, sd.wake)) + '</button></section>' : '') +
    (entry && !s ? '' : '<section class="card" style="display:flex;align-items:center;gap:18px">' + ring(120, 48, 14, '#4B47C9', s ? s.min / (g.sleep * 60) : 0, 0.14, '<text x="60" y="66" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" font-weight="800" fill="#111113">' + (s ? fmtDur(s.min) : '—') + '</text>') +
    '<div style="display:flex;flex-direction:column;gap:6px"><span class="small muted">goal ' + g.sleep + 'h</span>' + (s ? '<span style="font-size:14px"><b>Bedtime</b> ' + fmtHM(s.bed) + '</span><span style="font-size:14px"><b>Woke up</b> ' + fmtHM(s.wake) + '</span>' + (sched ? '<span class="small" style="font-weight:700;color:#2B278A">' + sched + '</span>' : '') : '<span style="font-size:14px;color:#5F5F66">No sleep synced for last night yet.</span>') + (manual && s && !entry ? '<button class="pill" style="height:34px;align-self:flex-start;font-size:13px" data-act="sleepEdit">' + ic('pen', '#111113', 14, 2.4) + '&nbsp;Edit times</button>' : '') + '</div></section>') +
    (stages ? '<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0;font-size:15px;font-weight:700">Stages</h2><div style="display:flex;height:14px;border-radius:7px;overflow:hidden">' + stages.map(function (x) { return '<span style="flex:' + x[1] + ';background:' + x[2] + '"></span>'; }).join('') + '</div><div class="grid4" style="gap:6px">' + stages.map(function (x) { return '<div><div class="lbl" style="font-size:12px"><span class="dot" style="background:' + x[2] + '"></span>' + x[0] + '</div><div style="font-weight:800">' + fmtDur(x[1]) + '</div></div>'; }).join('') + '</div></section>' : '') +
    '<section class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><h2 style="margin:0;font-size:15px;font-weight:700">Last 7 nights</h2><span class="small muted">' + (have.length ? 'avg ' + fmtDur(avg * 60) + ' · ' + onGoal + ' of ' + have.length + ' on goal' : 'no data yet') + '</span></div>' + bars(nights, 130) + '</section>' +
    '<p class="note">' + (manual ? 'Sleep is entered by hand for now. To read it from Apple Health instead, switch Sleep to Apple Health in Settings, then Goals.' : 'Sleep is read from Whoop through Apple Health by the Habit Sync shortcut. Switch back to manual entry in Settings, then Goals. <a class="link" href="#health">Shortcut setup</a>') + '</p></div>';
};
function sleepDur(bed, wake) { var m = function (t) { var p = String(t || '0:0').split(':'); return +p[0] * 60 + +p[1]; }; return (m(wake) - m(bed) + 1440) % 1440; }
function lastSleepTimes() { var x = peek(todayKey()); if (x && x.sleep && x.sleep.bed) return { bed: x.sleep.bed, wake: x.sleep.wake }; for (var i = 1; i <= 14; i++) { var y = peek(keyOf(addDays(new Date(), -i))); if (y && y.sleep && y.sleep.bed && y.sleep.wake) return { bed: y.sleep.bed, wake: y.sleep.wake }; } return { bed: '23:00', wake: '07:00' }; }

/* Health shortcut setup */
V.health = function () {
  var base = location.origin + location.pathname;
  return '<div class="screen">' + hdr('Apple Health sync', S.onboarded ? 'settings' : '') +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.5"><p style="margin:0">A web app can\'t read Apple Health directly, so a free iPhone <b>Shortcut</b> does it. Each morning it reads last night\'s sleep (from Whoop) and your steps, then opens this app with the numbers.</p>' +
    '<p style="margin:0"><b>Last sync:</b> ' + (S.lastSync ? new Date(S.lastSync).toLocaleString() : 'never') + '</p></section>' +
    '<h2 class="sec-label">Build the shortcut once</h2><section class="card" style="font-size:14px;line-height:1.55"><ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px">' +
    '<li>Open <b>Shortcuts</b>, tap <b>+</b>, name it <b>Habit Sync</b>.</li>' +
    '<li>Add <b>Find Health Samples</b>: Type <i>Steps</i>, Start Date <i>is today</i>. Then add <b>Calculate Statistics</b>: <i>Sum</i>. Then <b>Set Variable</b> named <i>steps</i>.</li>' +
    '<li>Add <b>Find Health Samples</b>: Type <i>Sleep Analysis</i>, Start Date <i>is in the last 1 day</i>, Value <i>is not</i> <i>In Bed</i> and <i>is not</i> <i>Awake</i>. Then <b>Get Details of Health Sample</b>: <i>Duration</i>. Then <b>Calculate Statistics</b>: <i>Sum</i>. Then <b>Set Variable</b> named <i>sleep</i>.</li>' +
    '<li>Add <b>URL</b> with this text, putting the two variables where shown:<div style="background:#F4F4F6;border-radius:10px;padding:8px 10px;margin-top:6px;font-family:ui-monospace,monospace;font-size:12px;word-break:break-all">' + esc(base) + '?sync=1&amp;steps=<b>[steps]</b>&amp;sleep_min=<b>[sleep]</b></div><button class="pill" style="margin-top:8px" data-act="copyUrl">Copy this link</button></li>' +
    '<li>Add <b>Open URLs</b>. Run it once and tap <b>Allow</b> for each Health permission.</li>' +
    '<li>Optional: in <b>Automation</b>, tap <b>+</b> → <b>Time of Day</b> → 8:00 AM daily → <b>Run Immediately</b> → Habit Sync.</li></ol></section>' +
    '<p class="note">If the sleep number is a duration in hours instead of minutes, change <i>sleep_min</i> to <i>sleep_h</i> in the link. The real iPhone app will read Apple Health directly and replace this.</p>' +
    '<button class="btn light" data-act="runShortcut" style="flex:0 0 56px">Run Habit Sync now</button></div>';
};

/* Journal */
function noteRow(e, opt) {
  var f = folderOf(e), sub = opt === 'folder' ? noteBody(e) : f.name + (e.chap ? ' · ' + e.chap : '') + (noteBody(e) ? ' · ' + noteBody(e) : '');
  return '<a href="#journal-note?id=' + e.id + '" class="nrow" data-hold="jPin" data-k="' + e.id + '">' + (opt === 'folder' ? '' : fBadge(f, 34, 11, 18)) + '<span class="nt"><b>' + esc(noteTitle(e)) + '</b>' + (sub ? '<i>' + esc(sub) + '</i>' : '') + '</span>' + (opt === 'folder' && e.pin ? ic('pin', '#6233D6', 13, 2.4) : '') + '<em>' + noteWhen(e) + '</em></a>';
}
function noteList(a, opt) { return '<section class="card list">' + a.map(function (e) { return swRow('note|' + e.id, 'Delete', noteRow(e, opt), opt === 'folder' ? e.id : null); }).join('') + '</section>'; }
function jResults() {
  var q = (UI.jq || '').trim().toLowerCase(), hit = notes().filter(function (e) { return (noteTitle(e) + ' ' + (e.text || '') + ' ' + folderOf(e).name + ' ' + (e.chap || '')).toLowerCase().indexOf(q) >= 0; });
  return '<h2 class="jh">' + hit.length + (hit.length === 1 ? ' note' : ' notes') + ' with “' + esc((UI.jq || '').trim()) + '”</h2>' + (hit.length ? noteList(hit) : '<section class="card"><span class="muted" style="font-size:14px">Try another word, or a folder name.</span></section>');
}
V.journal = function () { // v0.5-17/20
  UI.jback = 'journal';
  var w = weekStats(), g = S.goals, left = g.journal - w.journal, all = notes(), pins = all.filter(function (e) { return e.pin; }), rec = all.filter(function (e) { return !e.pin; }).slice(0, 6), tk = todayKey();
  var on = !!(UI.jq || '').trim();
  return '<div class="screen">' + hdr('Journal') +
    '<label class="search jsearch">' + ic('search', '#5F5F66', 18) + '<input aria-label="Search all notes" type="search" value="' + esc(UI.jq || '') + '" placeholder="Search every folder" data-in="jq" autocomplete="off"><button data-act="jClear" aria-label="Clear search" id="jx"' + (on ? '' : ' hidden') + '>' + ic('close', '#5F5F66', 16, 2.6) + '</button></label>' +
    '<div id="jres" class="jstack"' + (on ? '' : ' hidden') + '>' + (on ? jResults() : '') + '</div>' +
    '<div id="jhome" class="jstack"' + (on ? ' hidden' : '') + '><section class="card" style="display:flex;align-items:center;gap:14px;padding:12px 16px">' + ring(48, 19, 6, '#8B5CF6', w.journal / g.journal, 0.16, '<text x="24" y="28.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#111113">' + w.journal + '/' + g.journal + '</text>') +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600;color:#3A3A40">' + (left <= 0 ? 'Weekly goal reached' : left + ' more day' + (left === 1 ? '' : 's') + ' to hit your goal') + '</span><div class="jweek">' + w.keys.map(function (k, i) {
      var did = journalOn(k).length > 0; return '<span' + (k === tk ? ' class="now"' : '') + '><i style="background:' + (did ? '#8B5CF6' : k < tk ? '#E9E9EE' : '#fff') + ';border:' + (did || k < tk ? 'none' : '1.5px dashed #C9C9D0') + '"></i>' + 'MTWTFSS'[i] + '</span>';
    }).join('') + '</div></div></section>' +
    '<div class="jhead"><h2 class="jh">Folders</h2><button class="jnew" data-act="jNewFolder">' + ic('plus', '#5B2FC9', 14, 3) + 'New folder</button></div>' +
    '<div class="grid2" style="gap:10px">' + S.folders.map(function (f) { var c = all.filter(function (e) { return folderOf(e) === f; }).length; return '<a href="#journal-folder?id=' + f.id + '" class="ftile" aria-label="' + esc(f.name) + ', ' + c + ' note' + (c === 1 ? '' : 's') + '"><span>' + fBadge(f, 36, 12, 20) + '<b>' + c + '</b></span><em>' + esc(f.name) + '</em></a>'; }).join('') + '</div>' +
    (pins.length ? '<h2 class="jh">' + ic('pin', '#5F5F66', 14, 2.4) + 'Pinned</h2>' + noteList(pins) : '') +
    '<div class="jhead"><h2 class="jh">Recent</h2>' + (rec.length ? '<span class="small muted">Swipe left to delete</span>' : '') + '</div>' + (rec.length ? noteList(rec) : '<section class="card"><div class="empty">Notes you write show up here.</div></section>') + '</div></div>' +
    '<div class="bottom"><a href="#journal-new" class="btn" style="background:#6233D6">' + ic('pen', '#fff', 20) + 'New note</a><button class="btn light sq" data-act="jDictate" aria-label="Dictate a note">' + ic('mic', '#111113', 22) + '</button></div>';
};
V['journal-folder'] = function (params) { // v0.5-18
  var f = folder(params.id); if (!f) return V.journal();
  UI.jback = 'journal-folder?id=' + f.id;
  var all = notes().filter(function (e) { return folderOf(e) === f; }), tab = f.chapters.indexOf(UI.jtab) >= 0 ? UI.jtab : 'All', shut = UI.jshut || (UI.jshut = {}), groups = [];
  if (f.chapters.length) {
    groups = f.chapters.map(function (c) { return [c, all.filter(function (e) { return e.chap === c; })]; });
    var rest = all.filter(function (e) { return f.chapters.indexOf(e.chap) < 0; }); if (rest.length) groups.unshift(['No chapter', rest]);
    if (tab !== 'All') groups = groups.filter(function (x) { return x[0] === tab; });
  } else if (f.id === 'daily') all.forEach(function (e) { var d = parseKey(e.date), m = MONL[d.getMonth()] + ' ' + d.getFullYear(), G = groups[groups.length - 1]; if (!G || G[0] !== m) groups.push(G = [m, []]); G[1].push(e); });
  else if (all.length) groups = [['', all]];
  var nc = f.chapters.length;
  return '<div class="screen"><header class="hdr"><a class="round" href="#journal" aria-label="Back to Journal">' + ic('back', '#111113', 20, 2.4) + '</a>' + fBadge(f, 36, 12, 20) + '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><h1 style="font-size:22px">' + esc(f.name) + '</h1><span class="small muted" style="font-weight:600">' + all.length + ' note' + (all.length === 1 ? '' : 's') + (nc ? ' · ' + nc + ' chapter' + (nc === 1 ? '' : 's') : '') + '</span></div><button class="round" data-act="jEditFolder" data-k="' + f.id + '" aria-label="Folder options">' + ic('dots', '#111113', 20, 3.2) + '</button></header>' +
    '<div class="jtabs">' + (nc ? ['All'].concat(f.chapters) : []).map(function (t) { return '<button class="' + (t === tab ? 'on' : '') + '" aria-pressed="' + (t === tab) + '" data-act="jTab" data-k="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '<button class="add_" data-act="jAddChapter" data-k="' + f.id + '">+ Chapter</button></div>' +
    (groups.length ? groups.map(function (G) {
      var key = f.id + '|' + G[0], open = !shut[key];
      return '<div style="display:flex;flex-direction:column;gap:6px">' + (G[0] ? '<button class="jchap" aria-expanded="' + open + '" data-act="jShut" data-k="' + esc(key) + '"><b>' + esc(G[0]) + '</b><span>' + G[1].length + '</span><i style="transform:' + (open ? 'none' : 'rotate(-90deg)') + '">' + ic('down', '#5F5F66', 14, 2.6) + '</i></button>' : '') +
        (open || !G[0] ? (G[1].length ? noteList(G[1], 'folder') : '<section class="card"><span class="small muted">Nothing here yet.</span></section>') : '') + '</div>';
    }).join('') + (all.length ? '<p class="note">Swipe a note left to move or delete it. Press and hold to pin it.</p>' : '') : '<section class="card"><div class="empty">No notes in here yet.</div></section>') + '</div>' +
    '<div class="bottom"><a href="#journal-new?folder=' + f.id + (tab !== 'All' ? '&chap=' + encodeURIComponent(tab) : '') + '" class="btn" style="background:#6233D6">' + ic('pen', '#fff', 20) + '<span class="qlabel" style="font-size:16px">New note in ' + esc(tab !== 'All' ? tab : f.name) + '</span></a></div>';
};
/* folder sheet: create or edit */
SHEET.folder = {
  label: 'Folder',
  body: function (u) {
    var D = u.id === 'daily';
    return sheetHead(u.id ? 'Edit folder' : 'New folder') +
      '<div style="display:flex;align-items:center;gap:12px">' + fBadge(u, 52, 16, 26) + '<input class="sinput" aria-label="Folder name" placeholder="Folder name" maxlength="24" value="' + esc(u.name) + '" data-in="fName"></div>' +
      '<div role="radiogroup" aria-label="Color" class="fcolors">' + JCOLORS.map(function (c, i) { return '<button role="radio" aria-checked="' + (i === u.color) + '" aria-label="' + c[0] + '" data-act="fColor" data-k="' + i + '"><span style="background:' + c[1] + '"></span></button>'; }).join('') + '</div>' +
      '<div role="radiogroup" aria-label="Icon" class="ficons">' + Object.keys(JICONS).map(function (k) { return '<button role="radio" aria-checked="' + (k === u.icon) + '" aria-label="' + JICONS[k][0] + '" data-act="fIcon" data-k="' + k + '">' + jic(k, '#3A3A40', 22) + '</button>'; }).join('') + '</div>' +
      '<section class="card list" style="border-radius:20px"><div class="row" style="min-height:60px"><div class="grow"><span class="t">Start notes as checklists</span><span class="s">Good for shopping and packing</span></div>' + toggleEl(u.list, 'fList') + '</div><div class="row" style="min-height:60px"><div class="grow"><span class="t">Count toward journal goal</span><span class="s">A note in here closes that day\'s Journal ring</span></div>' + toggleEl(u.goal, 'fGoal') + '</div></section>' +
      (u.id && u.chapters.length ? '<section class="card list" style="border-radius:20px">' + u.chapters.map(function (c, i) { return '<div class="row chrow"><input aria-label="Chapter ' + (i + 1) + ' name" maxlength="24" value="' + esc(c.name) + '" data-in="fChap" data-k="' + i + '"><button data-act="fChapUp" data-k="' + i + '" aria-label="Move ' + esc(c.name) + ' up"' + (i ? '' : ' disabled') + '>' + ic('up', '#5F5F66', 16, 2.4) + '</button><button data-act="fChapDel" data-k="' + i + '" aria-label="Remove chapter ' + esc(c.name) + '">' + ic('trash', '#5F5F66', 16) + '</button></div>'; }).join('') + '</section>' : '') +
      '<button class="btn" style="background:#6233D6" data-act="fSave">' + (u.id ? 'Save changes' : 'Create folder') + '</button>' +
      (u.id && !D ? '<button class="small" style="font-weight:700;color:#B3262C;align-self:center;padding:10px" data-act="fDelete">Delete folder</button>' : '');
  }
};
SHEET.move = { // v0.5-19
  label: 'Choose a folder',
  body: function (u) {
    var e = u.note, cur = folderOf(e).id, out = [];
    S.folders.forEach(function (f) {
      out.push(['<button class="mvrow" data-act="mvPick" data-k="' + f.id + '|" aria-pressed="' + (cur === f.id && !e.chap) + '">' + fBadge(f, 34, 11, 18) + '<span>' + esc(f.name) + '</span>', cur === f.id && !e.chap]);
      f.chapters.forEach(function (c) { out.push(['<button class="mvrow sub" data-act="mvPick" data-k="' + f.id + '|' + esc(c) + '" aria-pressed="' + (cur === f.id && e.chap === c) + '"><span>' + esc(c) + '</span>', cur === f.id && e.chap === c]); });
    });
    return sheetHead(u.fresh ? 'Save in' : 'Move to') + '<section class="card list">' + out.map(function (o) { return o[0] + (o[1] ? ic('check', '#6233D6', 18, 3) : '') + '</button>'; }).join('') + '</section>';
  }
};
function folderChip(e, act) { var f = folderOf(e); return '<button class="fchip" style="background:' + fTint(f) + ';color:' + fCol(f) + '" data-act="' + act + '" data-k="' + e.id + '" aria-label="In ' + esc(f.name + (e.chap ? ', ' + e.chap : '')) + '. Change folder">' + jic(f.icon, fCol(f), 17, 2.2) + '<span>' + esc(f.name + (e.chap ? ' · ' + e.chap : '')) + '</span>' + ic('down', fCol(f), 12, 3) + '</button>'; }
/* v0.3-13: prompts from today's activity, rule-based */
function journalSuggestions(k) {
  var d = peek(k), out = [], g = S.goals, y = peek(keyOf(addDays(parseKey(k), -1)));
  if (d) {
    var lift = d.workouts.filter(function (w) { return w.kind !== 'cardio' && !w.quick; }).slice(-1)[0];
    var cardio = d.workouts.filter(function (w) { return w.kind === 'cardio' && !w.quick; }).slice(-1)[0];
    if (lift) { var top = lift.ex && lift.ex[0] ? lift.ex[0].name.toLowerCase() : 'strength'; out.push({ why: 'You finished ' + liftName(lift.kind), q: 'Is your ' + top + ' moving the way you want? What would help it climb?', color: COLORS.exercise }); }
    else if (cardio) out.push({ why: 'You did ' + Math.round(cardio.min) + ' min of ' + (cardio.type || 'cardio').toLowerCase(), q: 'How did your body feel on the ' + (cardio.type || 'cardio').toLowerCase() + '? Would you change anything next time?', color: COLORS.exercise });
    if (d.sleep && d.sleep.min < 360) out.push({ why: 'Under 6 hours of sleep', q: 'What kept you up last night, and what would make tonight easier?', color: COLORS.sleep });
  }
  if (y && y.drinks > 0 && viceOn().some(function (v) { return v.id === 'alcohol'; })) out.push({ why: y.drinks + ' drink' + (y.drinks === 1 ? '' : 's') + ' last night', q: 'How did last night\'s drinks affect how you felt today?', color: COLORS.vice });
  S.books.forEach(function (b) { if (b.finishedAt && keyOf(new Date(b.finishedAt)) === k) out.push({ why: 'You finished ' + b.title, q: 'What will stay with you from ' + b.title + '?', color: COLORS.reading }); });
  var st = 0; for (var x = parseKey(k); medMin(keyOf(x)) >= g.med && st < 400; x = addDays(x, -1)) st++;
  if (st >= 3) out.push({ why: st + '-day meditation streak', q: 'What has a steady meditation habit changed for you lately?', color: COLORS.meditation });
  var open = { reading: ['Reading goal still open', 'What got in the way of reading today?'], meditation: ['Meditation goal still open', 'What got in the way of sitting down to meditate today?'], exercise: ['No workout yet today', 'What would make it easier to fit a workout in tomorrow?'], nutrition: S.settings.ring === 'plus' ? ['Calorie goal still open', 'How did eating go today? What made it hard to eat enough?'] : S.settings.ring === 'minus' ? ['Over your calories', 'How did eating go today? What pushed you over?'] : ['Protein goal still open', 'How did eating go today? What made protein hard to hit?'] };
  ['reading', 'meditation', 'exercise', 'nutrition'].some(function (h) { if (isOn(h) && habitProgress(h, k) < 1) { out.push({ why: open[h][0], q: open[h][1], color: COLORS[h] }); return true; } });
  return out.slice(0, 3);
}
function promptBox(e) {
  var sug = journalSuggestions(e.date);
  if (!sug.length) return '<section class="card" style="background:#EBE3FD;display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="small" style="font-weight:700;color:#6233D6">OPTIONAL PROMPT</span><span style="font-size:15px;font-weight:700" id="prompt">' + esc(e.prompt || '') + '</span></div><button class="round" style="width:36px;height:36px" data-act="nextPrompt" aria-label="Another prompt">' + ic('sync', '#6233D6', 16) + '</button></section>';
  return '<section class="jprompts" aria-label="Prompts"><div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px"><span style="font-size:11px;font-weight:700;color:#5B2FC9;letter-spacing:.04em">FROM YOUR DAY · OPTIONAL</span><button class="jother" data-act="nextPrompt" aria-label="Show a general prompt instead">' + ic('sync', '#5B2FC9', 13, 2.6) + 'Other prompt</button></div>' +
    sug.map(function (s, i) { var on = !e.general && e.prompt === s.q; return '<button class="jchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="pickPrompt" data-k="' + i + '"><span class="dot" style="width:8px;height:8px;background:' + s.color + '"></span><span style="flex:1;display:flex;flex-direction:column;gap:1px"><span style="font-size:11px;font-weight:700;color:#5F5F66">' + esc(s.why) + '</span><span style="font-size:14px;font-weight:600;line-height:1.35">' + esc(s.q) + '</span></span></button>'; }).join('') +
    (e.general ? '<span style="padding:2px 4px;font-size:14px;font-weight:600;color:#26262B" id="prompt">' + esc(e.prompt) + '</span>' : '') + '</section>';
}
V['journal-new'] = function (params) { // v0.5-19
  var e = params.id ? noteBy(params.id) : null;
  if (!e) {
    e = UI.draft; var f0 = folder(params.folder) || folder('daily');
    if (!e || noteBy(e.id) || UI.draftFor !== location.hash) { e = UI.draft = { id: uid(), date: todayKey(), t: Date.now(), text: '', title: '', folder: f0.id, chap: f0.chapters.indexOf(params.chap) >= 0 ? params.chap : '', kind: f0.list ? 'list' : 'text', prompt: f0.id === 'daily' ? PROMPTS[Math.floor(Date.now() / 864e5) % PROMPTS.length] : '' }; UI.draftFor = location.hash; }
  }
  UI.editing = e;
  var dt = new Date(e.t), L = e.kind === 'list', back = fromLog() ? 'log' : params.view ? 'journal-note?id=' + e.id : (UI.jback || 'journal');
  return '<div class="screen"><header class="hdr"><a class="round" href="#' + back + '" aria-label="Back">' + ic('back', '#111113', 20, 2.4) + '</a><div style="flex:1;min-width:0;display:flex;flex-direction:column"><h1 style="font-size:22px">' + (params.view ? 'Edit note' : 'New note') + '</h1><span class="small muted" style="font-weight:600">' + DOWL[dt.getDay()] + ', ' + MON[dt.getMonth()] + ' ' + dt.getDate() + ' · ' + fmtTime(e.t) + '</span></div><a href="#' + back + '" class="pill" style="height:44px;border-radius:22px;padding:0 18px;background:#6233D6;color:#fff;border:none">Done</a></header>' +
    '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between">' + folderChip(e, 'jMoveOpen') + '<div class="seg jkind" role="radiogroup" aria-label="Note type">' + [['text', 'Text'], ['list', 'Checklist']].map(function (k) { var on = (e.kind || 'text') === k[0]; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="jKind" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div></div>' +
    (folderOf(e).id === 'daily' && !L ? promptBox(e) : '') +
    '<section class="card" style="display:flex;flex-direction:column;gap:8px"><input class="plain jtitle" aria-label="Title" placeholder="Title (optional)" maxlength="80" value="' + esc(e.title || '') + '" data-in="jTitle"><textarea class="journal" placeholder="' + (L ? 'One item per line. Each line gets a checkbox. Add an amount after a comma, like Eggs, 18' : 'Start writing…') + '" data-in="journal" aria-label="' + (L ? 'Checklist items, one per line' : 'Note') + '">' + esc(e.text) + '</textarea></section>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px"><span class="small muted"><span id="wc">' + noteCount(e) + '</span> · saved as you type</span><button class="pill" data-act="dictate" id="micBtn">' + ic('mic', '#111113', 16) + '&nbsp;Dictate</button></div></div>';
};
function noteCount(e) { var c = e.kind === 'list' ? noteLines(e).length : words(e.text); return c + (e.kind === 'list' ? ' item' : ' word') + (c === 1 ? '' : 's'); }
V['journal-past'] = function (params) { return V['journal-note'](params); };
V['journal-note'] = function (params) { // read a note, or tick off a checklist
  var e = noteBy(params.id); if (!e) return V.journal();
  var dt = parseKey(e.date), L = e.kind === 'list', f = folderOf(e), day_ = DOW[dt.getDay()] + ', ' + MON[dt.getMonth()] + ' ' + dt.getDate(), named = (e.title || '').trim() || L, chips = [], d = peek(e.date);
  if (d && f.id === 'daily' && !L) {
    d.workouts.forEach(function (w) { chips.push([cap(w.kind) + (w.kind === 'cardio' ? '' : ' day'), '#F2622E']); });
    if (d.sleep) chips.push([fmtDur(d.sleep.min) + ' sleep', '#4B47C9']);
    if (medMin(e.date)) chips.push([medMin(e.date) + ' min meditation', '#0FA294']);
    if (readMin(e.date)) chips.push([Math.round(readMin(e.date)) + ' min reading', '#2F7FE0']);
    if (d.drinks) chips.push([d.drinks + ' drink' + (d.drinks === 1 ? '' : 's'), '#E5484D']);
  }
  var edit = '#journal-new?id=' + e.id + '&view=1', body;
  if (L) {
    var items = e.items || [], done = items.filter(function (x) { return x.done; }), line = function (x) { var p = itemParts(x.t); return '<button class="ck' + (x.done ? ' on' : '') + '" aria-pressed="' + !!x.done + '" data-act="ckFlip" data-k="' + e.id + '|' + items.indexOf(x) + '"><i>' + (x.done ? ic('check', '#fff', 14, 3.4) : '') + '</i><span>' + esc(p[0]) + '</span>' + (p[1] ? '<em>' + esc(p[1]) + '</em>' : '') + '</button>'; };
    body = '<div style="display:flex;align-items:center;gap:12px;margin:0 4px"><span class="ckbar"><span style="width:' + (items.length ? done.length / items.length * 100 : 0) + '%"></span></span><span style="font-size:13px;font-weight:700">' + noteLeft(e) + ' of ' + items.length + ' left</span></div>' +
      '<section class="card list">' + items.filter(function (x) { return !x.done; }).map(line).join('') + '<form class="ckadd" data-form="ckAdd" data-k="' + e.id + '">' + ic('plus', '#6233D6', 22, 2.6) + '<input name="item" aria-label="Add an item" placeholder="Add an item" autocomplete="off" maxlength="120" data-in="ckDraft"><button>Add</button></form></section>' +
      (done.length ? '<div class="jhead"><h2 class="jh">' + (f.id === 'lists' ? 'In the cart' : 'Done') + '</h2><button class="jlink" data-act="ckReset" data-k="' + e.id + '">' + (f.id === 'lists' ? 'Uncheck all for next week' : 'Uncheck all') + '</button></div><section class="card list">' + done.map(line).join('') + '</section>' : '');
  } else body = (e.prompt && f.id === 'daily' ? '<section class="card" style="background:#EBE3FD;border-radius:16px;padding:10px 14px"><span style="font-size:11px;font-weight:700;color:#6233D6;letter-spacing:.04em">PROMPT</span><div style="font-size:14px;font-weight:600;color:#3A2A6B">' + esc(e.prompt) + '</div></section>' : '') +
    '<section class="card" style="font-size:16px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(e.text) + '</section>' +
    (chips.length ? '<h2 class="sec-label">That day</h2><div class="pills">' + chips.map(function (c) { return '<span class="chip"><span class="dot" style="background:' + c[1] + '"></span>' + esc(c[0]) + '</span>'; }).join('') + '</div>' : '');
  return '<div class="screen" style="padding-bottom:calc(var(--safe-bot) + 40px)"><header class="hdr"><a class="round" href="#' + (UI.jback || 'journal-folder?id=' + f.id) + '" aria-label="Back">' + ic('back', '#111113', 20, 2.4) + '</a><div style="flex:1;min-width:0;display:flex;flex-direction:column"><h1 style="font-size:21px">' + (named ? esc(noteTitle(e)) : day_) + '</h1><span class="small muted">' + (named ? day_ + ' · ' : fmtTime(e.t) + ' · ') + noteCount(e) + '</span></div>' +
    '<button class="round" data-act="jPin" data-k="' + e.id + '" aria-pressed="' + !!e.pin + '" aria-label="' + (e.pin ? 'Unpin from' : 'Pin to') + ' Journal">' + ic('pin', e.pin ? '#6233D6' : '#111113', 20, 2).replace('fill="none"', 'fill="' + (e.pin ? '#6233D6' : 'none') + '"') + '</button><a href="' + edit + '" class="pill" style="border:none">Edit</a></header>' +
    folderChip(e, 'jMoveOpen') + body +
    '<button class="small" style="font-weight:700;color:#B3262C;align-self:center;padding:12px" data-act="delJournal" data-k="' + e.id + '">Delete note</button></div>';
};

/* Reading */
function book(id) { return S.books.filter(function (b) { return b.id === id; })[0]; }
V.reading = function () {
  var tk = todayKey(), g = S.goals, mins = readMin(tk), w = weekKeys();
  var cur = S.currentBooks.map(book).filter(Boolean);
  var days = w.map(function (k, i) { var m = readMin(k); return { v: k > tk ? 0 : m, l: 'MTWTFSS'[i], c: k > tk ? '#E9E9EE' : (m >= g.read ? '#2F7FE0' : '#AFCDF4'), strong: k === tk }; });
  var weekMin = sum(w, readMin), onGoal = w.filter(function (k) { return readMin(k) >= g.read; }).length;
  var finished = S.books.filter(function (x) { return x.finishedAt; }).length;
  var adding = UI.addingBook || !cur.length;
  var form = '<form class="card addbook" style="display:flex;flex-direction:column;gap:10px" data-form="newBook"><span style="font-size:15px;font-weight:700">' + (cur.length ? 'Add another book' : 'What are you reading?') + '</span><input class="plain" style="font-size:16px;font-weight:700;height:36px;border-bottom:1px solid #EEEEF1" placeholder="Title" name="title" required><input class="plain" style="font-size:15px;height:36px;border-bottom:1px solid #EEEEF1" placeholder="Author" name="author"><input class="plain" style="font-size:15px;height:36px" placeholder="Total pages" name="pages" inputmode="numeric"><div style="display:flex;gap:8px"><button class="pill" style="background:#1F63B8;color:#fff;border:none">Save book</button>' + (cur.length ? '<button type="button" class="pill" data-act="toggleAddBook">Cancel</button>' : '') + '</div></form>';
  return '<div class="screen">' + hdr('Reading') +
    '<section class="card" style="display:flex;align-items:center;gap:16px">' + ring(84, 33, 10, '#2F7FE0', mins / g.read, 0.16) + '<div style="display:flex;flex-direction:column;gap:4px"><span class="small muted" style="font-weight:600">Today</span><span style="font-size:22px;font-weight:800">' + (mins >= g.read ? 'Goal met' : Math.ceil(g.read - mins) + ' min to go') + '</span><span class="small muted">' + Math.round(mins) + ' of ' + g.read + ' min</span></div></section>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 4px 0"><h2 class="sec-label" style="margin:0">Currently reading</h2>' + (cur.length ? '<button class="addbookbtn" data-act="toggleAddBook" aria-expanded="' + !!UI.addingBook + '">' + ic('plus', '#1F63B8', 14, 3) + 'Add book</button>' : '') + '</div>' +
    (adding ? form : '') +
    cur.map(function (b) {
      return '<a href="#book?id=' + b.id + '&from=reading" class="card" style="display:flex;gap:14px;align-items:center">' + bookCover(b, 46, 66) + '<div style="flex:1;display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-size:16px;font-weight:800">' + esc(b.title) + '</span><span class="small muted">' + esc(b.author || '') + '</span>' +
        (b.pages ? '<div style="height:6px;background:#DCE9FB;border-radius:3px;overflow:hidden"><div style="height:100%;width:' + Math.min(100, (b.page || 0) / b.pages * 100) + '%;background:#2F7FE0"></div></div><span class="small muted">Page ' + (b.page || 0) + ' of ' + b.pages + ' · ' + Math.round((b.page || 0) / b.pages * 100) + '%</span>' : '<span class="small muted">Page ' + (b.page || 0) + '</span>') +
        '</div></a>';
    }).join('') +
    '<a href="#library" class="card" style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:15px;font-weight:700">Library</span><span class="small muted" style="display:flex;align-items:center;gap:4px">' + finished + ' book' + (finished === 1 ? '' : 's') + ic('chev', '#8A8A92', 16) + '</span></a>' +
    '<a href="#reading-week" class="card" aria-label="This week, see sessions" style="display:block"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><h2 style="margin:0;font-size:15px;font-weight:700;display:flex;align-items:center;gap:4px">This week' + ic('chev', '#8A8A92', 14, 2.6) + '</h2><span class="small muted">' + Math.round(weekMin) + ' min · ' + onGoal + ' day' + (onGoal === 1 ? '' : 's') + ' on goal</span></div>' + bars(days, 110) + '</a></div>' + // v0.3-21
    '<div class="bottom"><a href="#reading-session" class="btn rbtn" style="flex:1.38;background:#1F63B8">' + ic('timer', '#fff', 20, 2.4) + (S.activeRead && S.activeRead.started ? 'Back to timer' : 'Start reading timer') + '</a><button class="btn rbtn" style="background:#BBD5F7;color:#123F78" data-act="readManual">' + ic('quill', '#123F78', 20) + 'Manual entry</button></div>'; // v0.5-13
};
/* v0.5-14: add reading done without the timer */
SHEET.manual = {
  label: 'Manual entry',
  body: function (u) {
    var bs = S.currentBooks.map(book).filter(Boolean), b = book(u.book);
    return sheetHead('Manual entry', 'Add reading you did without the timer') +
      (bs.length ? '<div role="radiogroup" aria-label="Book" class="grid2" style="gap:8px">' + bs.map(function (x) { var on = x.id === u.book; return '<button class="mbook' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="mBook" data-k="' + x.id + '">' + bookCover(x, 26, 38) + '<span style="min-width:0;display:flex;flex-direction:column;gap:1px"><b>' + esc(x.title) + '</b><i>On page ' + (x.page || 0) + '</i></span></button>'; }).join('') + '</div>' : '') +
      '<div class="grid2" style="gap:10px">' + whenField('Day', 'date', u.day, 'mDay', ' max="' + todayKey() + '"') + whenField('Finished at', 'time', u.time, 'mTime') +
      whenField('Minutes read', 'number', u.min, 'mMin', ' inputmode="numeric" min="1" max="1440" placeholder="0"') + (b ? whenField('Page you stopped on', 'number', u.page, 'mPage', ' inputmode="numeric" min="0" placeholder="' + (b.page || 0) + '"') : '') + '</div>' +
      (b ? '<div style="display:flex;justify-content:space-between;align-items:center;margin:0 4px;font-size:13px;font-weight:600;color:#3A3A40"><label style="display:inline-flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" data-in="mFin"' + (u.fin ? ' checked' : '') + ' style="width:22px;height:22px;accent-color:#1F63B8">I finished this book</label><span id="mPages" style="color:#1F63B8;font-weight:700">' + manualPages(u) + '</span></div>' : '') +
      '<button class="btn" id="mSave" style="background:#1F63B8" data-act="mSave"' + (n(u.min) > 0 ? '' : ' disabled') + '>' + manualLabel(u) + '</button>';
  }
};
function pagesFrom(b, page) { var d = n(page) - (b.page || 0); return page !== '' && page != null && d > 0 ? d : 0; }
function manualPage(u, b) { return u.fin && b.pages && u.page === '' ? b.pages : u.page; }
function manualPages(u) { var b = book(u.book), p = b ? pagesFrom(b, manualPage(u, b)) : 0; return p ? p + ' page' + (p === 1 ? '' : 's') + ' read' : ''; }
function manualLabel(u) { return n(u.min) > 0 ? 'Add ' + Math.round(n(u.min)) + ' min' : 'Enter minutes read'; }
function manualHints() { var u = UI.sheet, p = document.getElementById('mPages'), b = document.getElementById('mSave'); if (p) p.textContent = manualPages(u); if (b) { b.textContent = manualLabel(u); b.disabled = !(n(u.min) > 0); } }
/* v0.2-20: one timer, several books; time is split by how long each book is selected */
function readElapsed(r) { if (!r || !r.started) return 0; var end = r.pausedAt || Date.now(); return (end - r.start - (r.pausedTotal || 0)) / 1000; }
function readBookMs(r, id) { var t = (r.acc && r.acc[id]) || 0; if (r.cur === id && r.started && !r.pausedAt && r.curSince) t += Date.now() - r.curSince; return t; }
function readSwitch(r, id) {
  var now = Date.now();
  if (r.started && !r.pausedAt && r.cur && r.curSince) r.acc[r.cur] = (r.acc[r.cur] || 0) + now - r.curSince;
  r.cur = id; r.curSince = now;
  if (id && r.touched.indexOf(id) < 0 && r.started) r.touched.push(id);
}
V['reading-session'] = function () {
  var cur = S.currentBooks.map(book).filter(Boolean);
  if (!S.activeRead) { S.activeRead = { started: false, start: null, pausedTotal: 0, pausedAt: null, cur: cur.length === 1 ? cur[0].id : null, curSince: null, acc: {}, touched: [], pages: {}, fin: {} }; save(); }
  var r = S.activeRead;
  if (!r.started && cur.length <= 1) { r.started = true; r.start = Date.now(); r.curSince = Date.now(); r.cur = cur.length ? cur[0].id : null; if (r.cur) r.touched = [r.cur]; save(); }
  var el = readElapsed(r), left = Math.max(0, S.goals.read * 60 - readMin(todayKey()) * 60 - el), back = fromLog() ? 'log' : 'reading';
  var status = !r.started ? 'Not started' : (r.pausedAt ? 'Paused' : 'Timing');
  var picker = cur.length > 1 ? '<section class="card" style="display:flex;flex-direction:column;gap:10px"><span style="font-size:14px;font-weight:700">' + (r.started ? 'Reading now (tap to switch)' : 'Which book are you reading?') + '</span><div role="radiogroup" aria-label="Book you are reading" style="display:flex;flex-direction:column;gap:8px">' + cur.map(function (b) {
    var on = r.cur === b.id;
    return '<button class="bookpick' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="pickBook" data-k="' + b.id + '">' + bookCover(b, 26, 38) + '<span style="flex:1;display:flex;flex-direction:column;gap:1px;text-align:left"><span style="font-size:15px;font-weight:700">' + esc(b.title) + '</span><span class="small muted">' + (on && r.started ? 'Reading now' : 'On page ' + (b.page || 0)) + '</span></span><span class="pickdot">' + (on ? ic('check', '#fff', 12, 3.4) : '') + '</span></button>';
  }).join('') + '</div></section>' : (cur.length === 1 ? '<section class="card" style="display:flex;gap:12px;align-items:center">' + bookCover(cur[0], 40, 58) + '<div style="display:flex;flex-direction:column"><span style="font-weight:800">' + esc(cur[0].title) + '</span><span class="small muted">Started on page ' + (cur[0].page || 0) + '</span></div></section>' : '');
  var touched = r.started ? r.touched.map(book).filter(Boolean) : [];
  var pages = touched.length ? '<section class="card list">' + touched.map(function (b) {
    var mins = Math.floor(readBookMs(r, b.id) / 60000);
    return '<div style="display:flex;flex-direction:column;gap:6px;padding:10px 0;border-bottom:1px solid #EEEEF1"><label class="row" style="min-height:44px;border:none"><div class="grow"><span class="t">' + (touched.length > 1 ? esc(b.title) + ' · page' : 'Page you stopped on') + '</span><span class="s">' + (touched.length > 1 ? mins + ' min this session' : 'Updates your book progress') + '</span></div><input inputmode="numeric" placeholder="' + (b.page || 0) + '" value="' + esc(r.pages[b.id] || '') + '" data-in="readPage" data-k="' + b.id + '" style="width:84px;height:40px;border:none;border-radius:10px;background:#F4F4F6;text-align:center;font-size:18px;font-weight:800;outline:none"></label>' +
      '<label style="display:flex;align-items:center;gap:10px;min-height:32px;font-size:14px;font-weight:600"><input type="checkbox" data-in="readFin" data-k="' + b.id + '"' + (r.fin[b.id] ? ' checked' : '') + ' style="width:22px;height:22px;accent-color:#1F63B8">I finished ' + (touched.length > 1 ? esc(b.title) : 'this book') + '</label></div>';
  }).join('') + '</section>' : '';
  var bottom = !r.started
    ? '<button class="btn" style="background:' + (r.cur ? '#1F63B8' : '#D9D9DE') + ';color:' + (r.cur ? '#fff' : '#5F5F66') + '" data-act="readStart"' + (r.cur ? '' : ' aria-disabled="true"') + '>' + (r.cur ? 'Start timer' : 'Pick a book first') + '</button>'
    : '<button class="btn light" data-act="readPause">' + (r.pausedAt ? 'Resume' : 'Pause') + '</button><button class="btn" style="background:#1F63B8" data-act="readSave">Finish &amp; save</button>';
  return '<div class="screen"><header class="hdr"><a class="round" href="#' + back + '" aria-label="Back">' + ic('back', '#111113', 20, 2.4) + '</a><h1>Reading</h1><span class="status" style="color:' + (!r.started || r.pausedAt ? '#5F5F66' : '#1F63B8') + '"><span class="dot" style="background:' + (!r.started || r.pausedAt ? '#8A8A92' : '#2F7FE0') + '"></span>' + status + '</span></header>' +
    picker +
    '<section class="card" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 16px"><span class="small muted" style="font-weight:700">THIS SESSION</span><span class="timer" data-tick="read">' + fmtClock(el) + '</span><span class="small muted" data-tick="readLeft">' + (!r.started ? (r.cur ? 'Ready when you are' : 'Pick a book to start') : left > 0 ? Math.ceil(left / 60) + ' min to today\'s goal' : 'Today\'s goal reached') + '</span></section>' +
    pages +
    (cur.length > 1 ? '<p class="note">Switch books any time; the timer keeps going and each book gets the time it was selected.</p>' : '') +
    '</div><div class="bottom">' + bottom + '</div>';
};
/* v0.3-21: this week's reading sessions in a sheet over Reading */
V['reading-week'] = function () {
  var tk = todayKey(), rows = [];
  weekKeys().forEach(function (k) { var d = peek(k); if (d && k <= tk) d.reading.forEach(function (r, i) { rows.push({ k: k, r: r, i: i }); }); });
  rows.reverse();
  var total = sum(rows, function (x) { return n(x.r.min); });
  var body = GRAB + '<div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;flex-direction:column;gap:2px"><h1 style="margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em">This week</h1><span class="small muted" style="font-size:13px;font-weight:600">' + Math.round(total) + ' min · ' + rows.length + ' session' + (rows.length === 1 ? '' : 's') + '</span></div></div>' +
    '<div class="card list">' + (rows.length ? rows.map(function (x) {
      var dt = parseKey(x.k), b = book(x.r.book), title = b ? b.title : 'Reading', t = x.r.t ? fmtTime(x.r.t) : '';
      return swRow('readsess|' + x.k + '|' + x.i, 'Delete', '<div class="row" style="min-height:60px"><div style="width:40px;display:flex;flex-direction:column;align-items:center;flex-shrink:0"><span class="small muted" style="font-weight:700;font-size:11px">' + DOW[dt.getDay()].toUpperCase() + '</span><span style="font-size:18px;font-weight:800">' + dt.getDate() + '</span></div><div class="grow"><span class="t">' + esc(title) + '</span><span class="s">' + (t ? t : '') + (x.r.page ? (t ? ' · ' : '') + (x.r.pages ? 'pages ' + (x.r.from || 0) + ' to ' : 'to page ') + x.r.page : '') + '</span></div><button class="rmin" data-act="editRead" data-k="' + x.k + '|' + x.i + '" aria-label="Change time, ' + Math.round(n(x.r.min)) + ' minutes">' + Math.round(n(x.r.min)) + ' min' + ic('pen', '#1F63B8', 13, 2.4) + '</button></div>');
    }).join('') : '<div class="empty">No reading sessions this week.</div>') + '</div>' +
    '<p class="note" style="margin:0 4px">Tap a session\'s time to change it, for example if you forgot to start the timer. Swipe a session left to delete it. Its minutes come off this week\'s totals. The page you\'re on stays the same.</p>';
  return V.reading() + '<div class="sheet-back" data-act="closeSheet"><section class="sheet" data-stop="1" aria-label="This week\'s reading sessions">' + body + '</section></div>';
};
V.library = function () {
  var year = UI.libYear || String(new Date().getFullYear()), status = UI.libStatus || 'All'; // v0.3-18..20
  var fin = S.books.filter(function (b) { return b.finishedAt && (year === 'All' || String(new Date(b.finishedAt).getFullYear()) === year); }).sort(function (a, b) { return b.finishedAt - a.finishedAt; });
  var cur = S.books.filter(function (b) { return !b.finishedAt; }).sort(function (a, b) { return (b.startedAt || 0) - (a.startedAt || 0); });
  var list = (status === 'Finished' ? [] : cur).concat(status === 'In progress' ? [] : fin);
  var mins = function (b) { var t = 0; Object.keys(S.days).forEach(function (k) { S.days[k].reading.forEach(function (r) { if (r.book === b.id) t += n(r.min); }); }); return t; };
  var pages = sum(fin, function (b) { return n(b.pages); }), hours = sum(fin, mins) / 60;
  var cy = new Date().getFullYear();
  return '<div class="screen">' + hdr('Library', 'reading') +
    '<section class="card" style="display:flex;justify-content:space-around;text-align:center">' + [[fin.length, 'books'], [comma(pages), 'pages'], [Math.round(hours) + ' h', 'read']].map(function (x) { return '<div><div style="font-size:22px;font-weight:800">' + x[0] + '</div><div class="small muted">' + x[1] + '</div></div>'; }).join('') + '</section>' +
    '<div class="seg" role="tablist" aria-label="Filter by status">' + ['All', 'In progress', 'Finished'].map(function (s) { var on = s === status; return '<button role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-act="libStatus" data-k="' + s + '">' + s + '</button>'; }).join('') + '</div>' +
    '<div class="pills">' + [String(cy), String(cy - 1), 'All'].map(function (y) { var on = y === year; return '<button class="pill" style="background:' + (on ? '#111113' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + ';border:' + (on ? 'none' : '1px solid #E3E3E8') + '" data-act="libYear" data-k="' + y + '">' + y + '</button>'; }).join('') + '</div>' +
    '<section class="card list">' + (list.length ? list.map(function (b) {
      var f = b.finishedAt ? new Date(b.finishedAt) : null;
      var meta = esc(b.author || '') + (f ? (b.pages ? ' · ' + b.pages + ' pages' : '') : ' · page ' + (b.page || 0) + (b.pages ? ' of ' + b.pages : '')) + ' · ' + fmtDur(mins(b));
      return '<a href="#book?id=' + b.id + '" class="row" style="min-height:72px">' + bookCover(b, 36, 52) + '<div class="grow"><span class="t">' + esc(b.title) + '</span><span class="s">' + meta + '</span></div>' + (f ? '<span class="small muted">' + MON[f.getMonth()] + ' ' + f.getDate() + '</span>' : '<span class="small" style="font-weight:700;color:#1F63B8;background:#DCE9FB;border-radius:8px;padding:4px 8px;white-space:nowrap">In progress</span>') + '</a>';
    }).join('') : '<div class="empty">' + (status === 'In progress' ? 'No books in progress.' : 'Books you finish show up here.') + '</div>') + '</section></div>';
};
function sessionBars(sess) { // v0.5-15: date under each bar, pages above it
  var md = function (k) { var d = parseKey(k); return (d.getMonth() + 1) + '/' + d.getDate(); }, max = Math.max.apply(null, sess.map(function (s) { return s.m; }).concat([1]));
  var a = md(sess[0].k), z = md(sess[sess.length - 1].k);
  return '<section class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:15px;font-weight:700">Reading sessions</h2><span class="small muted">' + (a === z ? a : a + ' to ' + z) + '</span></div>' +
    '<div class="sbars" tabindex="0" role="group" aria-label="Reading sessions, oldest to newest. Scroll sideways for older ones.">' + sess.map(function (s) {
      var has = s.p != null; return '<div role="img" aria-label="' + md(s.k) + ', ' + (has ? s.p + ' pages in ' : '') + Math.round(s.m) + ' minutes"><b>' + (has ? s.p + '<i> pg</i>' : '<i>–</i>') + '</b><span style="height:' + Math.max(4, Math.round(s.m / max * 84)) + 'px;background:' + (s.m >= S.goals.read ? '#2F7FE0' : '#AFCDF4') + '"></span><em>' + md(s.k) + '</em></div>';
    }).join('') + '</div><div style="display:flex;gap:12px;font-size:11px;color:#5F5F66"><span><span class="dot" style="background:#2F7FE0"></span> ' + S.goals.read + ' min or more</span><span><span class="dot" style="background:#AFCDF4"></span> shorter</span><span style="margin-left:auto">Taller is longer</span></div></section>';
}
V.book = function (params) {
  var b = book(params.id); if (!b) return V.library();
  var sess = [];
  Object.keys(S.days).sort().forEach(function (k) { S.days[k].reading.forEach(function (r) { if (r.book === b.id) sess.push({ k: k, m: n(r.min), p: r.pages }); }); });
  var total = sum(sess, function (s) { return s.m; }), daysN = Object.keys(sess.reduce(function (a, s) { a[s.k] = 1; return a; }, {})).length;
  var rating = b.rating || 0;
  var fd = b.finishedAt ? new Date(b.finishedAt) : null, st = fd ? 'Finished ' + MON[fd.getMonth()] + ' ' + fd.getDate() : 'In progress · page ' + (b.page || 0) + (b.pages ? ' of ' + b.pages : '');
  return '<div class="screen">' + hdr(b.title, params.from === 'reading' ? 'reading' : 'library') + // v0.3-15/16
    '<section class="card" style="display:flex;gap:16px;align-items:center">' + bookCover(b, 72, 104) + '<div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-size:18px;font-weight:800">' + esc(b.title) + '</span><span class="small muted">' + esc(b.author || '') + '</span><span class="small" style="align-self:flex-start;font-weight:700;border-radius:8px;padding:4px 8px;color:' + (fd ? '#146B36' : '#1F63B8') + ';background:' + (fd ? '#DDF2E3' : '#DCE9FB') + '">' + st + '</span></div></section>' + // v0.3-17
    '<div class="grid4" style="gap:8px">' + [[b.pages || '—', 'pages'], [fmtDur(total), 'read'], [sess.length, 'sessions'], [daysN, 'days']].map(function (x) { return '<div class="tile" style="text-align:center;padding:12px 6px"><div style="font-size:17px;font-weight:800">' + x[0] + '</div><div class="small muted">' + x[1] + '</div></div>'; }).join('') + '</div>' +
    (sess.length ? sessionBars(sess) : '') +
    '<section class="card" style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:15px;font-weight:700">Your rating</span><div class="stars">' + [1, 2, 3, 4, 5].map(function (k) { return '<button data-act="rate" data-k="' + b.id + '|' + k + '" aria-label="' + k + ' stars"><svg width="28" height="28" viewBox="0 0 24 24" fill="' + (k <= rating ? '#2F7FE0' : 'none') + '" stroke="' + (k <= rating ? '#2F7FE0' : '#C9C9D0') + '" stroke-width="1.8" stroke-linejoin="round">' + ICON.star + '</svg></button>'; }).join('') + '</div></section>' +
    '<h2 class="sec-label">Notes</h2><section class="card"><textarea class="plain" style="min-height:120px;font-size:15px;line-height:1.5;resize:none" placeholder="What stuck with you?" data-in="bookNotes" data-k="' + b.id + '">' + esc(b.notes || '') + '</textarea></section></div>';
};

/* Meditation */
V.meditation = function () {
  var tk = todayKey(), m = medMin(tk), g = S.goals, w = weekKeys(), d = peek(tk);
  var vals = w.map(function (k) { return medMin(k) >= g.med; });
  var st = 0; for (var x = new Date(m >= g.med ? Date.now() : addDays(new Date(), -1)); medMin(keyOf(x)) >= g.med && st < 3650; x = addDays(x, -1)) st++;
  var len = S.settings.medLen, lastT = d && d.med.length ? d.med[d.med.length - 1].t : null;
  return '<div class="screen">' + hdr('Meditation') +
    '<section class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:14px">' + ring(64, 25, 8, '#0FA294', m / g.med) + '<div style="display:flex;flex-direction:column;gap:2px"><span class="small muted" style="font-weight:600">Today</span><span style="font-size:20px;font-weight:800">' + m + ' min' + (m >= g.med ? ' done' : '') + '</span>' + (lastT ? '<span class="small muted">last at ' + fmtTime(lastT) + '</span>' : '') + '</div></div>' + weekDots(vals, '#0FA294') +
    '<span class="small muted">' + (st > 0 ? st + '-day streak · ' : '') + vals.filter(Boolean).length + ' of 7 days this week</span></section>' +
    '<h2 class="sec-label">Session length</h2><div style="display:flex;gap:8px">' + [5, 10, 15, 20].map(function (l) { var on = l === len; return '<button class="pill" style="flex:1;height:48px;background:' + (on ? '#0B7D72' : '#fff') + ';color:' + (on ? '#fff' : '#111113') + ';border:' + (on ? 'none' : '1px solid #E3E3E8') + '" data-act="medLen" data-k="' + l + '">' + l + 'm</button>'; }).join('') + '</div>' +
    '<section class="card list"><div class="row"><div class="grow"><span class="t">Breathing guide</span><span class="s">A soft circle to follow</span></div>' + toggleEl(S.settings.medGuide, 'medGuide') + '</div><div class="row"><div class="grow"><span class="t">Ending bell</span><span class="s">Soft chime</span></div></div></section>' +
    '<p class="note">Keep the app open during a session. The screen stays on while the timer runs.</p></div>' +
    '<div class="bottom"><a href="#meditate" class="btn" style="background:#0B7D72">Start ' + len + ' min session</a></div>';
};
var med = null; // running meditation
V.meditate = function () {
  if (!med) { med = { start: Date.now(), len: S.settings.medLen * 60, pausedTotal: 0, pausedAt: null }; startSound(S.settings.medSound); }
  var el = medElapsed(), left = med.len - el;
  var sound = S.settings.medSound;
  var sounds = ['Off', 'Rain', 'Ocean', 'Forest', 'Noise'];
  return '<div class="med-screen"><div class="screen" style="gap:18px">' +
    '<header class="hdr"><span style="flex:1;font-size:15px;font-weight:700">' + Math.round(med.len / 60) + ' min session</span><button class="small" style="color:#9FD8D1;font-weight:700" data-act="medEnd">End early</button></header>' +
    '<div style="text-align:center;display:flex;flex-direction:column;gap:6px"><span class="timer" style="color:#E6F6F4" data-tick="med">' + fmtClock(left) + '</span><span class="small" style="color:#9FD8D1">left</span></div>' +
    (S.settings.medGuide ? '<div class="breathing' + (med.pausedAt ? ' paused' : '') + '" style="--at:-' + (el % 10).toFixed(3) + 's"><div style="height:220px;display:flex;align-items:center;justify-content:center"><div class="breath"></div></div><div class="bwords"><span class="bin">Breathe in</span><span class="bout">Breathe out</span></div><p class="note" style="text-align:center;color:#9FD8D1">In as it grows, out as it shrinks.</p></div>' : /* v0.5-12: circle and words share one 10 second clock */  '<div style="height:120px"></div>') +
    '<section class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between"><span class="small" style="font-weight:700;color:#9FD8D1">BACKGROUND SOUND</span><span class="small" id="sndNow" style="font-weight:600;color:#9FD8D1">' + soundNote(sound) + '</span></div><div style="display:flex;gap:6px">' + sounds.map(function (k) {
      var on = k === sound; return '<button style="flex:1;height:64px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:11px;font-weight:700;background:' + (on ? '#E6F6F4' : 'rgba(255,255,255,.06)') + ';color:' + (on ? '#0B5E56' : '#E6F6F4') + '" data-act="medSound" data-k="' + k + '">' + ic(k.toLowerCase(), on ? '#0B5E56' : '#E6F6F4', 20) + (k === 'Noise' ? 'Brown' : k) + '</button>';
    }).join('') + '</div><label style="display:flex;align-items:center;gap:12px;font-size:13px;font-weight:600">Volume<input type="range" min="0" max="1" step="0.05" value="' + S.settings.medVol + '" data-in="medVol" style="flex:1;accent-color:#5CC6BA"></label></section></div>' +
    '<div class="bottom" style="background:linear-gradient(to top,#0E2B28 70%,rgba(14,43,40,0))"><button class="btn" style="background:#E6F6F4;color:#0B5E56" data-act="medPause">' + (med.pausedAt ? 'Resume' : 'Pause') + '</button></div></div>';
};
function medElapsed() { if (!med) return 0; var end = med.pausedAt || Date.now(); return (end - med.start - med.pausedTotal) / 1000; }

/* v0.5-11: sound engine. Rain, Ocean and Forest are recordings from the open sounds-for-focus package (MIT), streamed
   from its public CDN and kept on the phone after the first play. Brown noise is made for this app and ships with it.
   Each layer is cut, crossfaded into a seamless loop, levelled and softened here. */
var SND_BASE = 'https://cdn.jsdelivr.net/npm/sounds-for-focus@0.1.0/audio/';
var SOUNDS = { // layers: file, start s, length s (0 = all), crossfade s, level dB, crest dB
  Rain: { note: 'Steady rain on leaves', gain: 0.92, layers: [['rain/light-rain', 5, 78, 3, -26, 13], ['rain/rain-on-leaves', 0, 0, 2, -31, 13]] },
  Ocean: { note: 'Waves breaking on a beach', gain: 1.05, layers: [['nature/waves', 0, 0, 4, -24, 15]] },
  Forest: { note: 'Birdsong, wind in the trees', gain: 1.1, layers: [['animals/birds', 34, 80, 3, -28, 17], ['nature/wind-in-trees', 0, 0, 3, -33, 13]] },
  Noise: { note: 'Deep brown noise', gain: 0.8, layers: [['brown', 0.2, 39, 0, 0, 0]] }
};
var audio = { ctx: null, nodes: null, vol: null, want: null, buf: {}, state: '' };
function soundNote(k) { return !SOUNDS[k] ? 'Silence' : audio.want === k && audio.state === 'load' ? 'Loading…' : SOUNDS[k].note; }
function sndState(st) { audio.state = st; var el = document.getElementById('sndNow'); if (el) el.textContent = soundNote(S.settings.medSound); }
function sndVol() { return Math.pow(S.settings.medVol, 1.6) * 1.6; }
function audioCtx() { // must run inside a tap the first time, or the iPhone keeps it silent
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  if (!audio.ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    audio.ctx = new AC(); audio.vol = audio.ctx.createGain(); audio.vol.gain.value = sndVol(); audio.vol.connect(audio.ctx.destination);
  }
  if (audio.ctx.state !== 'running') audio.ctx.resume();
  return audio.ctx;
}
function sndUrl(f) { return f === 'brown' ? 'sounds/brown.mp3' : SND_BASE + f + '.mp3'; }
function sndFetch(f) { // saved on the phone after the first download, so it also plays offline
  var url = sndUrl(f), get = function (c) { return fetch(url).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); if (c) c.put(url, r.clone()).catch(function () {}); return r; }); };
  if (!window.caches) return get(null).then(function (r) { return r.arrayBuffer(); });
  return caches.open('habits-sounds').catch(function () { return null; }).then(function (c) { return c ? c.match(url).then(function (r) { return r || get(c); }) : get(null); }).then(function (r) { return r.arrayBuffer(); });
}
function sndLoop(ctx, src, L) {
  var sr = src.sampleRate, from = Math.round(L[1] * sr), len = Math.min(src.length - from, L[2] ? Math.round(L[2] * sr) : Infinity), xf = Math.round(L[3] * sr), N = len - xf;
  var out = ctx.createBuffer(src.numberOfChannels, N, sr), pow = 0, c, i;
  for (c = 0; c < out.numberOfChannels; c++) {
    var a = src.getChannelData(c), o = out.getChannelData(c);
    for (i = 0; i < N; i++) o[i] = a[from + i];
    for (i = 0; i < xf; i++) { var t = i / xf * Math.PI / 2; o[i] = o[i] * Math.sin(t) + a[from + N + i] * Math.cos(t); } // the tail fades into the head
    for (i = 0; i < N; i++) pow += o[i] * o[i];
  }
  if (!L[4]) return out;
  var g = Math.pow(10, L[4] / 20) / Math.sqrt(pow / (N * out.numberOfChannels) || 1), top = Math.pow(10, (L[4] + L[5]) / 20);
  var B = Math.round(sr * 0.01), nb = Math.ceil(N / B), pk = new Float32Array(nb), gn = new Float32Array(nb); // 10 ms look-ahead limiter, so pops don't jump out
  for (c = 0; c < out.numberOfChannels; c++) { o = out.getChannelData(c); for (i = 0; i < N; i++) { var v = Math.abs(o[i]) * g, b = i / B | 0; if (v > pk[b]) pk[b] = v; } }
  for (i = 0; i < nb; i++) gn[i] = Math.min(1, top / Math.max(pk[i], pk[(i + 1) % nb], pk[(i + nb - 1) % nb], 1e-9));
  for (c = 0; c < out.numberOfChannels; c++) { o = out.getChannelData(c); for (i = 0; i < N; i++) { b = i / B | 0; var f = (i - b * B) / B; o[i] *= g * (gn[b] * (1 - f) + gn[(b + 1) % nb] * f); } }
  return out;
}
function sndLoad(ctx, L) {
  if (audio.buf[L[0]]) return Promise.resolve(audio.buf[L[0]]);
  return sndFetch(L[0]).then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); }).then(function (d) { return (audio.buf[L[0]] = sndLoop(ctx, d, L)); });
}
function startSound(kind) {
  stopSound(); var P = SOUNDS[kind]; if (!P) return;
  var ctx; try { ctx = audioCtx(); } catch (e) {} if (!ctx) return;
  audio.want = kind; sndState('load');
  Promise.all(P.layers.map(function (L) { return sndLoad(ctx, L); })).then(function (bufs) {
    if (audio.want !== kind || audio.nodes) return;
    var g = ctx.createGain(), now = ctx.currentTime; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(P.gain, now + 1.5); g.connect(audio.vol);
    audio.nodes = { g: g, src: bufs.map(function (b) { var s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); return s; }) };
    sndState('play');
  }).catch(function (e) { console.warn('sound', e); if (audio.want === kind) { audio.want = null; sndState(''); toast(kind === 'Noise' ? 'Brown noise didn\'t load. Tap it to try again.' : kind + ' didn\'t load. Check your connection, then tap it again.'); } });
}
function stopSound() {
  audio.want = null; audio.state = ''; var x = audio.nodes; audio.nodes = null; if (!x) return;
  try { var t = audio.ctx.currentTime; x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(0, t + 0.8); x.src.forEach(function (s) { s.stop(t + 0.9); }); } catch (e) {}
}
function bell() {
  try {
    var ctx = audioCtx(); if (!ctx) return;
    [528, 792, 1056].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.25 / (i + 1), ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 4.1);
    });
  } catch (e) {}
}
var wakeLock = null;
function keepAwake(on) {
  try {
    if (on && navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () {});
    if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
  } catch (e) {}
}
function finishMed(early) {
  var mins = Math.floor(medElapsed() / 60);
  if (!early) mins = Math.round(med.len / 60);
  stopSound(); keepAwake(false); med = null;
  if (mins >= 1) { day().med.push({ min: mins, t: Date.now() }); save(); toast(mins + ' min meditation saved'); }
  else toast('Session under a minute, not saved');
  go(fromLog() ? 'log' : 'meditation');
}

/* Vice */
function curVice() { var vs = S.vices; return vs.filter(function (v) { return v.id === UI.viceTab; })[0] || vs[0]; }
V.vice = function () { // v0.4-06/07
  var v = curVice(), K = viceKind(v), tk = todayKey(), sel = UI.viceSel || tk, isToday = sel === tk, m = monday(new Date());
  var w = viceWeek(v), left = v.days - w.days, cnt = viceCount(sel, v.id), dw = K.dayWord, sd = parseKey(sel);
  var tabs = S.vices.map(function (t) {
    var on = t.id === v.id;
    return '<button role="tab" aria-selected="' + on + '" class="vtab' + (on ? ' on' : '') + '" data-act="viceTab" data-k="' + t.id + '" data-hold="viceHold">' + ic(viceIcon(t), on ? '#fff' : '#111113', 16, 2.2) + esc(t.name) + '</button>';
  }).join('') + (S.vices.length < MAX_VICES ? '<a href="#vice-add" class="vtab vadd">' + ic('plus', '#3A3A40', 14, 2.6) + 'Add tracker</a>' : '');
  var title = isToday ? (dw === 'night' ? 'Tonight' : 'Today') : DOWL[sd.getDay()] + ', ' + MON[sd.getMonth()] + ' ' + sd.getDate();
  var note;
  if (cnt === 0) note = isToday ? 'Nothing logged ' + (dw === 'night' ? 'tonight' : 'today') + '. Tap + to add one.' : 'Nothing logged that day. Tap + to add.';
  else if (cnt < v.max) note = (v.max - cnt) + ' left before your daily max of ' + v.max + '.';
  else if (cnt === v.max) note = 'That is your ' + v.max + '-' + K.one + ' max for the day.';
  else note = 'Over your ' + v.max + '-' + K.one + ' max that day.';
  return '<div class="screen">' + hdr('Vice', '', 'Week of ' + MON[m.getMonth()] + ' ' + m.getDate()) +
    '<div class="vtabs" role="tablist" aria-label="Trackers">' + tabs + '</div>' +
    '<span class="small muted" style="margin:-6px 4px 0;font-size:11px">Up to 3 trackers. Press and hold a tab to rename or remove it.</span>' +
    '<section class="card" style="display:flex;align-items:center;gap:18px">' + ring(110, 44, 12, '#E5484D', v.days ? w.days / v.days : (w.days ? 1 : 0), 0.16, '<text x="55" y="60" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" font-weight="800" fill="#111113">' + w.days + '/' + v.days + '</text>') +
    '<div style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:18px;font-weight:800">' + (left > 0 ? left + ' ' + dw + (left === 1 ? '' : 's') + ' left' : left === 0 ? 'Limit reached' : 'Over by ' + (-left)) + '</span><span class="small muted">' + dw + 's this week · resets Monday</span></div>' +
    '<div style="display:flex;flex-direction:column;gap:2px"><span class="small muted" style="font-weight:600">' + cap(K.unit) + ' this week</span><span style="font-size:18px;font-weight:800">' + w.total + '</span></div></div></section>' +
    habitCal('vice', v) +
    '<section class="card" style="display:flex;flex-direction:column;gap:12px;' + (isToday ? '' : 'background:#FFF5F5;box-shadow:inset 0 0 0 1.5px #E5484D') + '"><div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;flex-direction:column"><span style="font-size:15px;font-weight:700">' + title + '</span><span class="small muted">' + (v.kind === 'alcohol' ? 'Standard drinks' : cap(K.unit) + ' used') + ' · max ' + v.max + '</span></div><div class="stepper"><button data-act="viceStep" data-k="-1" aria-label="One fewer">−</button><span style="font-size:32px;font-weight:800;min-width:30px;text-align:center" aria-live="polite">' + cnt + '</span><button data-act="viceStep" data-k="1" aria-label="One more">+</button></div></div><span class="small" style="font-weight:600;color:' + (cnt >= v.max && cnt ? '#B3262C' : '#5F5F66') + '">' + note + '</span>' +
    (isToday ? '' : '<button class="pill" style="align-self:flex-start;background:#111113;color:#fff;border:none;height:34px" data-act="viceToday">Back to today</button>') + '</section>' +
    '<span class="small muted" style="margin:-4px 4px 0;font-size:11px;line-height:1.5">Leaving this page always brings the counter back to today.</span>' +
    '</div>';
};
V['vice-add'] = function () { // v0.4-07: add a tracker
  var a = UI.viceAdd || (UI.viceAdd = { pick: '', name: '' }), have = {};
  S.vices.forEach(function (v) { have[v.kind] = true; });
  var opts = [['cigs', 'Cigarettes'], ['weed', 'Weed'], ['custom', 'Custom']];
  var why = a.pick === 'cigs' ? 'There is no safe level of smoking (US Surgeon General, 2020). A low limit helps you see each one.' : a.pick === 'weed' ? 'Lower-Risk Cannabis Use Guidelines (Fischer et al., 2022): use less often, ideally no more than one day a week.' : a.pick === 'custom' ? 'Starts at 1 day a week and 1 time a day. Change limits any time in Goals.' : 'Pick what to track. Limits start low and you can change them in Goals.';
  var nm = a.pick === 'cigs' ? 'Cigarettes' : a.pick === 'weed' ? 'Weed' : (a.name || '').trim();
  var ok = a.pick && nm;
  var unit = a.pick === 'cigs' ? 'Cigarettes' : 'Times used';
  return V.vice() + '<div class="sheet-back" data-act="closeSheet"><section class="sheet" data-stop="1" aria-label="Add a tracker">' + GRAB + '' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em">Add a tracker</h1></div>' +
    '<div class="grid3" role="radiogroup" aria-label="Tracker">' + opts.map(function (o) {
      var taken = o[0] !== 'custom' && have[o[0]], on = a.pick === o[0];
      return '<button role="radio" aria-checked="' + on + '"' + (taken ? ' disabled' : '') + ' class="qbtn" data-act="vicePick" data-k="' + o[0] + '" style="opacity:' + (taken ? .4 : 1) + ';box-shadow:' + (on ? 'inset 0 0 0 2px #111113' : 'inset 0 0 0 1px #E3E3E8') + '"><span class="ic" style="background:#FBE1E2;width:40px;height:40px;border-radius:14px">' + ic(VICE_KINDS[o[0]].icon, '#B3262C', 22, 2.2) + '</span>' + o[1] + '</button>';
    }).join('') + '</div>' +
    (a.pick === 'custom' ? '<label class="field" style="background:#fff"><span class="small muted" style="font-weight:600">Name</span><input data-in="viceName" value="' + esc(a.name) + '" placeholder="e.g. Vaping" maxlength="20" style="font-size:17px;font-weight:700"></label>' : '') +
    '<section class="card list" style="padding:4px 16px"><div class="row"><div class="grow"><span class="t">Days per week</span><span class="s">Limit, resets Monday</span></div><span class="gval">1</span></div><div class="row"><div class="grow"><span class="t">Max per day</span><span class="s">' + unit + '</span></div><span class="gval">1</span></div></section>' +
    '<p class="note" style="margin:0 4px">' + why + '</p>' +
    '<button class="btn" data-act="viceAddOk"' + (ok ? '' : ' disabled') + '>' + (ok ? 'Add ' + esc(nm) : 'Add tracker') + '</button></section></div>';
};

/* Settings & goals */
V.settings = function () {
  var u = S.settings.units;
  function seg(list, cur, act) { return '<div class="seg" style="width:140px">' + list.map(function (l) { return '<button class="' + (l === cur ? 'on' : '') + '" data-act="' + act + '" data-k="' + l + '">' + l + '</button>'; }).join('') + '</div>'; }
  return '<div class="screen">' + hdr('Settings') +
    '<a href="#goals" class="goalstile"><svg width="48" height="48" viewBox="0 0 160 160" aria-hidden="true" style="flex-shrink:0"><g transform="rotate(-90 80 80)" fill="none" stroke-width="18" stroke-linecap="round">' + HABITS.map(function (h, i) { return '<circle cx="80" cy="80" r="62" stroke="' + COLORS[h.key] + '" stroke-dasharray="51 339" stroke-dashoffset="' + (-65 * i) + '"/>'; }).join('') + '</g></svg><div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:16px;font-weight:700">Goals</span><span style="font-size:13px;color:#C9C9D0">Targets, water, what you track and your Vice limits</span></div>' + ic('chev', '#FFFFFF', 18, 2.4) + '</a>' + // v0.3-23
    (function () { var on = S.vacation && S.vacation.on, since = on && S.vacation.since ? parseKey(S.vacation.since) : null;
      return '<h2 class="sec-label">Away</h2><section class="card vacrow' + (on ? ' on' : '') + '"><span class="vacic">' + ic('palm', '#B8860B', 20, 2) + '</span><div class="grow" style="display:flex;flex-direction:column;gap:1px"><span style="font-size:15px;font-weight:600">Vacation mode</span><span class="small muted">' + (on ? 'On since ' + DOW[since.getDay()] + ', ' + MON[since.getMonth()] + ' ' + since.getDate() : 'Mark days away so they don\'t count against you') + '</span></div><button class="toggle' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="Vacation mode" data-act="vacToggle"></button></section>'; })() +
    '<h2 class="sec-label">Units</h2><section class="card list"><div class="row"><span class="grow t">Weight</span>' + seg(['lbs', 'kg'], u.weight, 'unitW') + '</div><div class="row"><span class="grow t">Distance</span>' + seg(['mi', 'km'], u.dist, 'unitD') + '</div><div class="row"><span class="grow t">Water</span>' + seg(['oz', 'ml'], u.water || 'oz', 'unitWater') + '</div></section>' +
    '<h2 class="sec-label">Apple Health</h2><a href="#health" class="card list"><div class="row"><div class="grow"><span class="t">Sleep and steps shortcut</span><span class="s">' + (S.lastSync ? 'Last synced ' + new Date(S.lastSync).toLocaleString() : 'Not set up yet') + (S.settings.sleepSrc === 'health' ? '' : '. Sleep: off, entered by hand (switch in Goals)') + '</span></div>' + ic('chev', '#8A8A92', 18) + '</div></a>' +
    '<h2 class="sec-label">Food database</h2><section class="card list"><label class="row"><div class="grow"><span class="t">USDA API key</span><span class="s">Optional. The shared free key allows about 30 searches an hour. Get your own free key at fdc.nal.usda.gov.</span></div></label><input class="plain" style="height:44px;font-size:15px;border-top:1px solid #EEEEF1" placeholder="Paste key (optional)" value="' + esc(S.settings.usdaKey) + '" data-in="usdaKey"></section>' +
    '<h2 class="sec-label">Reminders</h2><section class="card"><p class="note" style="margin:0">Reminders come with the real iPhone app. For now, set them in the iPhone Reminders or Clock app.</p></section>' +
    '<h2 class="sec-label">Your data</h2><section class="card list"><button class="row" style="width:100%;text-align:left" data-act="exportCsv"><span class="grow t">Export my data</span><span class="small muted">CSV</span></button><button class="row" style="width:100%;text-align:left" data-act="backup"><span class="grow t">Back up everything</span><span class="small muted">JSON file</span></button><label class="row" style="cursor:pointer"><span class="grow t">Restore from backup</span><input type="file" accept="application/json,.json" data-in="restore" style="display:none"><span class="small muted">Choose file</span></label></section>' +
    '<p class="note">Everything is stored only on this phone, in Safari. Back up once in a while so nothing is lost if Safari data gets cleared.</p>' +
    '<section class="card list"><a href="#onboarding" class="row"><span class="grow t">Run setup again</span></a><button class="row" style="width:100%;text-align:left" data-act="sample"><span class="grow t">Load sample week</span><span class="small muted">to try it out</span></button><button class="row" style="width:100%;text-align:left;color:#B3262C" data-act="wipe"><span class="grow t">Erase all data</span></button></section></div>';
};
function goalsDraft() { // v0.4-18: everything on Goals is a draft until Save
  if (UI.gd) return UI.gd;
  var g = Object.assign({}, S.goals); g.water = wShow(n(g.water)); g.bottle = wShow(n(g.bottle));
  UI.gd = { g: g, plan: S.settings.plan, weight: String(S.settings.weightLbs), maint: String(S.settings.maint), ring: S.settings.ring || 'protein', sleepSrc: S.settings.sleepSrc || 'manual', off: Object.assign({}, S.off), vices: S.vices.map(function (v) { return Object.assign({}, v); }) };
  UI.gd0 = goalsSnap(UI.gd);
  return UI.gd;
}
function goalsSnap(d) { var g = {}; Object.keys(d.g).forEach(function (k) { g[k] = n(d.g[k]); }); return JSON.stringify([g, d.plan, n(d.weight), n(d.maint), d.ring, d.sleepSrc, Object.keys(d.off).filter(function (k) { return d.off[k]; }).sort(), d.vices.map(function (v) { return [v.id, n(v.days), n(v.max)]; })]); }
function goalsDirty() { return !!(UI.gd && goalsSnap(UI.gd) !== UI.gd0); }
function askSaveGoals(target) {
  openModal({ title: 'Save your changes?', body: '<p style="margin:0">You changed some goals but haven\'t saved them yet.</p>', ok: 'Save and leave', cancel: 'Keep editing', alt: 'Leave without saving',
    onOk: function () { A.saveGoals(true); UI.goalsLeave = true; location.hash = target; },
    onAlt: function () { UI.gd = null; UI.goalsLeave = true; location.hash = target; } });
}
function goalsMark() { var dirty = goalsDirty(), h = document.getElementById('goalsHint'), b = document.getElementById('goalsSave'); if (h) h.textContent = dirty ? 'Unsaved changes' : 'Tap a number to edit'; if (b) { b.textContent = dirty ? 'Save goals' : 'Saved'; b.disabled = !dirty; } }
V.goals = function () {
  var d = goalsDraft(), g = d.g, maint = n(d.maint) || 2530, wt = n(d.weight) || 165;
  var pct = Math.round((n(g.kcal) / maint - 1) * 100), gkg = (n(g.protein) / (wt / 2.2046)).toFixed(1), wu = wUnit();
  var inSt = 'width:76px;height:40px;border:none;border-radius:10px;background:#F4F4F6;text-align:center;font-size:17px;font-weight:800;outline:none';
  function row(key, label, hint, unit, inAttr) { return '<label class="row"><div class="grow"><span class="t">' + label + '</span><span class="s"' + (key === 'bottle' ? ' id="bottlesHint"' : key === 'protein' ? ' id="gkgHint"' : key === 'kcal' ? ' id="pctHint"' : '') + '>' + hint + '</span></div><input inputmode="decimal" value="' + esc(inAttr ? inAttr.v : g[key]) + '" ' + (inAttr ? inAttr.a : 'data-in="goal" data-k="' + key + '" id="g_' + key + '"') + ' style="' + inSt + '" aria-label="' + label + ' in ' + unit + '"><span class="small muted" style="width:58px">' + unit + '</span></label>'; }
  function sub(t) { return '<span class="gsub">' + t + '</span>'; }
  var bottles = (n(g.water) / (n(g.bottle) || 1)).toFixed(1).replace(/\.0$/, '');
  var healthyOn = HABITS.filter(function (h) { return !d.off[h.key]; }).length;
  var groups = [
    ['exercise', 'Exercise', '#F2622E', 'Daily ring: any workout', row('steps', 'Steps', 'Secondary goal, not part of the ring', 'per day') + row('strength', 'Strength days', 'Push, pull and legs at least once', 'per week') + row('cardio', 'Cardio', 'Guideline is 150 to 300', 'min / wk')],
    ['nutrition', 'Nutrition', '#22A04B', 'ring',
      '<div style="display:flex;flex-direction:column;gap:8px;padding:12px 0"><span style="font-size:13px;font-weight:700;color:#3A3A40">Weight goal</span><div class="seg" role="radiogroup" aria-label="Weight goal">' + ['bulk', 'recomp', 'diet'].map(function (k) { var on = d.plan === k; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="goalsPlan" data-k="' + k + '">' + PLANS[k].label + '</button>'; }).join('') + '</div><span class="small muted" style="line-height:1.45">' + PLANS[d.plan].what + ' Picking one resets calories and protein below.</span></div>' +
      row('', 'Body weight', 'Changing it updates protein', 'lbs', { v: d.weight, a: 'data-in="setWeight" id="gWeight"' }) + row('', 'Maintenance', 'Changing it updates calories', 'kcal', { v: d.maint, a: 'data-in="setMaint" id="gMaint"' }) +
      sub('Targets') + row('kcal', 'Calories', (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct) + '% of maintenance (' + comma(maint) + ')', 'kcal') + row('protein', 'Protein', gkg + ' g per kg at ' + wt + ' lbs', 'g') + row('fiber', 'Fiber', 'Aim for 25 g or more', 'g') +
      sub('Water') + row('water', 'Daily target', 'About 3 L a day from drinks (National Academies)', wu) + row('bottle', 'Your bottle', 'One tap adds a bottle · ' + bottles + ' bottles a day', wu), 'Water is tracked on its own and does not close the ring.'],
    ['sleep', 'Sleep', '#4B47C9', 'Daily ring',
      '<div style="display:flex;flex-direction:column;gap:8px;padding:12px 0"><span style="font-size:13px;font-weight:700;color:#3A3A40">How sleep is tracked</span><div class="seg" role="radiogroup" aria-label="How sleep is tracked">' + [['manual', 'Manual'], ['health', 'Apple Health']].map(function (k) { var on = d.sleepSrc === k[0]; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="goalsSleep" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><span class="small muted" style="line-height:1.45">' + (d.sleepSrc === 'manual' ? 'You enter when you fell asleep and woke up each morning on the Sleep page.' : 'The Habit Sync shortcut reads last night\'s sleep from Apple Health (Whoop) each morning.') + '</span></div>' +
      row('sleep', 'Time asleep', d.sleepSrc === 'manual' ? 'From the times you enter' : 'Read from Whoop', 'hours') + row('window', 'Bed and wake window', 'Keeps your schedule steady', '± min'), 'Today\'s sleep ring reflects last night\'s sleep.'],
    ['meditation', 'Meditation', '#0FA294', 'Daily ring', row('med', 'Session', 'Each day', 'min')],
    ['reading', 'Reading', '#2F7FE0', 'Daily ring', row('read', 'Reading time', 'Each day', 'min')],
    ['journal', 'Journal', '#8B5CF6', 'Daily ring', row('journal', 'Entries', 'Closes on days you write', 'per week')],
    ['vice', 'Vice', '#E5484D', 'Limits, not a goal', d.vices.map(function (v, i) { // v0.4-17
      var K = viceKind(v), al = v.kind === 'alcohol';
      return sub(esc(v.name)) + row('', al ? 'Drinking nights' : 'Days used', 'Resets Monday', 'per week', { v: v.days, a: 'data-in="goalVice" data-k="' + i + '|days"' }) + row('', al ? 'Drinks per night' : (v.kind === 'cigs' ? 'Cigarettes per day' : 'Times per day'), al ? 'Standard drinks' : cap(K.unit) + ' used', 'max', { v: v.max, a: 'data-in="goalVice" data-k="' + i + '|max"' });
    }).join(''), 'Add or remove vice trackers on the Vice page.']
  ];
  var dirty = goalsDirty();
  return '<div class="screen">' + hdr('Goals', 'settings', '<span id="goalsHint">' + (dirty ? 'Unsaved changes' : 'Tap a number to edit') + '</span>') +
    groups.map(function (gr) {
      var on = !d.off[gr[0]], vice = gr[0] === 'vice';
      var tag = gr[3] === 'ring' ? '<button class="gtag" data-act="ringOpen" aria-label="Choose what closes the nutrition ring">Daily ring: ' + { protein: 'protein', plus: '+calorie', minus: '−calorie' }[d.ring] + ' ' + ic('down', '#5F5F66', 12, 2.6) + '</button>' : '<span class="gtag" style="' + (vice ? 'background:#FDECEC;color:#B3262C' : '') + '">' + gr[3] + '</span>';
      return '<section class="card list"><div style="display:flex;align-items:center;gap:8px;padding:12px 0 ' + (on ? 4 : 12) + 'px"><span class="lbl grow" style="font-size:15px;font-weight:800;color:' + (on ? '#111113' : '#8A8A92') + '"><span class="dot" style="background:' + gr[2] + '"></span>' + gr[1] + '</span>' + (on ? tag : '') + '<button class="toggle' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Track ' + gr[1] + '" data-act="goalsTrack" data-k="' + gr[0] + '"></button></div>' +
        (on ? gr[4] + (gr[5] ? '<p class="note" style="margin:0;padding:2px 0 12px">' + gr[5] + '</p>' : '') : '<p class="note" style="margin:0;padding:0 0 12px">Not tracked. It leaves Today, Trends and Quick Log. Your history is kept if you turn it back on.</p>') + '</section>';
    }).join('') +
    '<p class="note">Defaults come from your research spec. Only healthy habits you track count toward the Today ring; Vice limits are tracked separately. At least one healthy habit stays on.</p></div>' +
    '<div class="bottom"><button class="btn" id="goalsSave" data-act="saveGoals"' + (dirty ? '' : ' disabled') + '>' + (dirty ? 'Save goals' : 'Saved') + '</button></div>';
};

/* Version upgrade (v0.2-26): a new version starts fresh so onboarding runs again */
V.upgrade = function () {
  if (!pendingUpgrade) { setTimeout(function () { go(''); }, 0); return ''; }
  return '<div class="screen" style="gap:18px;padding-top:calc(var(--safe-top) + 48px)"><span class="vbadge">New version · v' + APP_VERSION + '</span>' +
    '<h1 style="margin:0;font-size:30px;font-weight:800;letter-spacing:-.02em">Habits has been updated</h1>' +
    '<p style="margin:0;color:#5F5F66;font-size:15px;line-height:1.5">Each new version starts fresh so you can try everything again, setup included. Starting fresh erases what is saved on this phone from v' + esc(pendingUpgrade) + '.</p>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px"><span style="font-size:15px;font-weight:700">Want to keep your data?</span><span class="small muted" style="line-height:1.5">Save a backup file first. You can bring it back later from Settings, then Restore from backup.</span><button class="btn light" style="flex:0 0 52px" data-act="backup">Back up everything</button></section>' +
    '<p class="note"><a class="link" href="' + CHANGES_URL + '" target="_blank" rel="noopener">What\'s new in v' + APP_VERSION + '</a></p></div>' +
    '<div class="bottom"><button class="btn" data-act="upReset">Start fresh</button></div>';
};
function upReset() {
  if (!confirmTap('upreset', 'Tap again to erase saved data and start setup')) return;
  document.querySelectorAll('.toast').forEach(function (t) { t.remove(); });
  S = defaults(); pendingUpgrade = null; UI = {}; try { localStorage.removeItem(LASTKEY); } catch (e) {} save(); go('onboarding');
}

/* Onboarding */
// v0.4-01/02/09/13/15/16: welcome, a page per habit, Home Screen, then pick what to track
var OB_DEF = { strength: '3', cardio: '150', steps: '7000', weight: '165', maint: '2530', water: '100', bottle: '24', sleep: '7', window: '30', med: '10', read: '30', journal: '3',
  plan: 'recomp', ring: 'protein', sleepSrc: 'manual', 'alcohol.days': '2', 'alcohol.max': '3', 'cigs.days': '1', 'cigs.max': '1', 'weed.days': '1', 'weed.max': '1', 'custom.days': '1', 'custom.max': '1' };
var OB_KEYS = { 1: ['strength', 'cardio', 'steps'], 2: ['weight', 'maint', 'water', 'bottle', 'plan', 'ring'], 3: ['sleep', 'window', 'sleepSrc'], 4: ['med'], 5: ['read'], 6: ['journal'], 7: ['alcohol.days', 'alcohol.max', 'cigs.days', 'cigs.max', 'weed.days', 'weed.max', 'custom.days', 'custom.max'] };
var OB_HAB = [null,
  { key: 'exercise', bg: '#C2480F', icon: 'dumbbell', s1: 'pulse', s2: 'shoe', title: 'Move most days, lift a few', why: 'Adults who get 150 to 300 minutes of cardio a week and lift on 2 or more days live longer and feel better. The ring closes on any day you finish a workout.', cite: 'WHO physical activity guidelines, 2020 · Paluch 2022 (steps)' },
  { key: 'nutrition', bg: '#1A7F3A', icon: 'bowl', s1: 'leaf', s2: 'water', title: 'Eat for your goal', why: 'Enough protein while you lift builds and keeps muscle, and calories set the direction. Water helps energy and focus.', cite: 'Morton 2018 (protein) · National Academies 2004 (water)' },
  { key: 'sleep', bg: '#4B47C9', icon: 'moon', s1: 'star', s2: 'bed', title: 'Sleep 7 hours or more', why: 'Regularly sleeping 7 or more hours supports mood, recovery, focus and long-term health. A steady bedtime helps too.', cite: 'AASM and Sleep Research Society consensus (Watson 2015)' },
  { key: 'meditation', bg: '#0B7D72', icon: 'med', s1: 'wave', s2: 'sun', title: 'A few calm minutes a day', why: 'Regular mindfulness practice eases stress, anxiety and low mood. Ten minutes is a good, doable start.', cite: 'Goyal 2014, JAMA Internal Medicine (meta-analysis)' },
  { key: 'reading', bg: '#1F63B8', icon: 'book', s1: 'glasses', s2: 'mark', title: 'Read a little every day', why: 'People who read books about 30 minutes a day lived longer than non-readers over 12 years, and reading lowers stress.', cite: 'Bavishi, Slade and Levy 2016, Social Science & Medicine' },
  { key: 'journal', bg: '#6D3FE0', icon: 'pen', s1: 'heart', s2: 'bulb', title: 'Write it down', why: 'Writing about your thoughts and feelings a few times a week can lift mood and well-being. Prompts help on blank days.', cite: 'Frattaroli 2006, Psychological Bulletin (meta-analysis)' },
  { key: 'vice', bg: '#B3262C', icon: 'chart', s1: 'drink', s2: 'weed', title: 'Keep an eye on vices', why: 'Vices are limits, not goals, and they stay off the daily ring. Seeing your nights and amounts each week makes it easier to cut back.', cite: 'NIAAA drinking guidance · Lower-Risk Cannabis Use Guidelines 2022' }
];
function obv() { if (!UI.obv) { UI.obv = Object.assign({}, OB_DEF, { vices: { alcohol: true }, customName: '', off: {} }); } return UI.obv; }
function obStepBg() { var st = UI.ob || 0; return st >= 1 && st <= 7 ? OB_HAB[st].bg : ''; }
function obPlanNote() { var o = obv(), pg = planGoals(o.plan, n(o.weight) || 165, n(o.maint) || 2530); return 'Sets calories to ' + comma(pg.kcal) + ' kcal and protein to ' + pg.protein + ' g.'; }
V.onboarding = function () {
  var step = UI.ob || 0, o = obv(), habit = step >= 1 && step <= 7, H = OB_HAB[step];
  var fg = habit ? '#fff' : '#111113';
  var dots = '<div style="display:flex;gap:5px" role="img" aria-label="Step ' + (step + 1) + ' of 10">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<span style="height:7px;border-radius:4px;width:' + (i === step ? 18 : 7) + 'px;background:' + (i <= step ? fg : (habit ? 'rgba(255,255,255,.35)' : '#D9D9DE')) + '"></span>'; }).join('') + '</div>';
  var head = '<header style="display:flex;align-items:center;justify-content:space-between;height:44px;flex-shrink:0"><button class="round" data-act="obBack" aria-label="Previous step" style="visibility:' + (step ? 'visible' : 'hidden') + ';' + (habit ? 'background:rgba(255,255,255,.18);box-shadow:none' : '') + '">' + ic('back', fg, 20, 2.4) + '</button>' + dots + '<span style="width:44px"></span></header>';
  function fld(key, label, hint, unit) { return '<label class="obf"><span class="grow" style="display:flex;flex-direction:column;gap:1px"><span style="font-size:15px;font-weight:700">' + label + '</span><span style="font-size:12px;color:rgba(255,255,255,.78)">' + hint + '</span></span><input inputmode="decimal" value="' + esc(o[key]) + '" data-in="obv" data-k="' + key + '" aria-label="' + label + ' in ' + unit + '"><span class="obu">' + unit + '</span></label>'; }
  function card(title, fields, note) { return '<div style="display:flex;flex-direction:column;gap:6px">' + (title ? '<span class="obl">' + esc(title) + '</span>' : '') + '<div class="obcard">' + fields.join('') + '</div>' + (note ? '<span class="obn">' + note + '</span>' : '') + '</div>'; }
  function sg(label, key, list, note, noteId) { return '<div style="display:flex;flex-direction:column;gap:8px"><span class="obl">' + label + '</span><div class="obseg" role="radiogroup" aria-label="' + label + '" style="grid-template-columns:repeat(' + list.length + ',minmax(0,1fr))">' + list.map(function (x) { var on = o[key] === x[0]; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="obSet" data-k="' + key + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (note ? '<span class="obn"' + (noteId ? ' id="' + noteId + '"' : '') + '>' + note + '</span>' : '') + '</div>'; }
  var body, cta = 'Continue';
  if (step === 0) {
    body = '<div style="display:flex;flex-direction:column;align-items:center;gap:22px;padding-top:24px;text-align:center"><svg width="220" height="220" viewBox="0 0 160 160" aria-hidden="true"><g transform="rotate(-90 80 80)" fill="none" stroke-width="18" stroke-linecap="round">' + HABITS.map(function (h, i) { return '<circle cx="80" cy="80" r="62" stroke="' + COLORS[h.key] + '" stroke-dasharray="51 339" stroke-dashoffset="' + (-65 * i) + '"/>'; }).join('') + '</g></svg>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><h1 style="margin:0;font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1.15">Six habits to live a happier, healthier, longer life.</h1><p style="margin:0;font-size:16px;color:#5F5F66;line-height:1.5">Exercise, nutrition, sleep, meditation, reading and journaling. We\'ll set each one up in a minute or two.</p></div></div>';
    cta = 'Get started';
  } else if (habit) {
    var parts = '', wu = wUnit();
    if (step === 1) parts = card('Your targets', [fld('strength', 'Strength days', 'Push, pull and legs', '/ week'), fld('cardio', 'Cardio', 'Guideline is 150 to 300', 'min / wk'), fld('steps', 'Steps', 'Secondary goal, off the ring', '/ day')]);
    if (step === 2) parts = sg('Your goal', 'plan', [['bulk', 'Bulk'], ['recomp', 'Recomp'], ['diet', 'Diet']], obPlanNote(), 'obPlanNote') +
      sg('The daily ring closes on', 'ring', [['protein', 'Protein'], ['plus', '+Calorie'], ['minus', '−Calorie']], o.ring === 'protein' ? 'Hit your protein goal.' : o.ring === 'plus' ? 'Eat at or over your calorie goal. Good for bulking.' : 'Log food and stay at or under your calorie goal. Good for dieting.') +
      card('You', [fld('weight', 'Body weight', 'Sets protein', 'lbs'), fld('maint', 'Maintenance', 'Calories to hold weight', 'kcal')], 'Not sure of maintenance? About 15 × your weight in lbs is a fair start.') +
      card('Water', [fld('water', 'Daily target', 'About 3 L from drinks', 'oz'), fld('bottle', 'Your bottle', 'One tap adds a bottle', 'oz')]);
    if (step === 3) parts = sg('How should sleep be tracked?', 'sleepSrc', [['manual', 'Enter it myself'], ['health', 'Apple Health']], o.sleepSrc === 'manual' ? 'Each morning, enter when you fell asleep and woke up.' : 'A free iPhone Shortcut reads it from Apple Health. Set it up from Settings.') +
      card('Your targets', [fld('sleep', 'Time asleep', 'Each night', 'hours'), fld('window', 'Bed and wake window', 'Keeps your schedule steady', '± min')]);
    if (step === 4) parts = card('Your target', [fld('med', 'Session', 'Each day', 'min')]);
    if (step === 5) parts = card('Your target', [fld('read', 'Reading time', 'Each day', 'min')]);
    if (step === 6) parts = card('Your target', [fld('journal', 'Entries', 'Each week', '/ week')]);
    if (step === 7) {
      var picked = Object.keys(o.vices).filter(function (k) { return o.vices[k]; });
      parts = '<div style="display:flex;flex-direction:column;gap:8px"><span class="obl">What do you want to track? Up to 3.</span><div class="grid4" style="gap:8px">' + [['alcohol', 'Alcohol', 'drink'], ['cigs', 'Cigarettes', 'cigs'], ['weed', 'Weed', 'weed'], ['custom', 'Your own', 'tag']].map(function (x) {
        var on = !!o.vices[x[0]], full = !on && picked.length >= MAX_VICES;
        return '<button role="checkbox" aria-checked="' + on + '" class="obvice' + (on ? ' on' : '') + '" style="opacity:' + (full ? .45 : 1) + '" data-act="obVice" data-k="' + x[0] + '">' + ic(x[2], on ? '#B3262C' : '#fff', 22, 2.2) + '<span>' + x[1] + '</span></button>';
      }).join('') + '</div>' + (o.vices.custom ? '<label class="obcard" style="padding:8px 14px;gap:2px"><span style="font-size:12px;font-weight:600;color:rgba(255,255,255,.8)">Name your own</span><input data-in="obCustom" value="' + esc(o.customName) + '" placeholder="e.g. Vaping" maxlength="20" class="obname"></label>' : '') + '</div>';
      if (o.vices.alcohol) parts += card('Alcohol', [fld('alcohol.days', 'Drinking nights', 'Resets Monday', '/ week'), fld('alcohol.max', 'Drinks per night', 'Standard drinks', 'max')]);
      if (o.vices.cigs) parts += card('Cigarettes', [fld('cigs.days', 'Days smoked', 'Resets Monday', '/ week'), fld('cigs.max', 'Per day', 'Cigarettes', 'max')], 'No amount of smoking is risk-free (US Surgeon General, 2020). Start with a limit you can cut down from.');
      if (o.vices.weed) parts += card('Weed', [fld('weed.days', 'Days used', 'Resets Monday', '/ week'), fld('weed.max', 'Per day', 'Times used', 'max')], 'Lower-Risk Cannabis Use Guidelines (Fischer 2022): no more than one day a week.');
      if (o.vices.custom) parts += card((o.customName || '').trim() || 'Your own', [fld('custom.days', 'Days used', 'Resets Monday', '/ week'), fld('custom.max', 'Per day', 'Times used', 'max')]);
      if (!picked.length) parts += '<span class="obn">Pick none to skip vice tracking. You can add trackers later on the Vice page.</span>';
    }
    body = '<div style="display:flex;flex-direction:column;gap:18px;color:#fff"><div aria-hidden="true" class="obhero"><span class="c1"></span><span class="c2"></span><span class="sd1">' + ic(H.s1, '#fff', 20, 2.2) + '</span><span class="sd2">' + ic(H.s2, '#fff', 22, 2.2) + '</span><span class="ctr">' + ic(H.icon, H.bg, 40, 2.2) + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:12px;font-weight:800;letter-spacing:.08em;color:rgba(255,255,255,.8)">HABIT ' + step + ' OF 7 · ' + HABITS.concat([{ key: 'vice', label: 'Vice' }]).filter(function (h) { return h.key === H.key; })[0].label.toUpperCase() + '</span><h1 style="margin:0;font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.15">' + H.title + '</h1><p style="margin:0;font-size:15px;line-height:1.5;color:rgba(255,255,255,.92)">' + H.why + '</p><span style="font-size:11px;color:rgba(255,255,255,.7)">' + H.cite + '</span></div>' + parts + '</div>';
  } else if (step === 8) {
    body = '<div style="display:flex;flex-direction:column;gap:16px"><h1 style="margin:0;font-size:28px;font-weight:800;letter-spacing:-.02em">Put it on your Home Screen</h1><p style="margin:0;color:#5F5F66;font-size:15px;line-height:1.5">So it opens like an app:</p><section class="card" style="font-size:15px;line-height:1.7"><ol style="margin:0;padding-left:20px"><li>Tap the <b>Share</b> button in Safari.</li><li>Tap <b>Add to Home Screen</b>.</li><li>Turn <b>Open as Web App</b> off, so the Apple Health shortcut and the app share data.</li><li>Tap <b>Add</b>.</li></ol></section></div>';
  } else {
    var list = [['exercise', 'Exercise', 'Workouts, cardio and steps', '#F2622E', '#FDE3D8', 'dumbbell'], ['nutrition', 'Nutrition', 'Food, protein and water', '#1F8F43', '#DDF2E3', 'bowl'], ['sleep', 'Sleep', 'Hours and schedule', '#4B47C9', '#E4E3F8', 'moon'], ['meditation', 'Meditation', 'Daily sessions', '#0C8A7E', '#D5F1EE', 'med'], ['reading', 'Reading', 'Time and books', '#2F7FE0', '#DCE9FB', 'book'], ['journal', 'Journal', 'Entries and prompts', '#8B5CF6', '#EBE3FD', 'pen'], ['vice', 'Vice', 'Limits, not a daily goal', '#D93C42', '#FBE1E2', 'drink']];
    var healthyOn = list.filter(function (x) { return x[0] !== 'vice' && !o.off[x[0]]; }).length;
    body = '<div style="display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-direction:column;gap:8px"><h1 style="margin:0;font-size:28px;font-weight:800;letter-spacing:-.02em">Which habits will you track?</h1><p style="margin:0;font-size:15px;color:#5F5F66;line-height:1.5">We recommend starting with all of them. Turn off any you don\'t want. You can change this later in Settings, then Goals, and your history is kept.</p></div>' +
      '<section class="card list" style="padding:4px 16px">' + list.map(function (x) {
        var on = !o.off[x[0]];
        return '<div class="row"><span style="width:36px;height:36px;border-radius:12px;background:' + x[4] + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + ic(x[5], x[3], 20, 2.2) + '</span><div class="grow"><span class="t" style="color:' + (on ? '#111113' : '#8A8A92') + '">' + x[1] + '</span><span class="s">' + x[2] + '</span></div><button class="toggle' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Track ' + x[1] + '" data-act="obTrack" data-k="' + x[0] + '"></button></div>';
      }).join('') + '</section><p class="note" style="margin:0 4px">' + (healthyOn + (o.off.vice ? 0 : 1)) + ' of 7 on. At least one healthy habit stays on.</p></div>';
    cta = 'Go to Today';
  }
  var anim = UI.obAnim; UI.obAnim = false; // v0.3-01: steps slide in instead of jumping
  var bg = habit ? H.bg : '#F4F4F6';
  return '<div class="screen" style="gap:18px;padding-bottom:' + (habit ? 190 : 140) + 'px;color:' + fg + '">' + head + '<div class="obstep' + (anim ? ' obin' : '') + '">' + body + '</div></div><div class="bottom" style="flex-direction:column;gap:4px;background:linear-gradient(to top,' + bg + ' 75%,' + bg + '00)"><button class="btn" data-act="obNext" style="flex:0 0 56px;' + (habit ? 'background:#fff;color:' + H.bg : '') + '">' + cta + '</button>' + (habit ? '<button class="obskip" data-act="obSkip">Skip, use the defaults</button>' : '') + '</div>';
};

/* ---------- router & render ---------- */
var route = { name: 'today', params: {}, arg: null }, lastRendered = null, lastName = null;
function parseHash() {
  var h = location.hash.replace(/^#/, ''), q = '', i = h.indexOf('?');
  if (i >= 0) { q = h.slice(i + 1); h = h.slice(0, i); }
  var params = {}; q.split('&').forEach(function (p) { if (!p) return; var kv = p.split('='); params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
  var parts = h.split('/');
  return { name: parts[0] || 'today', arg: parts[1] || null, params: params };
}
function go(h) { location.hash = h ? '#' + h : '#'; }
function render() {
  var app = document.getElementById('app');
  var r = route, fn = (r.name === 'workout' || r.name === 'preview') ? function (p) { return V[r.name](p, r.arg); } : V[r.name];
  if (pendingUpgrade && r.name !== 'upgrade') { go('upgrade'); return; }
  if (!pendingUpgrade && !S.onboarded && r.name !== 'onboarding' && r.name !== 'health') { go('onboarding'); return; }
  if (!fn) fn = V.today;
  var y = window.scrollY, same = lastRendered === location.hash;
  var prevName = lastName;
  var pair = function (a, b) { return (a === 'today' && b === 'log') || (a === 'trends' && b === 'log') || (a === 'exercise' && b === 'preview') || (a === 'log' && b === 'preview') || (a === 'reading' && b === 'reading-week') || (a === 'nutrition' && b === 'water') || (a === 'vice' && b === 'vice-add'); };
  var keepPage = !same && (pair(prevName, r.name) || pair(r.name, prevName));
  lastRendered = location.hash; lastName = r.name;
  document.body.classList.toggle('static', same || !!UI.sheetClosed);
  document.body.classList.toggle('keep', keepPage);
  UI.sheetClosed = false;
  app.innerHTML = fn(r.params);
  if (UI.keepScroll) { window.scrollTo(0, y); UI.keepScroll = false; }
  document.body.style.background = r.name === 'meditate' ? '#0E2B28' : r.name === 'cardio' ? '#E9C3A8' : r.name === 'onboarding' ? obStepBg() : '';
  if (r.name === 'meditate') keepAwake(true);
  bindSwipes(); bindRowSwipes();
  var sb = app.querySelector('.sbars'); if (sb) sb.scrollLeft = sb.scrollWidth;
  if (r.name === 'meditation') ['Rain', 'Ocean', 'Forest', 'Noise'].forEach(function (k) { if (k === S.settings.medSound) SOUNDS[k].layers.forEach(function (L) { sndFetch(L[0]).catch(function () {}); }); }); // have the picked sound ready
  keepPlace();
}
/* v0.5-01: reopen on the screen, scroll position and calendar the app was left on */
var LASTKEY = 'habits.last', placeReady = false;
var KEEP = ['exCal', 'exCalOff', 'exSel', 'viceCal', 'viceCalOff', 'viceTab', 'viceSel', 'range', 'trOff', 'libStatus', 'libYear', 'jtab', 'jback', 'logFrom'];
function placeHash() {
  var r = route, back = r.params.from === 'log' ? 'log' : null;
  if (r.name === 'onboarding' || r.name === 'upgrade') return null;
  if (r.name === 'meditate') return 'meditation'; // these need a running session to come back to
  if (r.name === 'workout' && !(S.active && S.active.kind === r.arg)) return back || 'exercise';
  if (r.name === 'cardio' && !S.activeCardio) return back || 'exercise';
  if (r.name === 'reading-session' && !(S.activeRead && S.activeRead.started)) return back || 'reading';
  if (r.name === 'journal-new' && !r.params.id) return back || 'journal';
  if (r.name === 'food' || r.name === 'food-new') return back || 'food';
  return location.hash.replace(/^#/, '');
}
function keepPlace() {
  if (!placeReady) return; var h = placeHash(); if (h == null) return;
  var ui = {}; KEEP.forEach(function (k) { if (UI[k] != null) ui[k] = UI[k]; });
  try { localStorage.setItem(LASTKEY, JSON.stringify({ h: h, y: Math.round(window.scrollY), d: todayKey(), ui: ui, v: APP_VERSION })); } catch (e) {}
}
function restorePlace() {
  placeReady = true;
  var p = null; try { p = JSON.parse(localStorage.getItem(LASTKEY)); } catch (e) {}
  if (!p || pendingUpgrade || !S.onboarded || p.v !== APP_VERSION) return 0;
  var cur = location.hash.replace(/^#/, ''); if (cur && cur !== p.h) return 0; // a link to a page wins
  if (p.d === todayKey()) Object.assign(UI, p.ui); // calendar positions are relative to the day
  if (p.h && !cur) history.replaceState(null, '', location.pathname + location.search + '#' + p.h);
  return p.y || 0;
}
var placeT = null;
window.addEventListener('scroll', function () { clearTimeout(placeT); placeT = setTimeout(keepPlace, 200); }, { passive: true });
window.addEventListener('pagehide', keepPlace);
function rerender() { UI.keepScroll = true; render(); }
window.addEventListener('hashchange', function () {
  var prev = route.name;
  if (prev === 'goals' && goalsDirty() && !UI.goalsLeave) { // v0.4-18: ask before dropping unsaved goals
    var target = location.hash;
    history.replaceState(null, '', '#goals');
    askSaveGoals(target);
    return;
  }
  UI.goalsLeave = false;
  route = parseHash();
  if (prev === 'meditate' && route.name !== 'meditate' && med) { stopSound(); keepAwake(false); med = null; }
  if (prev === 'food' && route.name !== 'food' && route.name !== 'food-new') { UI.cart = []; UI.q = ''; UI.results = null; UI.scanOpened = false; UI.logTime = null; }
  if (route.name !== 'food') UI.scanOpened = false;
  if (prev === 'goals') UI.gd = null;
  if (prev === 'sleep') { UI.sleepEdit = false; UI.sleepDraft = null; }
  if (prev === 'workout') { UI.renaming = false; UI.renameDraft = null; UI.exRen = null; UI.exRenDraft = null; }
  if (prev === 'reading-session' && S.activeRead && !S.activeRead.started) { S.activeRead = null; save(); }
  if (prev === 'trends' && route.name !== 'trends' && route.name !== 'log') UI.trOff = 0; // v0.3-10: the goal filter is kept now
  if (route.name === 'log' && route.params.from === 'trends') UI.logFrom = 'trends'; // v0.3-07
  if (route.name === 'today' || route.name === 'trends') UI.logFrom = null;
  if (prev === 'exercise' && route.name !== 'preview') { UI.exCalOff = 0; UI.exSel = null; }
  if (UI.sheet) { UI.sheet = null; drawSheet(); }
  if ((prev === 'vice' || prev === 'vice-add') && route.name !== 'vice' && route.name !== 'vice-add') { UI.viceCalOff = 0; UI.viceSel = null; } // v0.4-06: back to today
  if (prev === 'vice-add') UI.viceAdd = null;
  if (prev === 'library' && route.name !== 'book') UI.libStatus = null;
  if (prev === 'reading') UI.addingBook = false;
  if (UI.modal) { UI.modal = null; drawModal(); }
  if (prev === 'food-new') UI.custom = null;
  window.scrollTo(0, 0);
  render();
});

/* ticking timers */
setInterval(function () {
  document.querySelectorAll('[data-tick]').forEach(function (el) {
    var k = el.getAttribute('data-tick');
    if (k === 'workout' && S.active) el.textContent = fmtClock((Date.now() - S.active.start) / 1000);
    if (k === 'cardio' && S.activeCardio) el.textContent = fmtClock(cardioElapsed(S.activeCardio));
    if (k === 'read' && S.activeRead) el.textContent = fmtClock(readElapsed(S.activeRead));
    if (k === 'readLeft' && S.activeRead) { var left = Math.max(0, S.goals.read * 60 - readMin(todayKey()) * 60 - readElapsed(S.activeRead)); el.textContent = left > 0 ? Math.ceil(left / 60) + ' min to today\'s goal' : 'Today\'s goal reached'; }
    if (k === 'med' && med) { var l = med.len - medElapsed(); el.textContent = fmtClock(l); if (l <= 0 && !med.done) { med.done = true; bell(); finishMed(false); } }
  });
}, 500);

/* ---------- actions ---------- */
var A = {};
A.upReset = upReset;
function sheetDest() { return route.name === 'preview' ? (fromLog() ? 'log' : 'exercise') : route.name === 'reading-week' ? 'reading' : route.name === 'water' ? 'nutrition' : route.name === 'vice-add' ? 'vice' : (route.name === 'log' && UI.logFrom === 'trends') ? 'trends' : ''; }
A.closeSheet = function () { // v0.2-03: slide the sheet down before leaving
  var dest = sheetDest();
  var back = document.querySelector('.sheet-back');
  if (!back || back.classList.contains('closing')) { go(dest); return; }
  back.classList.add('closing');
  setTimeout(function () { UI.sheetClosed = true; go(dest); }, 220);
};
function slideAway(el, then) { // tap outside or on the handle: same slide as a page sheet
  if (!el || el.classList.contains('closing')) return;
  el.classList.remove('still'); el.classList.add('closing'); setTimeout(then, 210);
}
A.closeTop = function (k, el) { var b = el.closest('.sheet-back'); if (b) A[b.getAttribute('data-act')](null, b); };
A.closeDyn = function () { var s0 = UI.sheet; slideAway(document.getElementById('dsheet'), function () { if (UI.sheet === s0) { UI.sheet = null; drawSheet(); } }); };
A.calRange = function (k) { var p = k.split('|'), key = p[0] === 'ex' ? 'exCal' : 'viceCal'; UI[key] = p[1]; UI[key + 'Off'] = 0; if (p[0] === 'ex') UI.exSel = null; rerender(); };
A.calPrev = function (w) { var key = (w === 'ex' ? 'exCal' : 'viceCal') + 'Off'; UI[key] = (UI[key] || 0) - 1; if (w === 'ex') UI.exSel = null; rerender(); };
A.calNext = function (w) { var key = (w === 'ex' ? 'exCal' : 'viceCal') + 'Off'; if ((UI[key] || 0) < 0) { UI[key]++; if (w === 'ex') UI.exSel = null; rerender(); } };
A.viceAdd = function (id) { var tk = todayKey(); setViceCount(tk, id, viceCount(tk, id) + 1); save(); rerender(); }; // v0.4-20
A.viceSub = function (id) { var tk = todayKey(); setViceCount(tk, id, viceCount(tk, id) - 1); save(); rerender(); };
function addWater(oz) { var d = day(); d.water = Math.max(0, Math.round((n(d.water) + oz) * 10) / 10); save(); } // v0.4-10/11
A.waterAdd = function () { addWater(n(S.goals.bottle) || 24); rerender(); };
A.waterSub = function () { addWater(-(n(S.goals.bottle) || 24)); rerender(); };
A.range = function (k) { UI.range = k; UI.trOff = 0; rerender(); };
A.trPrev = function () { UI.trOff = (UI.trOff || 0) - 1; rerender(); };
A.trNext = function () { if ((UI.trOff || 0) < 0) { UI.trOff++; rerender(); } };
A.trToggle = function (k) { // keep at least one goal in the rings
  var h = S.trHide || (S.trHide = {}), nx = Object.assign({}, h); nx[k] = !h[k];
  if (!activeHabits().filter(function (x) { return !nx[x.key]; }).length) { toast('Keep at least one goal on'); return; }
  S.trHide = nx; save(); rerender();
};
A.delFood = function (id) { var d = day(); d.foods = d.foods.filter(function (f) { return f.id !== id; }); save(); rerender(); };
A.toggleUsual = function (id) {
  var c = cart(), ix = c.findIndex(function (x) { return x.src === id; });
  if (ix >= 0) c.splice(ix, 1);
  else { var u = S.usuals.filter(function (x) { return x.id === id; })[0]; c.push({ cid: uid(), src: id, usual: true, name: u.name, serving: u.serving, kcal: u.kcal, p: u.p, c: u.c, f: u.f, fi: u.fi }); }
  rerender();
};
A.uncart = function (cid) { UI.cart = cart().filter(function (x) { return x.cid !== cid; }); rerender(); };
A.pickResult = function (i) { amountSheet(UI.results[+i]); };
A.closeAmount = function () { slideAway(document.getElementById('amount'), function () { UI.amount = null; renderSheet(); }); };
A.amtUnit = function (k) { var a = UI.amount; a.unit = k; a.qty = k === 'serving' ? 1 : (a.r.serving ? Math.round(a.r.serving.g) : 100); renderSheet(); };
A.amtAdd = function () {
  var a = UI.amount, v = amountCalc(), saveIt = document.getElementById('amtSave').checked;
  var item = { name: a.r.name, serving: v.label, kcal: Math.round(v.kcal), p: r1(v.p), c: r1(v.c), f: r1(v.f), fi: r1(v.fi) };
  var src = null;
  if (saveIt) { var u = Object.assign({ id: uid(), uses: 0 }, item); S.usuals.push(u); src = u.id; save(); }
  cart().push(Object.assign({ cid: uid(), src: src, usual: !!src }, item));
  UI.amount = null; renderSheet();
  if (route.name === 'food') rerender(); else go('food');
};
function r1(x) { return Math.round(x * 10) / 10; }
function logStamp() { // v0.3-03: the picked time, always today
  if (!UI.logTime) return Date.now();
  var p = UI.logTime.split(':'), d = new Date(); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d.getTime();
}
A.addCart = function () {
  var c = cart(); if (!c.length) return;
  var d = day();
  c.forEach(function (x) {
    d.foods.push({ id: uid(), name: x.name, serving: x.serving, kcal: n(x.kcal), p: n(x.p), c: n(x.c), f: n(x.f), fi: n(x.fi), t: logStamp() });
    if (x.src) S.usuals.forEach(function (u) { if (u.id === x.src) u.uses = (u.uses || 0) + 1; });
  });
  var count = c.length; UI.cart = []; UI.logTime = null; save(); toast('Added ' + count + ' item' + (count === 1 ? '' : 's')); go('nutrition');
};
A.scan = function () { openScanner(); };
A.closeScanner = function () { slideAway(document.getElementById('scanner'), closeScanner); };
A.cfAdd = function () {
  var c = UI.custom; if (!c || !c.name.trim()) { toast('Give it a name first'); return; }
  var item = { name: c.name.trim(), serving: c.serving.trim(), kcal: n(c.kcal || cfKcal(c)), p: n(c.p), c: n(c.c), f: n(c.f), fi: n(c.fi) };
  if (document.getElementById('cfSave').checked) S.usuals.push(Object.assign({ id: uid(), uses: 1 }, item));
  day().foods.push(Object.assign({ id: uid(), t: Date.now() }, item));
  UI.custom = null; save(); toast('Added ' + item.name); go('nutrition');
};
A.delWorkout = function (k) { // v0.2-13: confirm first
  var p = k.split('|'), d = peek(p[0]); if (!d) return;
  var w = d.workouts.filter(function (x) { return x.id === p[1]; })[0]; if (!w) return;
  var title = (w.kind === 'cardio' ? (w.type || 'Cardio') : liftShort(w.kind)) + ' · ' + DOW[parseKey(p[0]).getDay()];
  openModal({ title: 'Delete ' + title + '?', body: '<p>This removes the workout and its sets from your history and your weekly totals. It can\'t be undone.</p>', cancel: 'Keep it', ok: 'Delete', danger: true,
    onOk: function () { d.workouts = d.workouts.filter(function (x) { return x.id !== p[1]; }); save(); rerender(); toast('Workout deleted'); } });
};
A.exDay = function (k) { UI.exSel = UI.exSel === k ? null : k; rerender(); }; // v0.5-06
A.exThis = function () { UI.exSel = null; UI.exCalOff = 0; rerender(); };
A.exOpen = function (k) {
  var p = k.split('|'), d = peek(p[0]), w = d && d.workouts.filter(function (x) { return x.id === p[1]; })[0]; if (!w) return;
  var mi = w.dist ? (S.settings.units.dist === 'km' ? w.dist * 1.609 : w.dist) : '';
  openSheet('workout', { from: p[0], id: w.id, w: JSON.parse(JSON.stringify(w)), day: p[0], time: hhmm(w.t), min: String(Math.round(n(w.min))), dist: mi === '' ? '' : String(Math.round(mi * 100) / 100) });
};
A.edType = function (t) { UI.sheet.w.type = t; drawSheet(); };
A.edDone = function (k) { var p = k.split('|'), q = UI.sheet.w.ex[+p[0]].sets[+p[1]]; q.done = !q.done; drawSheet(); };
A.edSave = function () {
  var u = UI.sheet, w = u.w, d = peek(u.from), i = d ? d.workouts.findIndex(function (x) { return x.id === u.id; }) : -1, m = n(u.min);
  if (i < 0) { A.closeDyn(); return; }
  if (!u.day || !u.time) { toast('Pick a day and time'); return; }
  if (u.min === '' || m < 0 || m > 1440) { toast('Enter 0 to 1440 minutes'); return; }
  var t = stampOf(u.day, u.time); if (t > Date.now() + 60000) { toast('That time hasn\'t happened yet'); return; }
  w.t = t; w.min = Math.round(m);
  if (w.kind === 'cardio') { var mi = n(u.dist); w.dist = mi ? (S.settings.units.dist === 'km' ? mi / 1.609 : mi) : null; }
  d.workouts.splice(i, 1); day(u.day).workouts.push(w); day(u.day).workouts.sort(function (a, b) { return a.t - b.t; });
  if (w.kind !== 'cardio' && S.lastLift[w.kind] && lastOfKind(w.kind) === w) w.ex.forEach(function (e) { // the newest workout feeds the next one
    var l = S.lastLift[w.kind].filter(function (x) { return x.name === e.name; })[0];
    if (l) e.sets.forEach(function (q, j) { if (l.sets[j]) { l.sets[j].w = q.w; l.sets[j].r = q.r; } });
  });
  if (u.day !== u.from && UI.exSel) UI.exSel = u.day;
  save(); A.closeDyn(); rerender(); toast('Workout updated');
};
A.toggleRaise = function (ei) { var e = S.active.ex[+ei]; e.raise = !e.raise; save(); rerender(); if (e.raise) toast('Next time you\'ll get a heavier suggestion'); };
A.startRename = function () { UI.renaming = true; UI.renameDraft = null; rerender(); var i = document.querySelector('[data-in="renameIn"]'); if (i) { i.focus(); i.select(); } };
A.startCardio = function () { A.cardioStart(true); go(fromLog() ? fl('cardio') : 'cardio'); };
A.setDone = function (k) {
  var p = k.split('|'), s = S.active.ex[+p[0]].sets[+p[1]];
  s.done = !s.done;
  if (s.done && (!s.r || !s.w)) { var prev = S.active.ex[+p[0]].sets[+p[1] - 1]; if (prev) { if (!s.w) s.w = prev.w; if (!s.r) s.r = prev.r; } }
  save(); rerender();
};
A.allSets = function (ei) { // v0.3-32
  var e = S.active.ex[+ei], on = e.sets.length && e.sets.every(function (s) { return s.done; });
  e.sets.forEach(function (s, si) { s.done = !on; if (!on && (!s.r || !s.w)) { var p = e.sets[si - 1]; if (p) { if (!s.w) s.w = p.w; if (!s.r) s.r = p.r; } } });
  save(); rerender();
};
A.exRename = function (ei) { UI.exRen = +ei; UI.exRenDraft = null; rerender(); var i = document.querySelector('[data-in="exRenIn"]'); if (i) { i.focus(); i.select(); } };
A.addSet = function (ei) {
  var e = S.active.ex[+ei], last = e.sets[e.sets.length - 1];
  e.sets.push({ w: last ? last.w : '', r: last ? last.r : '', done: false }); save(); rerender();
};
A.delExercise = function (ei) { // v0.5-05
  var e = S.active.ex[+ei]; if (!e) return;
  openModal({ title: 'Delete exercise?', body: '<p>' + esc(e.name) + ' and its ' + e.sets.length + ' set' + (e.sets.length === 1 ? '' : 's') + ' come off this workout.</p>', cancel: 'Keep it', ok: 'Delete', danger: true,
    onOk: function () { var i = S.active ? S.active.ex.indexOf(e) : -1; if (i >= 0) { S.active.ex.splice(i, 1); save(); rerender(); toast('Exercise deleted'); } } });
};
A.discardWorkout = function () { if (!confirmTap('discard', 'Tap again to discard this workout')) return; S.active = null; save(); go(fromLog() ? 'log' : 'exercise'); };
A.finishWorkout = function () {
  var a = S.active, done = sum(a.ex, function (e) { return e.sets.filter(function (s) { return s.done; }).length; });
  if (!done && !confirmTap('finish', 'No sets checked off. Tap again to save anyway.')) return;
  var mins = Math.round((Date.now() - a.start) / 60000);
  var ex = a.ex.map(function (e) { return { name: e.name, sets: e.sets.map(function (s) { return { w: s.w, r: s.r, done: !!s.done }; }) }; }).filter(function (e) { return e.sets.length; }); // v0.5-04: unchecked sets are kept so they can be fixed later
  var d = day(); d.workouts = d.workouts.filter(function (w) { return !(w.kind === a.kind && w.quick); });
  var planned = sum(a.ex, function (e) { return e.sets.length; }); // v0.4-03: sets done out of sets available
  d.workouts.push({ id: a.id || uid(), kind: a.kind, min: mins, t: Date.now(), ex: ex, planned: planned });
  S.lastLift[a.kind] = a.ex.map(function (e) { return { name: e.name, raise: !!e.raise, sets: e.sets.map(function (s) { return { w: s.w, r: s.r }; }) }; });
  S.active = null; save(); toast(liftName(a.kind) + ' saved · ' + done + ' set' + (done === 1 ? '' : 's')); go(fromLog() ? 'log' : 'exercise');
};
var pending = {};
function openModal(m) { UI.modal = m; drawModal(); }
function drawModal() {
  var old = document.getElementById('modal'); if (old) old.remove();
  var m = UI.modal; if (!m) return;
  var el = document.createElement('div'); el.id = 'modal'; el.className = 'modal-back';
  el.innerHTML = '<section class="modal" role="alertdialog" aria-modal="true" aria-label="' + esc(m.title) + '"><h2>' + esc(m.title) + '</h2><div class="mbody">' + m.body + '</div><div class="mbtns"><button class="btn light" data-act="modalCancel">' + esc(m.cancel || 'Cancel') + '</button><button class="btn" style="' + (m.danger ? 'background:#C62F35' : '') + '" data-act="modalOk">' + esc(m.ok || 'OK') + '</button></div>' + (m.alt ? '<button class="btn light" style="flex:none;box-shadow:none;color:' + (m.altDanger ? '#B3262C' : '#111113') + '" data-act="modalAlt">' + esc(m.alt) + '</button>' : '') + '</section>';
  var f = el.querySelector('input'); if (f) setTimeout(function () { f.focus(); f.select && f.select(); }, 30);
  document.body.appendChild(el);
}
A.modalCancel = function () { var m = UI.modal; UI.modal = null; drawModal(); if (m && m.onCancel) m.onCancel(); };
A.modalOk = function () { var m = UI.modal; if (m && m.check && !m.check()) return; UI.modal = null; drawModal(); if (m && m.onOk) m.onOk(); };
A.modalAlt = function () { var m = UI.modal; UI.modal = null; drawModal(); if (m && m.onAlt) m.onAlt(); };
function confirmTap(key, msg) { if (pending[key] && Date.now() - pending[key] < 4000) { pending[key] = 0; return true; } pending[key] = Date.now(); toast(msg); return false; }
A.cardioType = function (t) { if (S.activeCardio) { toast('Type is set once a session starts'); return; } UI.cardioType = t; rerender(); }; // v0.3-29
A.cardioStart = function (noRender) { S.activeCardio = { start: Date.now(), pausedTotal: 0, pausedAt: null, type: UI.cardioType || 'Run' }; save(); if (noRender !== true) rerender(); };
A.cardioPause = function () { var c = S.activeCardio; if (c.pausedAt) { c.pausedTotal += Date.now() - c.pausedAt; c.pausedAt = null; } else c.pausedAt = Date.now(); save(); rerender(); };
A.cardioEnd = function () {
  var c = S.activeCardio, mins = Math.round(cardioElapsed(c) / 60);
  if (mins < 1 && !confirmTap('cardio', 'Under a minute. Tap again to discard.')) return;
  if (mins >= 1) {
    var dmi = n(c.dist); if (S.settings.units.dist === 'km') dmi = dmi / 1.609;
    var d = day(); d.workouts = d.workouts.filter(function (w) { return !(w.kind === 'cardio' && w.quick); });
    d.workouts.push({ id: uid(), kind: 'cardio', type: c.type, min: mins, dist: dmi || null, t: Date.now() });
    toast(c.type + ' saved · ' + mins + ' min');
  }
  S.activeCardio = null; save(); go(fromLog() ? 'log' : 'exercise');
};
A.copyUrl = function () {
  var url = location.origin + location.pathname + '?sync=1&steps=[steps]&sleep_min=[sleep]';
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('Link copied'); }).catch(function () { prompt('Copy this link', url); });
};
A.runShortcut = function () { location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent('Habit Sync'); };
A.nextPrompt = function () { var e = UI.editing; var i = PROMPTS.indexOf(e.prompt); e.prompt = PROMPTS[(i + 1) % PROMPTS.length]; e.general = true; persistJournal(); rerender(); };
A.pickPrompt = function (i) { var e = UI.editing, s = journalSuggestions(e.date)[+i]; if (!s) return; e.prompt = s.q; e.general = false; persistJournal(); rerender(); };
var recog = null;
A.dictate = function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, btn = document.getElementById('micBtn');
  if (!SR) { toast('Use the microphone key on your iPhone keyboard to dictate.'); return; }
  if (recog) { recog.stop(); recog = null; btn.style.background = ''; btn.style.color = ''; return; }
  recog = new SR(); recog.continuous = true; recog.interimResults = false; recog.lang = 'en-US';
  var ta = document.querySelector('[data-in="journal"]');
  recog.onresult = function (ev) {
    for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + ev.results[i][0].transcript.trim(); }
    IN.journal(ta);
  };
  recog.onend = function () { recog = null; btn.style.background = ''; btn.style.color = ''; };
  recog.onerror = function () { toast('Dictation stopped. You can also use the keyboard microphone.'); };
  recog.start(); btn.style.background = '#6233D6'; btn.style.color = '#fff'; toast('Listening… tap Dictate to stop');
};
function persistJournal() {
  var e = UI.editing; if (!e) return;
  syncItems(e);
  var ix = S.journal.findIndex(function (x) { return x.id === e.id; });
  if (ix >= 0) S.journal[ix] = e;
  else if (noteHas(e)) {
    S.journal.push(e);
    if (route.name === 'journal-new' && !route.params.id) { // from now on this address belongs to the saved note
      history.replaceState(null, '', '#journal-new?id=' + e.id + (fromLog() ? '&from=log' : '')); route = parseHash(); lastRendered = location.hash;
    }
  } else return;
  var q = S.journal.findIndex(function (x) { return x.quick && x.date === e.date; }); if (q >= 0 && noteHas(e) && folderOf(e).goal) S.journal.splice(q, 1);
  save();
}
function noteDel(id, done) {
  var e = noteBy(id); if (!e) return;
  openModal({ title: 'Delete ' + noteTitle(e).slice(0, 40) + '?', body: folderOf(e).goal ? 'This removes the note and its day from your weekly count. It can\'t be undone.' : 'This removes the note from ' + esc(folderOf(e).name) + '. It can\'t be undone.', cancel: 'Keep it', ok: 'Delete', danger: true, onCancel: done,
    onOk: function () { S.journal = S.journal.filter(function (x) { return x.id !== id; }); save(); toast('Note deleted'); if (route.name === 'journal-note' || route.name === 'journal-past') go(UI.jback || 'journal'); else rerender(); } });
}
A.delJournal = function (id) { noteDel(id); };
A.jPin = function (id) { var e = noteBy(id); if (!e) return; e.pin = !e.pin; save(); rerender(); toast(e.pin ? 'Pinned to the top of Journal' : 'Unpinned'); };
A.jTab = function (t) { UI.jtab = t; rerender(); };
A.jShut = function (k) { UI.jshut[k] = !UI.jshut[k]; rerender(); };
A.jClear = function () { UI.jq = ''; rerender(); };
A.jDictate = function () { go('journal-new'); setTimeout(function () { if (document.getElementById('micBtn')) A.dictate(); }, 60); };
A.jKind = function (k) { var e = UI.editing; if ((e.kind || 'text') === k) return; e.kind = k; if (noteHas(e)) persistJournal(); rerender(); };
A.jMoveOpen = function (id) { var e = noteBy(id) || UI.editing; if (e) openSheet('move', { note: e, fresh: !noteBy(id) }); };
A.jMove = function (id) { var e = noteBy(id); if (e) openSheet('move', { note: e }); };
A.mvPick = function (k) {
  var i = k.indexOf('|'), f = folder(k.slice(0, i)), e = UI.sheet.note, fresh = UI.sheet.fresh, had = noteBy(e.id); if (!f) return;
  e = had || e; e.folder = f.id; e.chap = k.slice(i + 1);
  if (fresh && !noteHas(e)) { e.kind = f.list ? 'list' : 'text'; if (f.id === 'daily' && !e.prompt) e.prompt = PROMPTS[0]; }
  if (had) save();
  A.closeDyn(); rerender(); if (!fresh) toast('Moved to ' + f.name + (e.chap ? ' · ' + e.chap : ''));
};
A.jNewFolder = function () { openSheet('folder', { id: null, name: '', color: 4, icon: 'suitcase', list: false, goal: false, chapters: [] }); };
A.jEditFolder = function (id) { var f = folder(id); openSheet('folder', { id: id, name: f.name, color: f.color, icon: f.icon, list: !!f.list, goal: !!f.goal, chapters: f.chapters.map(function (c) { return { was: c, name: c }; }) }); };
A.fColor = function (i) { UI.sheet.color = +i; drawSheet(); };
A.fIcon = function (k) { UI.sheet.icon = k; drawSheet(); };
A.fList = function () { UI.sheet.list = !UI.sheet.list; drawSheet(); };
A.fGoal = function () { UI.sheet.goal = !UI.sheet.goal; drawSheet(); };
A.fChapUp = function (i) { var c = UI.sheet.chapters; i = +i; if (i > 0) c.splice(i - 1, 0, c.splice(i, 1)[0]); drawSheet(); };
A.fChapDel = function (i) { UI.sheet.chapters.splice(+i, 1); drawSheet(); };
A.fSave = function () {
  var u = UI.sheet, nm = u.name.trim(); if (!nm) { toast('Give the folder a name'); return; }
  if (S.folders.some(function (f) { return f.id !== u.id && f.name.toLowerCase() === nm.toLowerCase(); })) { toast('You already have a folder called ' + nm); return; }
  var f = u.id ? folder(u.id) : { id: 'f' + uid(), chapters: [] }, seen = {}, chs = [];
  f.name = nm; f.color = u.color; f.icon = u.icon; f.list = u.list; f.goal = u.goal;
  if (u.id) {
    u.chapters.forEach(function (c) { var x = c.name.trim() || c.was; c.name = x; if (!seen[x]) { seen[x] = 1; chs.push(x); } });
    S.journal.forEach(function (e) { if (folderOf(e) !== f || !e.chap) return; var c = u.chapters.filter(function (y) { return y.was === e.chap; })[0]; e.chap = c ? c.name : ''; }); // notes follow a renamed chapter; a removed one leaves them in the folder
    f.chapters = chs;
  } else S.folders.push(f);
  save(); A.closeDyn(); rerender(); toast(u.id ? 'Folder updated' : nm + ' created');
};
A.fDelete = function () {
  var f = folder(UI.sheet.id), c = S.journal.filter(function (e) { return folderOf(e) === f && noteHas(e); }).length, to = folder('notes') && f.id !== 'notes' ? folder('notes') : folder('daily');
  var gone = function () { S.folders = S.folders.filter(function (x) { return x !== f; }); save(); toast(f.name + ' deleted'); go('journal'); };
  openModal({ title: 'Delete ' + f.name + '?', body: c ? '<p>It has ' + c + ' note' + (c === 1 ? '' : 's') + '. Keep them by moving them to ' + esc(to.name) + ', or delete them with the folder. Deleting can\'t be undone.</p>' : '<p>The folder is empty.</p>', cancel: 'Keep it', ok: c ? 'Move notes' : 'Delete', danger: !c, alt: c ? 'Delete folder and notes' : '', altDanger: true,
    onOk: function () { S.journal.forEach(function (e) { if (folderOf(e) === f) { e.folder = to.id; e.chap = ''; } }); gone(); },
    onAlt: function () { S.journal = S.journal.filter(function (e) { return folderOf(e) !== f; }); gone(); } });
};
A.jAddChapter = function (id) {
  var f = folder(id); UI.newChap = '';
  openModal({ title: 'New chapter', body: '<label class="field"><span class="small muted" style="font-weight:600">Name</span><input data-in="newChap" maxlength="24" placeholder="e.g. Desserts" style="font-size:18px;font-weight:700"></label>', ok: 'Add',
    check: function () { var v = (UI.newChap || '').trim(); if (!v) { toast('Give it a name'); return false; } if (v === 'All' || f.chapters.indexOf(v) >= 0) { toast('That name is taken'); return false; } return true; },
    onOk: function () { f.chapters.push(UI.newChap.trim()); UI.jtab = UI.newChap.trim(); save(); rerender(); } });
};
function saveItems(e) { e.text = e.items.map(function (x) { return x.t; }).join('\n'); save(); }
A.ckFlip = function (k) { var p = k.split('|'), e = noteBy(p[0]), x = e && e.items[+p[1]]; if (!x) return; x.done = !x.done; save(); rerender(); };
A.ckReset = function (id) { var e = noteBy(id); e.items.forEach(function (x) { x.done = false; }); save(); rerender(); };
A.toggleAddBook = function () { UI.addingBook = !UI.addingBook; rerender(); };
A.pickBook = function (id) { var r = S.activeRead; if (!r || r.cur === id) return; readSwitch(r, id); save(); rerender(); };
A.readStart = function () {
  var r = S.activeRead; if (!r || !r.cur) { toast('Pick a book first'); return; }
  r.started = true; r.start = Date.now(); r.curSince = Date.now(); r.touched = [r.cur]; save(); rerender();
};
A.readManual = function () { openSheet('manual', { book: (S.currentBooks.map(book).filter(Boolean)[0] || {}).id || null, day: todayKey(), time: hhmm(Date.now()), min: '', page: '', fin: false }); };
A.mBook = function (id) { var u = UI.sheet; u.book = id; u.page = ''; u.fin = false; drawSheet(); };
A.mSave = function () {
  var u = UI.sheet, b = book(u.book), m = Math.round(n(u.min)), pg = b ? manualPage(u, b) : '';
  if (m < 1 || m > 1440) { toast('Enter 1 to 1440 minutes'); return; }
  if (!u.day || !u.time) { toast('Pick a day and time'); return; }
  var t = stampOf(u.day, u.time); if (t > Date.now() + 60000) { toast('That time hasn\'t happened yet'); return; }
  if (b && b.pages && n(pg) > b.pages) { toast(b.title + ' has ' + b.pages + ' pages'); return; }
  var r = { min: m, t: t, book: b ? b.id : null, manual: true };
  if (b) readPages(r, b, pg);
  day(u.day).reading.push(r); day(u.day).reading.sort(function (x, y) { return x.t - y.t; });
  if (b && u.fin) finishBook(b, t);
  save(); A.closeDyn(); rerender(); toast(m + ' min of reading added' + (b && u.fin ? ' · book finished' : ''));
};
function readPages(r, b, page) { // v0.5-15: each session keeps the pages it covered; the book only moves forward
  if (page === '' || page == null) return;
  var p = Math.min(n(page), b.pages || Infinity), got = pagesFrom(b, p); r.page = p; r.pages = got;
  if (got) { r.from = b.page || 0; b.page = p; }
}
function finishBook(b, t) { b.finishedAt = t; if (b.pages) b.page = b.pages; S.currentBooks = S.currentBooks.filter(function (x) { return x !== b.id; }); }
A.readPause = function () {
  var r = S.activeRead, now = Date.now();
  if (r.pausedAt) { r.pausedTotal += now - r.pausedAt; r.pausedAt = null; r.curSince = now; }
  else { if (r.cur && r.curSince) r.acc[r.cur] = (r.acc[r.cur] || 0) + now - r.curSince; r.curSince = null; r.pausedAt = now; }
  save(); rerender();
};
A.readSave = function () {
  var r = S.activeRead, secs = readElapsed(r), tk = todayKey(), finished = [];
  // v0.4-24: short sessions are saved too (the v0.2-17 one-minute rule is gone)
  readSwitch(r, null);
  var ids = r.touched.length ? r.touched : [null];
  ids.forEach(function (id) {
    var b = id ? book(id) : null;
    var ms = id ? (r.acc[id] || 0) : secs * 1000;
    if (ids.length === 1) ms = secs * 1000;
    var mins = Math.round(ms / 6000) / 10;
    var one = { min: mins, t: Date.now(), book: id };
    if (b) {
      var typed = r.pages[id] || (r.fin[id] && b.pages ? b.pages : '');
      readPages(one, b, typed); if (typed && one.page < (b.page || 0)) b.page = one.page; // typing a lower page here is a correction
      if (r.fin[id]) { finishBook(b, Date.now()); finished.push(b); }
    }
    day(tk).reading.push(one);
  });
  S.activeRead = null; save();
  toast((secs < 60 ? 'Under a minute of' : Math.round(secs / 60) + ' min') + ' reading saved' + (finished.length ? ' · ' + finished.length + ' book' + (finished.length > 1 ? 's' : '') + ' finished' : ''));
  go(finished.length === 1 ? 'book?id=' + finished[0].id : (fromLog() ? 'log' : 'reading'));
};
A.libYear = function (y) { UI.libYear = y; rerender(); };
A.libStatus = function (s) { UI.libStatus = s; rerender(); };
A.rate = function (k) { var p = k.split('|'), b = book(p[0]); b.rating = +p[1]; save(); rerender(); };
A.medLen = function (l) { S.settings.medLen = +l; save(); rerender(); };
A.medGuide = function () { S.settings.medGuide = !S.settings.medGuide; save(); rerender(); };
A.medSound = function (k) { S.settings.medSound = k; save(); if (med && !med.pausedAt) startSound(k); rerender(); };
A.medPause = function () {
  if (med.pausedAt) { med.pausedTotal += Date.now() - med.pausedAt; med.pausedAt = null; startSound(S.settings.medSound); }
  else { med.pausedAt = Date.now(); stopSound(); }
  rerender();
};
A.medEnd = function () { finishMed(true); };
A.viceTab = function (id) { if (UI.held) { UI.held = false; return; } UI.viceTab = id; UI.viceSel = null; rerender(); };
A.viceDay = function (k) { UI.viceSel = k === todayKey() ? null : k; rerender(); };
A.viceToday = function () { UI.viceSel = null; rerender(); };
A.viceStep = function (k) { var v = curVice(), sel = UI.viceSel || todayKey(); setViceCount(sel, v.id, Math.min(30, viceCount(sel, v.id) + +k)); save(); rerender(); };
A.vicePick = function (k) { UI.viceAdd.pick = k; rerender(); };
A.viceAddOk = function () {
  var a = UI.viceAdd; if (!a || !a.pick || S.vices.length >= MAX_VICES) return;
  var nm = a.pick === 'cigs' ? 'Cigarettes' : a.pick === 'weed' ? 'Weed' : (a.name || '').trim().slice(0, 20); if (!nm) return;
  var v = { id: a.pick === 'custom' ? 'c' + uid() : a.pick, kind: a.pick, name: nm, days: 1, max: 1 };
  S.vices.push(v); save(); UI.viceAdd = null; UI.viceTab = v.id; UI.viceSel = null; toast(nm + ' added'); go('vice');
};
A.viceHold = function (id) { // v0.4-07: press and hold a tab to rename or remove it
  var v = S.vices.filter(function (x) { return x.id === id; })[0]; if (!v) return;
  var only = S.vices.length === 1;
  openModal({ title: 'Edit ' + v.name, body: '<label class="field"><span class="small muted" style="font-weight:600">Name</span><input data-in="viceRename" value="' + esc(v.name) + '" maxlength="20" style="font-size:18px;font-weight:700"></label>' + (only ? '<p class="small muted" style="margin:0">This is your only tracker. To stop tracking vices, turn Vice off in Goals.</p>' : '<p class="small muted" style="margin:0">Removing a tracker takes it off Vice, Today, Trends and Quick Log.</p>'),
    cancel: 'Cancel', ok: 'Save', alt: only ? '' : 'Remove tracker', altDanger: true,
    onOk: function () { var nm = (UI.renameVal || v.name).trim(); if (nm) { v.name = nm.slice(0, 20); save(); rerender(); } },
    onAlt: function () { openModal({ title: 'Remove ' + v.name + '?', body: '<p style="margin:0">It leaves Vice, Today, Trends and Quick Log. What you logged stays saved on this phone.</p>', ok: 'Remove', danger: true, onOk: function () { S.vices = S.vices.filter(function (x) { return x !== v; }); if (UI.viceTab === v.id) UI.viceTab = null; save(); toast(v.name + ' removed'); rerender(); } }); } });
  UI.renameVal = v.name;
};
A.vacToggle = function () { // v0.2-24
  if (S.vacation.on) { S.vacation.on = false; save(); rerender(); toast('Vacation mode off. Welcome back'); return; }
  openModal({ title: 'Turn on vacation mode?', body: '<ul><li>Every day it\'s on shows as a vacation day in Trends.</li><li>Vacation days don\'t count against your hit rates and don\'t break your streak.</li><li>You can still log anything you like.</li></ul>', cancel: 'Not now', ok: 'Turn on',
    onOk: function () { S.vacation = { on: true, since: todayKey() }; markVacation(); save(); rerender(); toast('Vacation mode on'); } });
};
A.unitW = function (k) { S.settings.units.weight = k; save(); rerender(); };
A.unitD = function (k) { S.settings.units.dist = k; save(); rerender(); };
A.sleepSave = function () { var sd = UI.sleepDraft || lastSleepTimes(), min = sleepDur(sd.bed, sd.wake); if (!min) { toast('Check the times'); return; } day().sleep = { min: min, bed: sd.bed, wake: sd.wake, manual: true }; save(); UI.sleepEdit = false; toast('Sleep saved · ' + fmtDur(min)); rerender(); };
A.sleepEdit = function () { UI.sleepEdit = true; UI.sleepDraft = lastSleepTimes(); rerender(); };
A.editRead = function (k) { // v0.4-23
  var p = k.split('|'), d = peek(p[0]), r = d && d.reading[+p[1]]; if (!r) return;
  UI.readEditVal = String(Math.round(n(r.min)));
  openModal({ title: 'Edit time', body: '<label class="field"><span class="small muted" style="font-weight:600">Minutes read</span><input type="number" inputmode="numeric" min="0" max="1440" value="' + UI.readEditVal + '" data-in="readEdit"></label>', ok: 'Save',
    check: function () { var v = n(UI.readEditVal); if (v < 0 || v > 1440 || String(UI.readEditVal).trim() === '') { toast('Enter 0 to 1440 minutes'); return false; } return true; },
    onOk: function () { r.min = Math.round(n(UI.readEditVal)); save(); toast('Time updated'); rerender(); } });
};
A.unitWater = function (k) { S.settings.units.water = k; save(); rerender(); }; // v0.4-22
A.goalsPlan = function (k) {
  var d = goalsDraft(); d.plan = k; var pg = planGoals(k, n(d.weight) || 165, n(d.maint) || 2530);
  d.g.kcal = pg.kcal; d.g.protein = pg.protein; rerender();
};
A.goalsSleep = function (k) { goalsDraft().sleepSrc = k; rerender(); };
A.goalsTrack = function (k) { // v0.4-16
  var d = goalsDraft(), on = !d.off[k];
  if (on && k !== 'vice' && HABITS.filter(function (h) { return !d.off[h.key]; }).length <= 1) { toast('Keep at least one healthy habit on'); return; }
  d.off[k] = on; if (!on) delete d.off[k]; rerender();
};
A.ringOpen = function () { // v0.4-19
  var d = goalsDraft(); UI.ringTmp = d.ring;
  openModal({ title: 'Nutrition daily ring', body: ringOptsHtml(), ok: 'Done', onOk: function () { d.ring = UI.ringTmp; rerender(); } });
};
function ringOptsHtml() {
  var d = goalsDraft();
  return '<p class="small muted" style="margin:0 0 4px;line-height:1.45">Pick what closes the Nutrition ring on Today and Trends. Your targets stay the same.</p><div role="radiogroup" style="display:flex;flex-direction:column;gap:8px">' + [
    ['protein', 'Protein', 'Closes when you reach your protein goal (' + esc(d.g.protein) + ' g).'],
    ['plus', '+Calorie', 'Closes when you eat at or over your calorie goal (' + esc(d.g.kcal) + ' kcal). Good for bulking.'],
    ['minus', '−Calorie', 'Stays closed while you log at least one food and stay at or under your calorie goal (' + esc(d.g.kcal) + ' kcal). Good for dieting.']
  ].map(function (o) { var on = UI.ringTmp === o[0]; return '<button role="radio" aria-checked="' + on + '" class="ringopt' + (on ? ' on' : '') + '" data-act="ringPick" data-k="' + o[0] + '"><span class="rdot"></span><span style="display:flex;flex-direction:column;gap:2px;text-align:left"><b style="font-size:15px">' + o[1] + '</b><span class="small muted" style="line-height:1.4">' + o[2] + '</span></span></button>'; }).join('') + '</div>';
}
A.ringPick = function (k) { UI.ringTmp = k; var b = document.querySelector('#modal .mbody'); if (b) b.innerHTML = ringOptsHtml(); };
A.saveGoals = function (stay) {
  var d = goalsDraft(); if (!goalsDirty() && stay !== true) { go('settings'); return; }
  Object.keys(d.g).forEach(function (k) { S.goals[k] = n(d.g[k]); });
  if (wUnit() === 'ml') { S.goals.water = Math.round(n(d.g.water) / OZ_ML); S.goals.bottle = Math.round(n(d.g.bottle) / OZ_ML * 10) / 10; }
  S.settings.plan = d.plan; if (n(d.weight)) S.settings.weightLbs = n(d.weight); if (n(d.maint)) S.settings.maint = n(d.maint);
  S.settings.ring = d.ring; S.settings.sleepSrc = d.sleepSrc; S.off = Object.assign({}, d.off);
  d.vices.forEach(function (v) { var o = S.vices.filter(function (x) { return x.id === v.id; })[0]; if (o) { o.days = Math.max(0, Math.round(n(v.days))); o.max = Math.max(0, Math.round(n(v.max))); } });
  UI.gd = null; save(); toast('Goals saved'); if (stay !== true) go('settings');
};
A.obNext = function () {
  var step = UI.ob || 0;
  if (step === 7) { var o = obv(); if (o.vices.custom && !(o.customName || '').trim()) { toast('Name your own vice, or untick it'); return; } }
  if (step >= 9) { obFinish(); return; }
  UI.ob = step + 1; obStep();
};
A.obBack = function () { if ((UI.ob || 0) > 0) { UI.ob--; obStep(); } };
A.obSkip = function () { var o = obv(), st = UI.ob || 0; (OB_KEYS[st] || []).forEach(function (k) { o[k] = OB_DEF[k]; }); if (st === 7) { o.vices = { alcohol: true }; o.customName = ''; } UI.ob = st + 1; obStep(); };
A.obSet = function (k) { var p = k.split('|'); obv()[p[0]] = p[1]; rerender(); };
A.obVice = function (k) { var o = obv(), on = !!o.vices[k], cnt = Object.keys(o.vices).filter(function (x) { return o.vices[x]; }).length; if (!on && cnt >= MAX_VICES) { toast('Up to 3 vices'); return; } o.vices[k] = !on; rerender(); };
A.obTrack = function (k) { var o = obv(), on = !o.off[k]; if (on && k !== 'vice' && HABITS.filter(function (h) { return !o.off[h.key]; }).length <= 1) { toast('Keep at least one healthy habit on'); return; } if (on) o.off[k] = true; else delete o.off[k]; rerender(); };
function obFinish() {
  var o = obv(), g = S.goals;
  ['strength', 'cardio', 'steps', 'sleep', 'window', 'med', 'read', 'journal'].forEach(function (k) { if (n(o[k]) || o[k] === '0') g[k] = n(o[k]); });
  S.settings.weightLbs = n(o.weight) || 165; S.settings.maint = n(o.maint) || 2530; S.settings.plan = o.plan; S.settings.ring = o.ring; S.settings.sleepSrc = o.sleepSrc;
  var pg = planGoals(o.plan, S.settings.weightLbs, S.settings.maint); g.protein = pg.protein; g.kcal = pg.kcal;
  var wm = wUnit() === 'ml' ? 1 / OZ_ML : 1; g.water = Math.round((n(o.water) || 100) * wm); g.bottle = Math.round((n(o.bottle) || 24) * wm * 10) / 10;
  var vs = [];
  ['alcohol', 'cigs', 'weed', 'custom'].forEach(function (k) {
    if (!o.vices[k]) return;
    var nm = k === 'custom' ? (o.customName || '').trim().slice(0, 20) : VICE_KINDS[k].name; if (!nm) return;
    var old = S.vices.filter(function (v) { return v.kind === k && (k !== 'custom' || v.name === nm); })[0];
    vs.push({ id: old ? old.id : (k === 'custom' ? 'c' + uid() : k), kind: k, name: nm, days: Math.round(n(o[k + '.days'])), max: Math.round(n(o[k + '.max'])) });
  });
  if (vs.length) S.vices = vs;
  S.off = Object.assign({}, o.off); if (!vs.length) S.off.vice = true;
  S.onboarded = true; UI.ob = 0; UI.obv = null; save(); go('');
}
function obStep() {
  var el = document.querySelector('.obstep');
  if (!el) { render(); return; }
  el.classList.add('obout'); setTimeout(function () { UI.obAnim = true; render(); window.scrollTo(0, 0); }, 170);
}
A.exportCsv = function () {
  var rows = [['date', 'steps', 'sleep_min', 'kcal', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g', 'strength', 'cardio_min', 'reading_min', 'meditation_min', 'journal_entries', 'drinks', 'water_oz'].concat(S.vices.filter(function (v) { return v.id !== 'alcohol'; }).map(function (v) { return v.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'); }), ['goals_closed'])];
  Object.keys(S.days).concat(S.journal.map(function (e) { return e.date; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().forEach(function (k) {
    var d = peek(k) || { workouts: [] }, t = totals(k);
    rows.push([k, d.steps != null ? d.steps : '', d.sleep ? d.sleep.min : '', Math.round(t.kcal), r1(t.p), r1(t.c), r1(t.f), r1(t.fi), (d.workouts || []).filter(function (w) { return w.kind !== 'cardio'; }).map(function (w) { return w.kind; }).join(' '), sum((d.workouts || []).filter(function (w) { return w.kind === 'cardio'; }), function (w) { return n(w.min); }), readMin(k), medMin(k), journalOn(k).length, d.drinks || 0, n(d.water)].concat(S.vices.filter(function (v) { return v.id !== 'alcohol'; }).map(function (v) { return viceCount(k, v.id); }), [closedOn(k)]));
  });
  download('habits-' + todayKey() + '.csv', rows.map(function (r) { return r.join(','); }).join('\n'), 'text/csv');
};
A.backup = function () { download('habits-backup-' + todayKey() + '.json', JSON.stringify(S), 'application/json'); };
function download(name, text, type) {
  var blob = new Blob([text], { type: type }), file;
  try { file = new File([blob], name, { type: type }); } catch (e) {}
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(function () {}); return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
A.wipe = function () { if (!confirmTap('wipe', 'Tap again to erase everything on this phone')) return; S = defaults(); save(); UI = {}; try { localStorage.removeItem(LASTKEY); } catch (e) {} go('onboarding'); };
A.sample = function () {
  if (!confirmTap('sample', 'Tap again to add a sample week (mixed into your data)')) return;
  for (var i = 6; i >= 1; i--) {
    var k = keyOf(addDays(new Date(), -i)), d = day(k);
    d.steps = 5000 + Math.round(Math.random() * 5000);
    var bedH = 22 + Math.round(Math.random()), bm = Math.round(Math.random() * 59);
    d.water = 24 * (2 + (i % 3));
    S.vices.forEach(function (v) { if (v.id !== 'alcohol' && i === 2) setViceCount(k, v.id, 1); });
    d.sleep = { manual: true, min: 380 + Math.round(Math.random() * 90), bed: pad(bedH) + ':' + pad(bm), wake: '06:' + pad(20 + Math.round(Math.random() * 30)) };
    d.foods.push({ id: uid(), name: 'Sample day of eating', serving: '', kcal: 2100 + Math.round(Math.random() * 400), p: 120 + Math.round(Math.random() * 50), c: 200, f: 70, fi: 20 + Math.round(Math.random() * 10), t: Date.now() });
    if (i % 2) d.reading.push({ min: 20 + Math.round(Math.random() * 20), t: Date.now() });
    if (i % 3) d.med.push({ min: 10, t: Date.now() });
    if (i === 5) d.workouts.push({ id: uid(), kind: 'push', min: 52, t: Date.now(), ex: [{ name: 'Bench press', sets: [{ w: '135', r: '8', done: true }, { w: '135', r: '8', done: true }, { w: '135', r: '7', done: true }] }], planned: 4 });
    if (i === 3) d.workouts.push({ id: uid(), kind: 'cardio', type: 'Run', min: 35, dist: 3.2, t: Date.now() });
    if (i === 4) d.drinks = 2;
    if (i % 2 === 0) S.journal.push({ id: uid(), date: k, t: Date.now(), text: 'Sample journal entry for trying out the app.', prompt: PROMPTS[0] });
  }
  S.journal.push({ id: uid(), date: todayKey(), t: Date.now(), folder: 'recipes', chap: 'Dinners', title: 'Sample chili', text: 'Lean beef, beans, tomatoes, peppers.\nSimmer 40 minutes.' });
  S.journal.push({ id: uid(), date: todayKey(), t: Date.now(), folder: 'lists', kind: 'list', pin: true, title: 'Sample groceries', text: 'Chicken thighs, 3 lb\nEggs, 18\nRice', items: [{ t: 'Chicken thighs, 3 lb', done: false }, { t: 'Eggs, 18', done: false }, { t: 'Rice', done: true }] });
  save(); toast('Sample week added'); go('');
};

/* ---------- inputs ---------- */
var IN = {};
IN.mDay = function (el) { UI.sheet.day = el.value; };
IN.mTime = function (el) { UI.sheet.time = el.value; };
IN.mMin = function (el) { UI.sheet.min = el.value; manualHints(); };
IN.mPage = function (el) { UI.sheet.page = el.value; manualHints(); };
IN.mFin = function (el) { UI.sheet.fin = el.checked; manualHints(); };
IN.jq = function (el) { // search without a redraw, so typing isn't interrupted
  UI.jq = el.value; var on = !!el.value.trim(), r = document.getElementById('jres');
  document.getElementById('jhome').hidden = on; document.getElementById('jx').hidden = !on; r.hidden = !on; r.innerHTML = on ? jResults() : ''; if (on) bindRowSwipes();
};
IN.jTitle = function (el) { UI.editing.title = el.value; persistJournal(); };
IN.fName = function (el) { UI.sheet.name = el.value; };
IN.fChap = function (el) { UI.sheet.chapters[+el.getAttribute('data-k')].name = el.value; };
IN.newChap = function (el) { UI.newChap = el.value; };
IN.edDay = function (el) { UI.sheet.day = el.value; };
IN.edTime = function (el) { UI.sheet.time = el.value; };
IN.edMin = function (el) { UI.sheet.min = el.value; };
IN.edDist = function (el) { UI.sheet.dist = el.value; };
IN.edR = function (el) { var p = el.getAttribute('data-k').split('|'); UI.sheet.w.ex[+p[0]].sets[+p[1]].r = el.value; };
IN.edW = function (el) { var p = el.getAttribute('data-k').split('|'); UI.sheet.w.ex[+p[0]].sets[+p[1]].w = el.value; };
IN.logTime = function (el) { UI.logTime = el.value || null; };
IN.q = function (el) { UI.q = el.value; if (!el.value) { UI.results = null; rerenderKeepFocus(el); } };
IN.amtQty = function (el) { UI.amount.qty = n(el.value); document.getElementById('amtVals').innerHTML = amtVals(amountCalc()); };
IN['cf.name'] = function (el) { UI.custom.name = el.value; };
IN['cf.serving'] = function (el) { UI.custom.serving = el.value; };
['p', 'c', 'f', 'fi'].forEach(function (m) {
  IN['cf.' + m] = function (el) { var c = UI.custom; c[m] = el.value; c.last = 'macros'; c.kcal = ''; document.querySelector('[data-in="cf.kcal"]').value = cfKcal(c); document.getElementById('kcalNote').textContent = 'Edit macros or calories, the other follows'; };
});
IN['cf.kcal'] = function (el) {
  var c = UI.custom, k = n(el.value), energy = n(c.p) * 4 + n(c.c) * 4 + n(c.f) * 9;
  c.kcal = el.value; c.last = 'kcal';
  if (energy > 0) { var f = k / energy; ['p', 'c', 'f'].forEach(function (m) { c[m] = String(r1(n(c[m]) * f)); }); }
  else c.c = String(r1(k / 4));
  ['p', 'c', 'f'].forEach(function (m) { document.querySelector('[data-in="cf.' + m + '"]').value = c[m]; });
  document.getElementById('kcalNote').textContent = 'Protein, carbs and fat scaled to match';
};
IN['set.w'] = function (el) { var p = el.getAttribute('data-k').split('|'); S.active.ex[+p[0]].sets[+p[1]].w = el.value; save(); updateWorkoutStats(); };
IN['set.r'] = function (el) { var p = el.getAttribute('data-k').split('|'); S.active.ex[+p[0]].sets[+p[1]].r = el.value; save(); updateWorkoutStats(); };
function updateWorkoutStats() {
  var a = S.active; if (!a) return;
  var vol = sum(a.ex, function (e) { return sum(e.sets, function (s) { return s.done ? n(s.w) * n(s.r) : 0; }); });
  var v = document.getElementById('vol'); if (v) v.textContent = comma(vol);
}
IN.newEx = function (el) { UI.newEx = el.value; };
IN.renameIn = function (el) { UI.renameDraft = el.value; };
IN.exRenIn = function (el) { UI.exRenDraft = el.value; };
IN.cardioDist = function (el) { S.activeCardio.dist = el.value; save(); };
IN.journal = function (el) {
  var e = UI.editing; e.text = el.value; persistJournal();
  var w = document.getElementById('wc'); if (w) w.textContent = noteCount(e);
};
IN.readPage = function (el) { if (S.activeRead) { S.activeRead.pages[el.getAttribute('data-k')] = el.value; save(); } };
IN.readFin = function (el) { if (S.activeRead) { S.activeRead.fin[el.getAttribute('data-k')] = el.checked; save(); } };
IN.bookNotes = function (el) { var b = book(el.getAttribute('data-k')); b.notes = el.value; save(); };
IN.medVol = function (el) { S.settings.medVol = n(el.value); save(); if (audio.vol) audio.vol.gain.setTargetAtTime(sndVol(), audio.ctx.currentTime, 0.05); };
IN.usdaKey = function (el) { S.settings.usdaKey = el.value.trim(); save(); };
IN.goal = function (el) { var d = goalsDraft(); d.g[el.getAttribute('data-k')] = el.value; goalsHints(); goalsMark(); };
IN.goalVice = function (el) { var p = el.getAttribute('data-k').split('|'); goalsDraft().vices[+p[0]][p[1]] = el.value; goalsMark(); };
IN.setWeight = function (el) { goalsDraft().weight = el.value; if (n(el.value)) goalsAuto('protein'); goalsMark(); }; // v0.3-22
IN.setMaint = function (el) { goalsDraft().maint = el.value; if (n(el.value)) goalsAuto('kcal'); goalsMark(); };
function goalsHints() { // keep hints live without a redraw, so typing isn't interrupted
  var d = goalsDraft(), g = d.g, maint = n(d.maint) || 2530, wt = n(d.weight) || 165, pct = Math.round((n(g.kcal) / maint - 1) * 100), el;
  if ((el = document.getElementById('pctHint'))) el.textContent = (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct) + '% of maintenance (' + comma(maint) + ')';
  if ((el = document.getElementById('gkgHint'))) el.textContent = (n(g.protein) / (wt / 2.2046)).toFixed(1) + ' g per kg at ' + wt + ' lbs';
  if ((el = document.getElementById('bottlesHint'))) el.textContent = 'One tap adds a bottle · ' + (n(g.water) / (n(g.bottle) || 1)).toFixed(1).replace(/\.0$/, '') + ' bottles a day';
}
function goalsAuto(which) { // v0.3-22: weight resets protein, maintenance resets calories, using the picked plan
  var d = goalsDraft(), pg = planGoals(d.plan, n(d.weight) || 165, n(d.maint) || 2530);
  d.g[which] = String(pg[which]);
  var el = document.getElementById('g_' + which); if (el) el.value = d.g[which];
  goalsHints();
}
IN.obv = function (el) { var k = el.getAttribute('data-k'); obv()[k] = el.value; if (k === 'weight' || k === 'maint') { var x = document.getElementById('obPlanNote'); if (x) x.textContent = obPlanNote(); } };
IN.obCustom = function (el) { obv().customName = el.value; };
IN.barcode = function (el) { UI.barcode = el.value; };
IN.restore = function (el) {
  var f = el.files && el.files[0]; if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    try { var s = JSON.parse(rd.result); if (!s || !s.days || !s.goals) throw new Error(); s.appVersion = APP_VERSION; s.onboarded = true; localStorage.setItem(KEY, JSON.stringify(s)); load(); pendingUpgrade = null; toast('Backup restored'); go(''); }
    catch (e) { toast('That file is not a Habits backup.'); }
  };
  rd.readAsText(f);
};
function rerenderKeepFocus(el) {
  var sel = el.getAttribute('data-in'); rerender();
  var nEl = document.querySelector('[data-in="' + sel + '"]'); if (nEl) { nEl.focus(); try { nEl.setSelectionRange(nEl.value.length, nEl.value.length); } catch (e) {} }
}

/* ---------- forms ---------- */
var F = {};
IN.waterAmt = function (el) { UI.waterAmt = el.value; };
F.water = function () { var v = n(UI.waterAmt); if (!v) return; addWater(wUnit() === 'ml' ? v / OZ_ML : v); UI.waterAmt = ''; toast('Added ' + comma(v) + ' ' + wUnit()); rerender(); };
IN.viceName = function (el) { UI.viceAdd.name = el.value; var b = document.querySelector('[data-act="viceAddOk"]'), nm = el.value.trim(); if (b) { b.disabled = !nm; b.textContent = nm ? 'Add ' + nm : 'Add tracker'; } };
IN.sleepBed = function (el) { UI.sleepDraft.bed = el.value; sleepBtn(); };
IN.sleepWake = function (el) { UI.sleepDraft.wake = el.value; sleepBtn(); };
function sleepBtn() { var b = document.getElementById('sleepSaveBtn'); if (b) b.textContent = 'Save · ' + fmtDur(sleepDur(UI.sleepDraft.bed, UI.sleepDraft.wake)); }
IN.readEdit = function (el) { UI.readEditVal = el.value; };
IN.viceRename = function (el) { UI.renameVal = el.value; };
F.search = function () { var i = document.querySelector('[data-in="q"]'); UI.q = i.value; i.blur(); doSearch(); };
F.barcode = function () { var code = (UI.barcode || '').replace(/\D/g, ''); if (!code) return; closeScanner(); lookupBarcode(code); };
F.addExercise = function () {
  var name = (UI.newEx || '').trim(); if (!name) return;
  S.active.ex.push({ name: name, sets: [0, 1, 2].map(function () { return { w: '', r: '', done: false }; }) }); UI.newEx = ''; save(); rerender();
};
F.rename = function () {
  var k = S.active && S.active.kind; if (!k) return;
  var v = (UI.renameDraft != null ? UI.renameDraft : '').trim();
  if (UI.renameDraft != null) { if (v && v !== DEFAULT_LIFTS[k].title) S.liftNames[k] = v; else delete S.liftNames[k]; }
  UI.renaming = false; UI.renameDraft = null; save(); rerender();
};
F.exRename = function () { // v0.3-31: the new name carries into future sessions
  var ei = UI.exRen, e = S.active && S.active.ex[ei]; UI.exRen = null;
  var v = (UI.exRenDraft != null ? UI.exRenDraft : '').trim(); UI.exRenDraft = null;
  if (e && v && v !== e.name) { var last = S.lastLift[S.active.kind]; if (last) last.forEach(function (x) { if (x.name === e.name) x.name = v; }); e.name = v; }
  save(); rerender();
};
F.ckAdd = function (form) {
  var e = noteBy(form.getAttribute('data-k')), v = form.item.value.trim(); if (!e || !v) return;
  if (!e.items) e.items = []; e.items.push({ t: v, done: false }); saveItems(e); rerender();
  var i = document.querySelector('.ckadd input'); if (i) i.focus();
};
F.newBook = function (form) {
  var b = { id: uid(), title: form.title.value.trim(), author: form.author.value.trim(), pages: n(form.pages.value) || null, page: 0, startedAt: Date.now() };
  if (!b.title) return; S.books.push(b); S.currentBooks.push(b.id); UI.addingBook = false; save(); rerender();
};

/* ---------- swipe to delete a set ---------- */
function bindSwipes() {
  document.querySelectorAll('[data-swipe]').forEach(function (row) {
    var x0 = null, y0 = null, dx = 0;
    row.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; }, { passive: true });
    row.addEventListener('touchmove', function (e) {
      if (x0 == null) return; dx = e.touches[0].clientX - x0; var dy = e.touches[0].clientY - y0;
      if (Math.abs(dy) > Math.abs(dx)) { dx = 0; return; }
      if (dx < 0) { row.style.transform = 'translateX(' + Math.max(dx, -120) + 'px)'; row.style.background = dx < -70 ? '#FBE1E2' : ''; }
    }, { passive: true });
    row.addEventListener('touchend', function () {
      var p = row.getAttribute('data-swipe').split('|');
      if (dx < -70 && S.active) { S.active.ex[+p[0]].sets.splice(+p[1], 1); save(); rerender(); toast('Set deleted'); }
      else { row.style.transform = ''; row.style.background = ''; }
      x0 = null;
    });
  });
}

/* v0.3-04/14/21: swipe-left rows */
var SWDEL = {
  usual: function (id) { var u = S.usuals.filter(function (x) { return x.id === id; })[0]; S.usuals = S.usuals.filter(function (x) { return x.id !== id; }); UI.cart = cart().filter(function (x) { return x.src !== id; }); save(); rerender(); if (u) toast('Removed ' + u.name + ' from Your usuals'); return true; },
  note: function (id, done) { noteDel(id, done); },
  readsess: function (k, done) {
    var p = k.split('|'), d = peek(p[0]), r = d && d.reading[+p[1]]; if (!r) return true; var b = book(r.book), dt = parseKey(p[0]);
    openModal({ title: 'Delete this session?', body: Math.round(n(r.min)) + ' min of ' + esc(b ? b.title : 'reading') + ' on ' + DOWL[dt.getDay()] + ' comes off this week. Your page stays the same. It can\'t be undone.', cancel: 'Keep it', ok: 'Delete', danger: true, onOk: function () { d.reading.splice(+p[1], 1); save(); rerender(); toast('Session deleted'); }, onCancel: done });
  }
};
function bindRowSwipes() {
  document.querySelectorAll('[data-swdel]').forEach(function (row) {
    if (row.swBound) return; row.swBound = true; var open = row.hasAttribute('data-swopen'), base = 0;
    var inner = row.querySelector('.swin'), x0 = null, y0 = 0, dx = 0, mode = null;
    var reset = function () { inner.style.transition = 'transform .2s'; inner.style.transform = ''; row.classList.remove('armed'); setTimeout(function () { row.classList.remove('sw'); }, 200); };
    row.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = null; inner.style.transition = 'none'; }, { passive: true });
    row.addEventListener('touchmove', function (e) {
      if (x0 == null) return; var x = e.touches[0].clientX - x0, y = e.touches[0].clientY - y0;
      if (!mode) { if (Math.abs(x) < 8 && Math.abs(y) < 8) return; mode = Math.abs(x) > Math.abs(y) ? 'x' : 'y'; }
      if (mode !== 'x') return; e.preventDefault(); row.classList.add('sw');
      dx = Math.min(0, base + x); inner.style.transform = 'translateX(' + Math.max(dx, -row.offsetWidth) + 'px)'; if (!open) row.classList.toggle('armed', dx < -90);
    }, { passive: false });
    row.addEventListener('touchend', function () {
      if (x0 == null) return; x0 = null; if (mode !== 'x') return;
      if (open) { base = dx < (base ? -120 : -50) ? -160 : 0; if (base) { inner.style.transition = 'transform .18s'; inner.style.transform = 'translateX(-160px)'; } else reset(); return; } // v0.5-18: Move and Delete stay open
      if (dx < -90) {
        var p = row.getAttribute('data-swdel'), i = p.indexOf('|'), kind = p.slice(0, i), key = p.slice(i + 1);
        inner.style.transition = 'transform .18s'; inner.style.transform = 'translateX(-100%)';
        setTimeout(function () { var r = SWDEL[kind](key, reset); if (r) reset(); }, 160);
      } else reset();
    });
    row.addEventListener('click', function (e) { if (base && inner.contains(e.target)) { e.preventDefault(); e.stopPropagation(); base = 0; mode = null; reset(); return; } if (mode === 'x' && inner.contains(e.target)) { e.preventDefault(); e.stopPropagation(); mode = null; } }, true);
  });
}

/* v0.4-07: press and hold (data-hold) */
(function () {
  var t = null, el = null, sx = 0, sy = 0;
  function clear() { if (t) clearTimeout(t); t = null; el = null; }
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest && e.target.closest('[data-hold]'); if (!h) return;
    el = h; sx = e.clientX; sy = e.clientY;
    t = setTimeout(function () { var a = el && el.getAttribute('data-hold'), k = el && el.getAttribute('data-k'); clear(); if (A[a]) { UI.held = true; if (navigator.vibrate) navigator.vibrate(15); A[a](k); setTimeout(function () { UI.held = false; }, 600); } }, 550);
  });
  document.addEventListener('pointermove', function (e) { if (t && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) clear(); });
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { if (t) clear(); }, true); });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-hold]')) e.preventDefault(); });
})();
/* ---------- event delegation ---------- */
document.addEventListener('click', function (e) { if (UI.held && e.target.closest && e.target.closest('a[data-hold]')) { UI.held = false; e.preventDefault(); e.stopPropagation(); } }, true); // a long press pins, it doesn't open
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]');
  if (!el) return;
  var act = el.getAttribute('data-act');
  if (/^close(Sheet|Amount|Scanner|Dyn)$/.test(act) && e.target.closest('[data-stop]') && el.hasAttribute('class') && el.classList.contains('sheet-back')) return;
  if (A[act]) { e.preventDefault(); A[act](el.getAttribute('data-k'), el); }
});
/* v0.3-08/27/34: live, finger-following swipe on the Trends, Exercise and Vice calendars */
(function () {
  var c = null, slide = null, sx = 0, sy = 0, dx = 0, mode = null;
  document.addEventListener('touchstart', function (e) {
    c = e.target.closest && e.target.closest('[data-calswipe]'); mode = null; dx = 0;
    if (!c || e.target.closest('button:not(.hcbtn)')) { c = null; return; }
    slide = c.querySelector('.calslide'); sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!c || !slide) return;
    var x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy;
    if (!mode) { if (Math.abs(x) < 8 && Math.abs(y) < 8) return; mode = Math.abs(x) > Math.abs(y) ? 'x' : 'y'; }
    if (mode !== 'x') return;
    e.preventDefault();
    dx = x; if (dx < 0 && c.getAttribute('data-cannext') !== '1') dx = dx / 4; // resist past today
    slide.style.transition = 'none'; slide.style.transform = 'translateX(' + dx + 'px)'; slide.style.opacity = String(1 - Math.min(Math.abs(dx) / 600, 0.4));
  }, { passive: false });
  document.addEventListener('touchend', function () {
    if (!c || !slide || mode !== 'x') { c = null; return; }
    var which = c.getAttribute('data-calswipe'), canNext = c.getAttribute('data-cannext') === '1', w = c.offsetWidth, el = slide;
    var go_ = dx > 60 ? 'prev' : (dx < -60 && canNext) ? 'next' : null;
    el.style.transition = 'transform .18s ease-out, opacity .18s';
    if (!go_) { el.style.transform = ''; el.style.opacity = ''; c = null; return; }
    el.style.transform = 'translateX(' + (go_ === 'prev' ? w : -w) + 'px)'; el.style.opacity = '0';
    c = null;
    setTimeout(function () {
      if (which === 'tr') { if (go_ === 'prev') A.trPrev(); else A.trNext(); }
      else { if (go_ === 'prev') A.calPrev(which); else A.calNext(which); }
      var ns = document.querySelector('[data-calswipe="' + which + '"] .calslide'); if (!ns) return;
      ns.style.transition = 'none'; ns.style.transform = 'translateX(' + (go_ === 'prev' ? -w * 0.5 : w * 0.5) + 'px)'; ns.style.opacity = '0';
      void ns.offsetWidth; ns.style.transition = 'transform .2s ease-out, opacity .2s'; ns.style.transform = ''; ns.style.opacity = '';
    }, 170);
  }, { passive: true });
})();

/* v0.3-06: drag a sheet down to close it; it follows the finger */
(function () {
  var sh = null, sy = 0, dy = 0, dragging = false, t0 = 0;
  document.addEventListener('touchstart', function (e) {
    var s = e.target.closest && e.target.closest('.sheet'); sh = null; dragging = false; dy = 0;
    if (!s || e.target.closest('input,textarea,select,[data-swdel]')) return;
    var top = s.getBoundingClientRect().top, y = e.touches[0].clientY;
    if (s.scrollTop > 0 && y - top > 64) return; // let a scrolled sheet scroll; the grab area always drags
    sh = s; sy = y; t0 = Date.now();
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!sh) return;
    var d = e.touches[0].clientY - sy;
    if (!dragging) { if (d < 6) { if (d < -6) sh = null; return; } if (sh.scrollTop > 0 && sy - sh.getBoundingClientRect().top > 64) { sh = null; return; } dragging = true; }
    e.preventDefault(); dy = Math.max(0, d);
    sh.style.animation = 'none'; sh.style.transition = 'none'; sh.style.transform = 'translateY(' + dy + 'px)';
    var back = sh.parentNode; if (back) back.style.background = 'rgba(17,17,19,' + (0.45 * Math.max(0, 1 - dy / sh.offsetHeight)).toFixed(3) + ')';
  }, { passive: false });
  document.addEventListener('touchend', function () {
    if (!sh || !dragging) { sh = null; return; }
    var s = sh, back = s.parentNode, fast = dy / Math.max(1, Date.now() - t0) > 0.6; sh = null; dragging = false;
    s.style.transition = 'transform .2s ease-out';
    if (dy > Math.min(140, s.offsetHeight * 0.3) || (fast && dy > 40)) {
      s.style.transform = 'translateY(100%)'; if (back) { back.style.transition = 'background .2s'; back.style.background = 'rgba(17,17,19,0)'; }
      setTimeout(function () {
        if (back && back.id === 'dsheet') { UI.sheet = null; drawSheet(); return; }
        if (back && back.id === 'amount') { UI.amount = null; renderSheet(); return; }
        if (back && back.id === 'scanner') { closeScanner(); return; }
        UI.sheetClosed = true; go(sheetDest());
      }, 190);
    } else { s.style.transform = ''; if (back) back.style.background = ''; }
  }, { passive: true });
})();

/* v0.3-33: press and hold an exercise, then drag to reorder */
(function () {
  var card = null, timer = null, sy = 0, base = 0, on = false;
  function cancel() { clearTimeout(timer); timer = null; }
  document.addEventListener('touchstart', function (e) {
    var c = e.target.closest && e.target.closest('.excard'); cancel(); on = false; card = null;
    if (!c || e.target.closest('input,button,form,[data-swipe]')) return;
    card = c; sy = e.touches[0].clientY;
    timer = setTimeout(function () { on = true; base = card.offsetTop; card.classList.add('lifted'); if (navigator.vibrate) navigator.vibrate(15); }, 420);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!card) return;
    var y = e.touches[0].clientY;
    if (!on) { if (Math.abs(y - sy) > 8) { cancel(); card = null; } return; }
    e.preventDefault();
    var prev = card.previousElementSibling, next = card.nextElementSibling;
    if (prev && prev.classList.contains('excard') && y < prev.getBoundingClientRect().top + prev.offsetHeight / 2) card.parentNode.insertBefore(card, prev);
    else if (next && next.classList.contains('excard') && y > next.getBoundingClientRect().top + next.offsetHeight / 2) card.parentNode.insertBefore(next, card);
    var shift = card.offsetTop - base; base = card.offsetTop; sy += shift;
    card.style.transform = 'translateY(' + (y - sy) + 'px)';
  }, { passive: false });
  document.addEventListener('touchend', function () {
    cancel(); if (!card) return;
    var c = card; card = null; if (!on) return; on = false;
    c.classList.remove('lifted'); c.style.transform = '';
    var order = Array.prototype.map.call(document.querySelectorAll('.excard'), function (x) { return +x.getAttribute('data-ei'); });
    if (S.active && order.some(function (v, i) { return v !== i; })) { var ex = S.active.ex; S.active.ex = order.map(function (i) { return ex[i]; }); save(); }
    rerender();
  }, { passive: true });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.excard')) e.preventDefault(); });
})();
document.addEventListener('input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (k && IN[k] && e.target.type !== 'file') IN[k](e.target); });
document.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (k && IN[k] && e.target.type === 'file') IN[k](e.target); });
document.addEventListener('submit', function (e) { var f = e.target.getAttribute('data-form'); if (f && F[f]) { e.preventDefault(); F[f](e.target); } });

/* ---------- Apple Health sync via Shortcut URL ---------- */
function handleSync() {
  var qs = new URLSearchParams(location.search);
  if (!qs.has('sync')) return;
  var k = qs.get('date') || todayKey(), d = day(k), got = [];
  var steps = qs.get('steps');
  if (steps != null && steps !== '' && !isNaN(parseFloat(steps))) { d.steps = Math.round(parseFloat(steps)); got.push(comma(d.steps) + ' steps'); }
  var min = null;
  if (qs.get('sleep_min')) min = parseDuration(qs.get('sleep_min'), 'min');
  else if (qs.get('sleep_h')) min = parseDuration(qs.get('sleep_h'), 'h');
  else if (qs.get('sleep_s')) min = parseDuration(qs.get('sleep_s'), 's');
  else if (qs.get('sleep')) min = parseDuration(qs.get('sleep'), 'auto');
  if (min != null && min > 0 && S.settings.sleepSrc === 'health') { // v0.4-15: sleep from the shortcut only in Apple Health mode
    d.sleep = Object.assign(d.sleep || {}, { min: Math.round(min) });
    ['bed', 'wake'].forEach(function (x) { var v = qs.get(x); if (v) d.sleep[x] = parseClock(v); });
    ['deep', 'rem', 'light', 'awake'].forEach(function (x) { var v = qs.get(x); if (v) d.sleep[x] = parseDuration(v, 'min'); });
    got.push(fmtDur(d.sleep.min) + ' sleep');
  }
  S.lastSync = Date.now(); save();
  history.replaceState(null, '', location.pathname + location.hash);
  setTimeout(function () { toast(got.length ? 'Synced from Apple Health · ' + got.join(' · ') : 'Shortcut ran, but no numbers came through. Check the link in the shortcut.'); }, 300);
}
function parseDuration(v, unit) {
  v = String(v).trim();
  var hm = v.match(/(\d+)\s*h(?:r|rs|ours?)?\s*(\d+)?\s*m?/i);
  if (hm) return +hm[1] * 60 + (+hm[2] || 0);
  var cl = v.match(/^(\d+):(\d{2})(?::(\d{2}))?$/);
  if (cl) return +cl[1] * 60 + +cl[2] + (+cl[3] || 0) / 60;
  var x = parseFloat(v.replace(/,/g, '')); if (isNaN(x)) return null;
  if (unit === 'h') return x * 60;
  if (unit === 's') return x / 60;
  if (unit === 'auto') return x < 24 ? x * 60 : (x > 2000 ? x / 60 : x);
  return x > 2000 ? x / 60 : x; // a big "minutes" number is almost surely seconds
}
function parseClock(v) {
  var d = new Date(v); if (!isNaN(d)) return pad(d.getHours()) + ':' + pad(d.getMinutes());
  var m = String(v).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i); if (!m) return null;
  var h = +m[1]; if (m[3]) { h = h % 12 + (/pm/i.test(m[3]) ? 12 : 0); } return pad(h) + ':' + m[2];
}

/* ---------- boot ---------- */
load();
handleSync();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
var placeY = restorePlace();
route = parseHash();
render();
if (placeY) { window.scrollTo(0, placeY); requestAnimationFrame(function () { window.scrollTo(0, placeY); }); }
document.addEventListener('visibilitychange', function () { if (document.hidden) keepPlace(); else { load(); if (!document.activeElement || document.activeElement === document.body) rerender(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
window.__habits = { get state() { return S; } };
})();
