'use strict';
/* Mel Reads — the starting check for Count with Sparkle (like a placement test).
   The first time she opens counting (and whenever a grown-up asks for it), Sparkle asks a few questions from
   each family in order: numbers after 10 first, then the addition families. Each family gets up to 4 questions,
   asked cold with no 💡 and no help ladder, so it measures what she knows today:
     3 right → the family is passed and she starts past it;  2 misses → the family is where she starts.
   The numbers and the adding are checked separately, and each stops at the first family she hasn't got yet,
   so a child who is just starting answers only a handful of questions.
   Passed families are seeded at box 2 (past the picture stage) and still come back for spaced review,
   so a lucky guess is caught within days. Misses are seeded at box 0 and are taught first. */

const CHECK_PROBES = 4, CHECK_PASS = 3, CHECK_FAIL = 2, CHECK_MAX = 32;
let CK = null; // this check's progress: { track, stage, right, miss, probes, res }

function checkNeeded() {
  const m = mathState();
  return !m.placed && !Object.keys(m.facts).length && !Object.keys(numState().items).length;
}
/* Up to 4 questions from one family, each a different kind where the family has several. */
function checkProbes(track, stage) {
  if (track === 'num') {
    // One of each kind first (pictures first, building last, as in practice), each with a different number.
    const order = { see: 0, more: 1, next: 1, before: 1, hear: 2, make: 3 };
    const bySkill = {}; shuffle(NUM_LEVELS[stage].keys).forEach(k => { const s = k.split(':')[0]; (bySkill[s] = bySkill[s] || []).push(k); });
    const skills = Object.keys(bySkill).sort((p, q) => order[p] - order[q]);
    const out = [], used = new Set();
    for (let r = 0; out.length < CHECK_PROBES && r < 3; r++) skills.forEach(s => {
      const k = out.length < CHECK_PROBES && bySkill[s].find(k => !out.includes(k) && !used.has(k.split(':')[1]));
      if (k) { out.push(k); used.add(k.split(':')[1]); }
    });
    return out.map(k => numItem(k, { check: true, cold: true }));
  }
  const fs = levelFacts(stage).filter(f => f !== '0+0');
  return shuffle(fs).slice(0, CHECK_PROBES).map(f => mathItem(f, { check: true, cold: true, dots: false }));
}
function buildCheck() {
  CK = { track: 'num', stage: 0, right: 0, miss: 0, n: 0, res: { num: [], math: [] }, seen: [] };
  return [{ type: 'section', key: 'mcheck' }, ...checkProbes('num', 0)];
}
/* Called after every answer in the check. Ends the family once it's passed or missed, then queues the next one. */
function checkAnswer(it, ok, n, rect) {
  it.done = true; it.msg = 'check'; it.ok = ok; it.said = n; CK.n++;
  const ms = Math.max(0, Date.now() - (it.t0 || Date.now()));
  CK.seen.push({ track: CK.track, stage: CK.stage, k: it.k || it.f, ok, n, ms });
  if (ok) { CK.right++; S.right++; S.treats = (S.treats || 0) + 1; chime(); haptic('success'); }
  else { CK.miss++; tone([392, 440], 0.09); haptic('light'); }
  S.total++;
  // Clear right or wrong, then straight on: a miss shows the right answer but gets no hints or second try.
  const lines = ok ? [NUM_LINES.praise[rnd(NUM_LINES.praise.length)]] : [MATH_LINES.check.miss, String(it.answer)];
  S.bubble = ok ? lines[0] : `${MATH_LINES.check.miss} ${it.answer}.`;
    const pass = CK.right >= CHECK_PASS, fail = CK.miss >= CHECK_FAIL;
  if (pass || fail || !S.items.slice(S.i + 1).length) {
    CK.res[CK.track].push({ stage: CK.stage, pass: pass && !fail });
    // Drop this family's unasked questions, then move on.
    S.items = S.items.slice(0, S.i + 1);
    let next = null;
    if (pass && !fail && CK.track === 'num' && CK.stage + 1 < NUM_LEVELS.length) next = ['num', CK.stage + 1];
    else if (CK.track === 'num') next = ['math', 0];
    else if (pass && !fail && CK.stage + 1 < MATH_LEVELS.length) next = ['math', CK.stage + 1];
    if (next && CK.n < CHECK_MAX) { CK.track = next[0]; CK.stage = next[1]; CK.right = 0; CK.miss = 0; checkProbes(...next).forEach(x => S.items.push(x)); }
  }
  render(); if (ok && rect) burst(rect, 10);
  sparkleSays(lines);
}

