// === PART 1: Responsive Fullscreen, Trash Move, Rebalance & Live Counter ===
(function partOneCore() {
  stations.trash = { x: 165, y: 585 };
  CONFIG.prices = { pizza: 14, coffee: 10, ice: 12, juice: 16 };
  window.gameExt = {
    stars: parseFloat(localStorage.getItem('pizzeriaStars')) || 1.0,
    sold: JSON.parse(localStorage.getItem('pizzeriaSoldCounts')) || { pizza: 0, coffee: 0, ice: 0, juice: 0 },
    decor: JSON.parse(localStorage.getItem('pizzeriaDecor')) || { jukebox: false, goldCat: false, plants: false },
    achievements: JSON.parse(localStorage.getItem('pizzeriaAchieve')) || {},
    heat: { pizza: 0, coffee: 0, ice: 0, juice: 0 },
    broken: { pizza: false, coffee: false, ice: false, juice: false },
    staffBoost: 0,
    tapRing: { x: 0, y: 0, alpha: 0 }
  };
  window.saveGameExt = () => {
    localStorage.setItem('pizzeriaStars', window.gameExt.stars.toFixed(1));
    localStorage.setItem('pizzeriaSoldCounts', JSON.stringify(window.gameExt.sold));
    localStorage.setItem('pizzeriaDecor', JSON.stringify(window.gameExt.decor));
    localStorage.setItem('pizzeriaAchieve', JSON.stringify(window.gameExt.achievements));
  };
})();
// === PART 2: Fullscreen UI, Smart Tap, Repair & Staff Boost ===
(function partTwoUiAndTap() {
  const css = document.createElement('style');
  css.textContent = `
    html,body{margin:0!important;padding:0!important;width:100vw!important;height:100dvh!important;overflow:hidden!important;background:#120b07!important}
    .game-wrapper{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;border:none!important;border-radius:0!important;display:flex;justify-content:center;align-items:center}
    canvas{width:100vw!important;height:100dvh!important;max-height:100dvh!important;object-fit:contain!important;display:block}
    body.mode-handy canvas{object-fit:fill!important}
    .hud-drawer{max-height:calc(100dvh - 65px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;z-index:10005!important}
    .menu-toggle-btn{z-index:10006!important}
    .mini-top-hud{position:fixed;top:8px;left:185px;z-index:10004;display:flex;gap:5px;flex-wrap:wrap;pointer-events:none}
    .mini-pill{background:rgba(30,22,18,.88);border:1.5px solid #ffa000;color:#fff;padding:4px 8px;border-radius:10px;font-weight:bold;font-size:.76rem}
    .mode-row{display:flex;gap:4px;width:100%;margin-top:4px}
    .mode-row button{flex:1;background:#3e2723;color:#ffd54f;border:1.5px solid #ffa000;padding:6px;border-radius:8px;font-weight:bold;font-size:.78rem;cursor:pointer}
    .mode-row button.active-mode{background:#ff6f00;color:#fff}
  `;
  document.head.appendChild(css);
  const topHud = document.createElement('div');
  topHud.className = 'mini-top-hud';
  topHud.innerHTML = `<div class="mini-pill">💵 <span id="mCoins">60</span>€</div><div class="mini-pill" style="color:#ffd54f">🏆 <span id="mPts">0</span></div><div class="mini-pill" style="color:#80e27e">⭐ <span id="mStars">1.0</span></div><div class="mini-pill" id="mQuest" style="color:#80d8ff">🎯 Bereit</div>`;
  document.body.appendChild(topHud);
  const btns = document.querySelector('.hud-btns');
  if (btns) {
    const r = document.createElement('div');
    r.className = 'mode-row';
    r.innerHTML = `<button id="bPC" class="active-mode">🖥️ Standard</button><button id="bMob">📱 Vollbild-Fit</button><button id="bMax">⛶ Max</button>`;
    btns.appendChild(r);
    const applyMode = m => {
      document.body.classList.toggle('mode-handy', m === 'handy');
      document.getElementById('bPC').classList.toggle('active-mode', m === 'pc');
      document.getElementById('bMob').classList.toggle('active-mode', m === 'handy');
      localStorage.setItem('pizzeriaViewMode', m);
    };
    document.getElementById('bPC').onclick = () => applyMode('pc');
    document.getElementById('bMob').onclick = () => applyMode('handy');
    document.getElementById('bMax').onclick = () => {
      const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req && !document.fullscreenElement && !document.webkitFullscreenElement) req.call(el).catch(() => {});
      else if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    };
    const isMob = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (localStorage.getItem('pizzeriaViewMode') === 'handy' || (!localStorage.getItem('pizzeriaViewMode') && isMob)) applyMode('handy');
  }
})();
// === PART 3: All-Guest Workers, Combo Orders & Smart Tap ===
window.extEvents = { critic: null, delivery: null };
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * (1040 / r.width), y = (e.clientY - r.top) * (620 / r.height);
  Object.entries(stations).forEach(([k, s]) => { if (Math.hypot(x - s.x, y - s.y) < 48) { window.gameExt.broken[k] = false; player.tx = s.x + 36; player.ty = s.y; } });
  window.gameExt.tapRing = { x: player.tx, y: player.ty, alpha: 1 };
});
const baseU = updateAll, baseD = drawAll, origReset = resetGame, ev = { c: null, d: null, t: 250 };
resetGame = () => { localStorage.removeItem('pizzeriaSoldCounts'); localStorage.removeItem('pizzeriaStars'); origReset(); };
canvas.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * 1040 / r.width, y = (e.clientY - r.top) * 620 / r.height; ['pizza','coffee','ice','juice'].forEach(k => { if (Math.hypot(x - stations[k].x, y - stations[k].y) < 48 && stations[k].timer <= 0) stations[k].timer = 1; }); });
updateAll = () => { baseU(); tables.forEach(t => { if (t.guest?.state === 'waiting') { const w = workers[t.guest.order === 'pizza' ? (save.hiredTutu ? 'tutu' : 'hunter') : t.guest.order]; if (w && stations[t.guest.order].timer <= 0 && stations[t.guest.order].stock <= 0) stations[t.guest.order].timer = 1; } if (t.guest?.state === 'eating' && !t.guest._ok) { t.guest._ok = 1; gameExt.sold[t.guest.order]++; saveGameExt(); } }); if (--ev.t <= 0 && !ev.c && !ev.d) { ev.t = 700; Math.random() < 0.5 ? ev.c = { o: 'pizza', x: 495, y: 245, tm: 1400 } : ev.d = { o: 'pizza', x: 495, y: 155, tm: 1200 }; } [ev.c, ev.d].forEach((it, i) => { if (!it) return; it.tm--; const w = workers[it.o === 'pizza' ? (save.hiredTutu ? 'tutu' : 'hunter') : it.o]; if (w) { if (stations[it.o].timer <= 0 && stations[it.o].stock <= 0) stations[it.o].timer = 1; if (w.stack.includes(it.o)) { w.x += Math.sign(it.x - w.x) * 2.5; w.y += Math.sign(it.y - w.y) * 2.5; } } const ok = [player, w].find(c => c?.stack?.includes(it.o) && Math.hypot(c.x - it.x, c.y - it.y) < 70); if (ok) { ok.stack.splice(ok.stack.indexOf(it.o), 1); gameExt.sold[it.o]++; saveGameExt(); save.coins += 25; if (i === 0) ev.c = null; else ev.d = null; persist(); } else if (it.tm <= 0) { if (i === 0) ev.c = null; else ev.d = null; } }); };
drawAll = () => { baseD(); ctx.fillStyle = '#4e342e'; ctx.fillRect(460, 18, 155, 58); ctx.fillStyle = '#263238'; ctx.fillRect(12, 54, 210, 26); ctx.fillStyle = '#fff'; ctx.fillText(`🍕${gameExt.sold.pizza} ☕${gameExt.sold.coffee} 🍦${gameExt.sold.ice} 🍹${gameExt.sold.juice}`, 117, 71); if (ev.c) { drawCharacter({ x: ev.c.x, y: ev.c.y, walk: 0, stack: null, species: 'human', shirt: '#212121', skin: '#ffe0b2', hair: '#9e9e9e', isVip: true, hasGlasses: true, mood: '🧐' }); ctx.font = '20px Arial'; ctx.fillText(ev.c.o === 'pizza' ? '🍕' : '☕', ev.c.x, ev.c.y - 58); } if (ev.d) { ctx.font = '24px Arial'; ctx.fillText('🛵🍕', ev.d.x, ev.d.y); } };
setInterval(() => { ['mCoins','mPts','mStars'].forEach((id,i) => { const el = document.getElementById(id); if (el) el.innerText = [save.coins, save.points, gameExt.stars.toFixed(1)][i]; }); }, 200);
