'use strict';
/* Mel Reads — the number pad. In Count with Sparkle she types each answer instead of picking one of four,
   so a lucky tap can't pass for knowing it, and she has to make the number herself (14, not 41).
   Keys follow the three-stage tap rule: taps 1–2 pop, 3–5 wobble with a rising note, 6+ float the digit up. */

const PAD_MAX = 2; // digits; every answer is 0–99
function padKey(d) { return `<button class="opt pk" data-act="padKey" data-arg="${d}">${d}</button>`; }
function padView(it) {
  const t = it.typed || '';
  return `${missBanner(it)}<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(padKey).join('')}
    <button class="opt pk pk-del" data-act="padKey" data-arg="del" aria-label="Rub out">⌫</button>${padKey(0)}
    <button class="opt pk pk-ok ${t ? '' : 'off'}" data-act="padKey" data-arg="ok" aria-label="Check my answer">✓</button></div>`;
}
/* The answer box, for screens that have no "?" of their own. */
function padSlot(it) {
  if (it.done) return `<div class="nslot pad-slot got">${it.answer}</div>${padTried(it)}`;
  return `<div class="nslot pad-slot ${it.typed ? 'typed' : ''}">${it.typed || '?'}</div>${padTried(it)}`;
}
/* After a miss: a big, friendly "not yet" strip right above the keys, so she can't miss it.
   It grows with each try (try again → look at the picture → here's how), matching the help ladder. */
function missBanner(it) {
  if (it.msg !== 'bad' || it.done || it.check) return '';
  const step = it.reveal ? 3 : (it.show || it.dots) ? 2 : 1;
  const face = ['🤔', '👀', '💡'][step - 1];
  const text = ['Not yet! Try again', 'Look at the picture!', 'Here is how. Now you type it!'][step - 1];
  return `<div class="miss-banner s${step}" role="status"><span class="mb-face">${face}</span><span class="mb-text">${text}</span><span class="mb-dots">${[1, 2, 3].map(k => `<i class="${k <= step ? 'on' : ''}"></i>`).join('')}</span></div>`;
}
/* The wrong number appears in the answer box, big and crossed out, wobbles, then the box clears for another go. */
function padOops(n) {
  const slot = document.querySelector('.pad-slot'); const card = document.querySelector('.math-card');
  if (card) replay(card, 'miss-flash', 700);
  if (!slot || n === undefined || isNaN(n)) return;
  const it = cur(); slot.textContent = n; slot.classList.remove('typed'); slot.classList.add('oops');
  setTimeout(() => { if (cur() === it && !it.done && !it.typed && slot.isConnected) { slot.classList.remove('oops'); slot.textContent = '?'; } }, 1400);
}
/* A right answer: the card glows green and the answer box pops with a tick. */
function padWin() { const card = document.querySelector('.math-card'); if (card) replay(card, 'win', 1000); }
/* Numbers she already tried, crossed out, so she doesn't type the same one again. */
function padTried(it) { return it.wrong && it.wrong.length && !it.done ? `<div class="pad-tried"><span class="pt-lbl">Tried</span>${it.wrong.map(w => `<s>${w}</s>`).join('')}</div>` : ''; }

if (typeof A !== 'undefined') A.padKey = (k, el) => {
  const it = cur(); if (!it || it.done || (it.type !== 'math' && it.type !== 'num')) return;
  const t = it.typed || '';
  if (k === 'ok') {
    if (!t) { replay(el, 'wobble-once', 600); return; }
    it.typed = ''; const slot = document.querySelector('.pad-slot');
    return it.type === 'math' ? mathAnswer(Number(t), slot) : numAnswer(Number(t), slot);
  }
  const stage = tapStage('pad:' + k); haptic('light');
  if (k === 'del') { it.typed = t.slice(0, -1); tone([440, 330], 0.06); }
  else { it.typed = (t.length >= PAD_MAX ? '' : t === '0' ? '' : t) + k; tone([392 + Number(k) * 40 + stage * 60], 0.07); }
  render();
  const key = document.querySelector(`[data-act="padKey"][data-arg="${k}"]`); const slot = document.querySelector('.pad-slot');
  if (key) replay(key, stage === 0 ? 'pop-once' : stage === 1 ? 'wobble-once' : 'jelly', 800);
  if (slot && k !== 'del') replay(slot, 'pop-once', 500);
  if (stage === 2 && key && k !== 'del') floatUp(key, [k === 'del' ? '✨' : String(k), '✨'], 3);
};
