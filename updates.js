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
// === PART 3 (FINAL 1/1): Manual/Worker Machine Trigger, Green Glow & Critic Bubble ===
const baseU = updateAll, baseD = drawAll, origReset = resetGame, ev = { c: null, d: null, t: 240 }, activeBrew = { pizza: 0, coffee: 0, ice: 0, juice: 0 };
resetGame = () => { localStorage.removeItem('pizzeriaSoldCounts'); localStorage.removeItem('pizzeriaStars'); origReset(); };
canvas.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * 1040 / r.width, y = (e.clientY - r.top) * 620 / r.height; ['pizza','coffee','ice','juice'].forEach(k => { if (Math.hypot(x - stations[k].x, y - stations[k].y) < 48 && activeBrew[k] <= 0 && stations[k].stock < 3) { activeBrew[k] = 60; player.tx = stations[k].x + 38; player.ty = stations[k].y; playSound(620, 'sine', 0.1); } }); });
updateAll = () => { const prevTimers = { pizza: stations.pizza.timer, coffee: stations.coffee.timer, ice: stations.ice.timer, juice: stations.juice.timer }; baseU(); ['pizza','coffee','ice','juice'].forEach(k => { if (activeBrew[k] > 0) { activeBrew[k]--; stations[k].timer = Math.max(1, 100 - activeBrew[k]); if (activeBrew[k] === 0) { stations[k].stock++; stations[k].timer = 0; playSound(820, 'triangle', 0.12); } } else { stations[k].timer = 0; } }); tables.forEach(t => { if (t.guest?.state === 'eating' && !t.guest._ok) { t.guest._ok = 1; gameExt.sold[t.guest.order]++; saveGameExt(); } }); if (--ev.t <= 0 && !ev.c && !ev.d) { ev.t = 650; const orders = ['pizza']; if (save.builtCoffee) orders.push('coffee'); if (save.builtIce) orders.push('ice'); if (save.builtJuice) orders.push('juice'); const ord = orders[Math.floor(Math.random() * orders.length)]; Math.random() < 0.5 ? ev.c = { o: ord, x: 495, y: 245, tm: 1500 } : ev.d = { o: ord, x: 495, y: 155, tm: 1300 }; } const allNeeds = [...tables.filter(t => t.guest?.state === 'waiting').map(t => ({ o: t.guest.order, x: t.x, y: t.y, isEv: false })), ...(ev.c ? [{ o: ev.c.o, x: ev.c.x, y: ev.c.y, isEv: 'c' }] : []), ...(ev.d ? [{ o: ev.d.o, x: ev.d.x, y: ev.d.y, isEv: 'd' }] : [])]; ['pizza','coffee','ice','juice'].forEach(k => { const w = workers[k === 'pizza' ? (save.hiredTutu ? 'tutu' : (save.hiredHunter ? 'hunter' : '')) : k]; if (!w || (k !== 'pizza' && !save['hired' + k[0].toUpperCase() + k.slice(1)])) return; const need = allNeeds.find(n => n.o === k); if (!need) return; if (!w.stack.includes(k) && stations[k].stock <= 0 && activeBrew[k] <= 0) { w.x += Math.sign(stations[k].x + 36 - w.x) * 2.5; w.y += Math.sign(stations[k].y - w.y) * 2.5; if (Math.hypot(w.x - (stations[k].x + 36), w.y - stations[k].y) < 18) { activeBrew[k] = 60; playSound(620, 'sine', 0.1); } } else if (w.stack.includes(k) && need.isEv) { w.x += Math.sign(need.x - w.x) * 2.6; w.y += Math.sign(need.y - w.y) * 2.6; } }); [ev.c, ev.d].forEach((it, i) => { if (!it) return; it.tm--; const w = workers[it.o === 'pizza' ? (save.hiredTutu ? 'tutu' : 'hunter') : it.o]; const ok = [player, w].find(c => c?.stack?.includes(it.o) && Math.hypot(c.x - it.x, c.y - it.y) < 68); if (ok) { ok.stack.splice(ok.stack.indexOf(it.o), 1); gameExt.sold[it.o]++; saveGameExt(); if (i === 0) { gameExt.stars = Math.min(5, +(gameExt.stars + 0.5).toFixed(1)); save.coins += Math.round(25 * gameExt.stars); addFloat(it.x, it.y - 45, `⭐ ${gameExt.stars} Sterne!`, '#ffd600'); ev.c = null; } else { const pay = Math.round(CONFIG.prices[it.o] * 1.8); save.coins += pay; addFloat(it.x, it.y - 45, `🛵 +${pay}€`, '#00e676'); ev.d = null; } persist(); } else if (it.tm <= 0) { if (i === 0) ev.c = null; else ev.d = null; } }); };
drawAll = () => { baseD(); ['pizza','coffee','ice','juice'].forEach(k => { if (activeBrew[k] > 0) { ctx.save(); ctx.strokeStyle = '#00e676'; ctx.lineWidth = 4; ctx.shadowColor = '#00e676'; ctx.shadowBlur = 14; ctx.strokeRect(stations[k].x - 28, stations[k].y - 28, 56, 56); ctx.restore(); } }); ctx.fillStyle = '#4e342e'; ctx.fillRect(460, 18, 155, 58); ctx.fillStyle = '#263238'; ctx.fillRect(12, 54, 210, 26); ctx.strokeStyle = '#ffa000'; ctx.strokeRect(12, 54, 210, 26); ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillText(`🍕${gameExt.sold.pizza} ☕${gameExt.sold.coffee} 🍦${gameExt.sold.ice} 🍹${gameExt.sold.juice}`, 117, 71); const ic = { pizza: '🍕', coffee: '☕', ice: '🍦', juice: '🍹' }; if (ev.c) { drawCharacter({ x: ev.c.x, y: ev.c.y, walk: 0, stack: null, species: 'human', shirt: '#212121', skin: '#ffe0b2', hair: '#9e9e9e', isVip: true, hasGlasses: true, mood: '🧐' }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ev.c.x, ev.c.y - 62, 16, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffd600'; ctx.lineWidth = 2; ctx.stroke(); ctx.font = '19px Arial'; ctx.fillText(ic[ev.c.o], ev.c.x, ev.c.y - 55); ctx.fillStyle = '#ffd600'; ctx.fillRect(ev.c.x - 18, ev.c.y - 42, 36 * (ev.c.tm / 1500), 4); } if (ev.d) { ctx.font = '25px Arial'; ctx.fillText(`🛵${ic[ev.d.o]}`, ev.d.x, ev.d.y); ctx.fillStyle = '#00e5ff'; ctx.fillRect(ev.d.x - 18, ev.d.y - 24, 36 * (ev.d.tm / 1300), 4); } };
setInterval(() => { ['mCoins','mPts','mStars'].forEach((id,i) => { const el = document.getElementById(id); if (el) el.innerText = [save.coins, save.points, gameExt.stars.toFixed(1)][i]; }); }, 200);