/* Turns the answers into a starting point: passed families are seeded as learned, misses as "teach first". */
function checkEnd() {
  const t = today(); const m = mathState(); const s = numState(); const at = new Date().toISOString();
  const firstFail = track => { const r = CK.res[track]; const f = r.find(x => !x.pass); return f ? f.stage : r.length ? r[r.length - 1].stage + 1 : 0; };
  const numLvl = Math.min(firstFail('num'), NUM_LEVELS.length), mathLvl = Math.min(firstFail('math'), MATH_LEVELS.length);
  const seed = (rec, b, k) => Object.assign(rec, { b, due: addDays(t, b ? 1 + (k % 3) : 0), last: b ? t : null, days: b ? 1 : 0, placed: true });
  // Numbers: every check in a passed family starts at box 2; a family she hasn't got yet starts fresh.
  for (let i = 0; i < numLvl; i++) NUM_LEVELS[i].keys.forEach((k, j) => { const x = numTouch(k); if ((x.b || 0) < 2) seed(x, 2, j); });
  for (let i = 0; i < mathLvl; i++) levelFacts(i).forEach((f, j) => { let x = m.facts[f]; if (!x) x = m.facts[f] = { b: 0, ok: 0, miss: 0, ms: [], at }; if ((x.b || 0) < 2) seed(x, 2, j); });
  // Misses in the family where she starts are taught first (box 0, due today).
  CK.seen.filter(x => !x.ok).forEach(x => {
    const rec = x.track === 'num' ? numTouch(x.k) : (m.facts[x.k] = m.facts[x.k] || { b: 0, ok: 0, miss: 0, ms: [], at });
    rec.miss = (rec.miss || 0) + 1; seed(rec, 0, 0);
  });
  s.lvl = numLvl; m.lvl = mathLvl;
  m.placed = { at: t, num: numLvl, math: mathLvl, n: CK.n, right: CK.seen.filter(x => x.ok).length };
  const d = Object.assign({ n: 0, right: 0, total: 0, minutes: 0 }, m.days[t]);
  d.n++; d.right += S.right; d.total += S.total; d.minutes = Math.round((d.minutes + (Date.now() - S.started) / 60000) * 10) / 10; m.days[t] = d;
  state.history.push({ at, kind: 'mcheck', right: S.right, total: S.total, grew: [], planted: [], book: null, minutes: Math.round((Date.now() - S.started) / 6000) / 10, mood: null });
  CK = null;
  save(); fanfare();
  go('feed', { kind: 'math', treats: Math.max(1, S.treats), grew: [], planted: [], unlocked: [], setsDone: [] });
}
/* The answer card after each check question: kind words either way, no star for a miss, then Next. */
function checkFoot(it) {
  return `<div class="sheet-space"></div><div class="sheet ${it.ok ? 'ok' : 'bad'} check"><div class="msg">${sparkle(64, it.ok ? 'cheer' : 'think', 'mini')}<div class="grow">${it.ok ? '✓ ' : '✗ '}${esc(S.bubble || '')}${!it.ok && it.said !== undefined && !isNaN(it.said) ? `<div class="pad-tried"><s>${esc(String(it.said))}</s></div>` : ''}</div>${it.ok ? '<div class="star-pop">⭐</div>' : ''}</div><button class="btn ok" data-act="next">Next</button></div>`;
}
/* For grown-ups: where the check put her, and a button to run it again. */
function checkParentLine() {
  const p = mathState().placed;
  const num = p ? (p.num >= NUM_LEVELS.length ? 'past 50' : NUM_LEVELS[p.num].title) : null;
  const add = p ? (p.math >= MATH_LEVELS.length ? 'all families done' : MATH_LEVELS[p.math].title) : null;
  return `<div class="card"><div class="h2" style="font-size:17px">Starting check</div>
    <div class="small">${p ? `On ${esc(p.at)} she got ${p.right} of ${p.n} right. Numbers start at <b>${esc(num)}</b>; adding starts at <b>${esc(add)}</b>.` : 'Not done yet. It runs the first time she taps Let\'s count.'}</div>
    <div class="tiny muted">A few questions from each family, with no hints. 3 right passes a family; 2 misses is where she starts. Passed families still come back for review, so a lucky guess is caught in a few days.</div>
    <button class="btn soft" data-act="start" data-arg="mcheck">Run the check again</button></div>`;
}
