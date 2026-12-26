// === PART 1 (FIXED FOR IPHONE & MOBILE): Full View, No Cropping & iOS Fullscreen ===
(function initLayoutAndModes() {
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100vw !important;
      height: 100dvh !important;
      overflow: hidden !important;
      background: #120b07 !important;
    }
    .game-wrapper {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100dvh !important;
      max-width: none !important;
      border-radius: 0 !important;
      border: none !important;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    canvas {
      width: 100vw !important;
      height: 100dvh !important;
      max-height: 100dvh !important;
      object-fit: contain !important;
      display: block;
    }
    body.mode-handy canvas {
      object-fit: fill !important;
    }
    body.ios-fullscreen .game-wrapper {
      z-index: 9999 !important;
      height: 100vh !important;
    }
    .hud-drawer {
      max-height: calc(100dvh - 65px) !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch;
      z-index: 10005 !important;
    }
    .menu-toggle-btn {
      z-index: 10006 !important;
    }
    .mini-top-hud {
      position: fixed;
      top: 8px;
      left: 8px;
      z-index: 10004;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      pointer-events: none;
    }
    .mini-pill {
      background: rgba(30, 22, 18, 0.88);
      border: 1.5px solid #ffa000;
      color: #fff;
      padding: 4px 9px;
      border-radius: 10px;
      font-weight: bold;
      font-size: 0.78rem;
    }
    .mode-switch-row {
      display: flex;
      gap: 5px;
      width: 100%;
      margin-top: 4px;
    }
    .mode-switch-row button {
      flex: 1;
      background: #3e2723;
      color: #ffd54f;
      border: 1.5px solid #ffa000;
      padding: 7px 6px;
      border-radius: 9px;
      font-weight: bold;
      font-size: 0.8rem;
      cursor: pointer;
    }
    .mode-switch-row button.active-mode {
      background: #ff6f00;
      color: #fff;
    }
    #rotateHint {
      display: none;
      position: fixed;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(230, 81, 0, 0.94);
      color: #fff;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: bold;
      z-index: 10003;
      pointer-events: none;
    }
    @media (max-width: 768px) and (orientation: portrait) {
      #rotateHint { display: block; }
    }
  `;
  document.head.appendChild(style);

  const miniHud = document.createElement('div');
  miniHud.className = 'mini-top-hud';
  miniHud.innerHTML = `
    <div class="mini-pill">💵 <span id="miniCoins">60</span> €</div>
    <div class="mini-pill" style="color:#ffd54f;">🏆 <span id="miniPts">0</span></div>
    <div class="mini-pill" style="color:#80e27e;">⭐ <span id="miniStars">1.0</span></div>
    <div class="mini-pill" id="miniQuestPill" style="color:#80d8ff;">🎯 Bereit</div>
  `;
  document.body.appendChild(miniHud);

  const rotateHint = document.createElement('div');
  rotateHint.id = 'rotateHint';
  rotateHint.innerText = '📱 Für beste Sicht Handy drehen 🔄';
  document.body.appendChild(rotateHint);

  const hudBtns = document.querySelector('.hud-btns');
  if (hudBtns) {
    const row = document.createElement('div');
    row.className = 'mode-switch-row';
    row.innerHTML = `
      <button id="btnModePC" class="active-mode">🖥️ Standard</button>
      <button id="btnModeHandy">📱 Vollbild-Fit</button>
      <button id="btnModeFull">⛶ Max</button>
    `;
    hudBtns.appendChild(row);

    const setMode = (mode) => {
      document.body.classList.toggle('mode-handy', mode === 'handy');
      document.getElementById('btnModePC').classList.toggle('active-mode', mode === 'pc');
      document.getElementById('btnModeHandy').classList.toggle('active-mode', mode === 'handy');
      localStorage.setItem('pizzeriaViewMode', mode);
    };

    document.getElementById('btnModePC').onclick = () => setMode('pc');
    document.getElementById('btnModeHandy').onclick = () => setMode('handy');

    // زر تكبير يعمل على كل الأجهزة بما فيها iPhone Safari
    document.getElementById('btnModeFull').onclick = () => {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
        req.call(el).catch(() => document.body.classList.toggle('ios-fullscreen'));
      } else if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) exit.call(document);
      } else {
        document.body.classList.toggle('ios-fullscreen');
        window.scrollTo(0, 1);
      }
    };

    // تفعيل وضع الهاتف تلقائياً إذا كان الجهاز هاتفاً
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const savedMode = localStorage.getItem('pizzeriaViewMode');
    if (savedMode === 'handy' || (!savedMode && isMobile)) setMode('handy');
  }
})();
// === PART 2: Smart Tap Target, Staff Boost & Live Mini-HUD ===
(function initSmartTapAndBoost() {
  window.extState = {
    stars: parseFloat(localStorage.getItem('pizzeriaStars')) || 1.0,
    staffBoostTimer: 0,
    tapRing: { x: 0, y: 0, alpha: 0 }
  };

  function saveStars() {
    localStorage.setItem('pizzeriaStars', window.extState.stars.toFixed(1));
  }
  window.saveExtStars = saveStars;

  // ربط النقر الذكي على الماكينات والطاولات والعمال
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const gx = (e.clientX - r.left) * (canvas.width / r.width);
    const gy = (e.clientY - r.top) * (canvas.height / r.height);

    // 1. تشجيع الطاقم عند النقر عليهم
    const allWorkers = [
      { key: 'bubu', hired: save.hiredBubu },
      { key: 'tutu', hired: save.hiredTutu },
      { key: 'hunter', hired: save.hiredHunter },
      { key: 'coffee', hired: save.hiredCoffee },
      { key: 'ice', hired: save.hiredIce },
      { key: 'juice', hired: save.hiredJuice }
    ];
    for (const item of allWorkers) {
      if (!item.hired) continue;
      const w = workers[item.key];
      if (w && Math.hypot(gx - w.x, gy - w.y) < 36) {
        window.extState.staffBoostTimer = 600; // 10 ثوانٍ من السرعة المضاعفة
        addFloat(w.x, w.y - 45, '⚡ TEAM-TURBO (10s)!', '#ffd600');
        playSound(880, 'triangle', 0.2);
        return;
      }
    }

    // 2. توجيه ذكي تلقائي لأقرب محطة أو طاولة عند النقر عليها
    let snapped = false;
    Object.values(stations).forEach(st => {
      if (Math.hypot(gx - st.x, gy - st.y) < 48) {
        player.tx = st.x + 38;
        player.ty = st.y;
        snapped = true;
      }
    });
    tables.forEach((t, idx) => {
      if (save.tablesUnlocked[idx] && Math.hypot(gx - t.x, gy - t.y) < 46) {
        player.tx = t.x - 36;
        player.ty = t.y;
        snapped = true;
      }
    });
    if (Math.hypot(gx - cashRegister.x, gy - cashRegister.y) < 45) {
      player.tx = cashRegister.x;
      player.ty = cashRegister.y;
      snapped = true;
    }

    window.extState.tapRing = { x: player.tx, y: player.ty, alpha: 1.0 };
    if (snapped) playSound(520, 'sine', 0.06);
  });

  // تحديث الشريط العلوي المصغر وتأثير تشجيع العمال
  const origUpdateHud = window.updateHud;
  window.updateHud = function() {
    if (origUpdateHud) origUpdateHud();
    const mc = document.getElementById('miniCoins');
    const mp = document.getElementById('miniPts');
    const ms = document.getElementById('miniStars');
    if (mc) mc.innerText = save.coins;
    if (mp) mp.innerText = save.points;
    if (ms) ms.innerText = window.extState.stars.toFixed(1);
  };

  setInterval(() => {
    if (window.extState.staffBoostTimer > 0) {
      window.extState.staffBoostTimer--;
      // دفع إضافي لطيف للعمال أثناء التيربو
      ['bubu', 'tutu', 'hunter', 'coffee', 'ice', 'juice'].forEach(k => {
        const w = workers[k];
        if (w && w.stack && w.stack.length > 0) w.walk += 0.15;
      });
    }
    window.updateHud();
  }, 16);
})();
// === PART 3: Food Critic, Express Delivery, Mini-Quests & Visual Polish ===
(function initLivingEventsAndQuests() {
  const events = {
    critic: { active: false, order: 'pizza', timer: 0, maxTime: 1500, x: 375, y: 365 },
    delivery: { active: false, order: 'pizza', timer: 0, maxTime: 1320, x: 375, y: 265 },
    spawnCooldown: 550
  };

  const quests = [
    { id: 0, text: '🎯 Bediene 3 Gäste', target: 3, progress: 0, reward: 45 },
    { id: 1, text: '🎯 Sammle 120 €', target: 120, progress: 0, reward: 60 },
    { id: 2, text: '🎯 Erreiche 5-Kombo', target: 5, progress: 0, reward: 80 }
  ];
  let currentQuestIdx = 0;
  let lastPoints = save.points;
  let lastCoins = save.coins;

  function pickAvailableOrder() {
    const items = ['pizza'];
    if (save.builtCoffee) items.push('coffee');
    if (save.builtIce) items.push('ice');
    if (save.builtJuice) items.push('juice');
    return items[Math.floor(Math.random() * items.length)];
  }

  function advanceQuest(amount) {
    const q = quests[currentQuestIdx];
    q.progress += amount;
    if (q.progress >= q.target) {
      save.coins += q.reward;
      addFloat(player.x, player.y - 55, `🎯 Quest +${q.reward} €!`, '#00e676');
      playSound(880, 'triangle', 0.25);
      q.progress = 0;
      currentQuestIdx = (currentQuestIdx + 1) % quests.length;
      persist();
    }
    const pill = document.getElementById('miniQuestPill');
    if (pill) {
      const activeQ = quests[currentQuestIdx];
      pill.innerText = `${activeQ.text} (${Math.min(activeQ.target, activeQ.progress)}/${activeQ.target})`;
    }
  }

  // دمج التحديثات مع حلقة اللعبة الأصلية
  const origUpdateAll = window.updateAll;
  window.updateAll = function() {
    if (origUpdateAll) origUpdateAll();

    // تتبع التقدم للمهام السريعة
    if (save.points > lastPoints) {
      advanceQuest(currentQuestIdx === 0 ? 1 : (currentQuestIdx === 2 ? 1 : 0));
      lastPoints = save.points;
    }
    if (save.coins > lastCoins && currentQuestIdx === 1) {
      advanceQuest(save.coins - lastCoins);
    }
    lastCoins = save.coins;

    // تفعيل الأحداث المفاجئة (الناقد أو التوصيل السريع)
    if (!events.critic.active && !events.delivery.active) {
      events.spawnCooldown--;
      if (events.spawnCooldown <= 0) {
        events.spawnCooldown = 950;
        if (Math.random() < 0.5) {
          events.critic.active = true;
          events.critic.order = pickAvailableOrder();
          events.critic.timer = events.critic.maxTime;
          addFloat(390, 320, '🧐 Restaurant-Kritiker ist da!', '#ffd600');
          playSound(660, 'triangle', 0.22);
        } else {
          events.delivery.active = true;
          events.delivery.order = pickAvailableOrder();
          events.delivery.timer = events.delivery.maxTime;
          addFloat(390, 230, '🛵 Express-Lieferung bestellt!', '#00e5ff');
          playSound(740, 'sine', 0.2);
        }
      }
    }

    // منطق الناقد الذواق
    if (events.critic.active) {
      events.critic.timer--;
      const sIdx = player.stack.indexOf(events.critic.order);
      if (sIdx > -1 && Math.hypot(player.x - events.critic.x, player.y - events.critic.y) < 62) {
        player.stack.splice(sIdx, 1);
        events.critic.active = false;
        window.extState.stars = Math.min(5.0, +(window.extState.stars + 0.5).toFixed(1));
        if (window.saveExtStars) window.saveExtStars();
        const tip = Math.round(45 * window.extState.stars);
        save.coins += tip;
        save.points += 60;
        addFloat(events.critic.x, events.critic.y - 45, `⭐ ${window.extState.stars} Sterne! +${tip}€`, '#ffd600');
        playSound(940, 'triangle', 0.3);
        persist();
      } else if (events.critic.timer <= 0) {
        events.critic.active = false;
        addFloat(events.critic.x, events.critic.y - 40, '🧐 Kritiker gegangen...', '#ff5252');
      }
    }

    // منطق التوصيل السريع
    if (events.delivery.active) {
      events.delivery.timer--;
      const sIdx = player.stack.indexOf(events.delivery.order);
      if (sIdx > -1 && Math.hypot(player.x - events.delivery.x, player.y - events.delivery.y) < 62) {
        player.stack.splice(sIdx, 1);
        events.delivery.active = false;
        const reward = Math.round((CONFIG.prices[events.delivery.order] * 2) * (1 + (window.extState.stars - 1) * 0.2));
        save.coins += reward;
        save.points += 40;
        addFloat(events.delivery.x, events.delivery.y - 45, `🛵 Geliefert! +${reward}€`, '#00e676');
        playSound(860, 'triangle', 0.22);
        persist();
      } else if (events.delivery.timer <= 0) {
        events.delivery.active = false;
        addFloat(events.delivery.x, events.delivery.y - 40, '🛵 Lieferung verpasst!', '#ff5252');
      }
    }
  };

  // رسم العناصر التفاعلية الجديدة فوق المشهد
  const origDrawAll = window.drawAll;
  window.drawAll = function() {
    if (origDrawAll) origDrawAll();

    const iconMap = { pizza: '🍕', coffee: '☕', ice: '🍦', juice: '🍹' };

    // 1. حلقة التوجيه الضوئية عند النقر
    if (window.extState.tapRing.alpha > 0.02) {
      ctx.strokeStyle = `rgba(255, 214, 0, ${window.extState.tapRing.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(window.extState.tapRing.x, window.extState.tapRing.y + 18, 22, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      window.extState.tapRing.alpha *= 0.92;
    }

    // 2. رسم الناقد الذواق
    if (events.critic.active) {
      const c = events.critic;
      drawCharacter({
        x: c.x, y: c.y, walk: 0, stack: null, species: 'human',
        shirt: '#212121', skin: '#ffe0b2', hair: '#9e9e9e', isVip: true, hasGlasses: true, mood: '🧐'
      });
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.beginPath(); ctx.roundRect(c.x - 24, c.y - 72, 48, 28, 8); ctx.fill();
      ctx.font = '18px Arial'; ctx.textAlign = 'center';
      ctx.fillText(iconMap[c.order], c.x, c.y - 52);
      ctx.fillStyle = '#ffd600';
      ctx.fillRect(c.x - 20, c.y - 42, 40 * (c.timer / c.maxTime), 4);
    }

    // 3. رسم طلب التوصيل السريع
    if (events.delivery.active) {
      const d = events.delivery;
      const bounce = Math.sin(animTick * 0.2) * 3;
      ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
      ctx.beginPath(); ctx.arc(d.x, d.y, 28, 0, Math.PI * 2); ctx.fill();
      ctx.font = '26px Arial'; ctx.textAlign = 'center';
      ctx.fillText('🛵', d.x - 10, d.y + 8 + bounce);
      ctx.font = '20px Arial';
      ctx.fillText(iconMap[d.order], d.x + 14, d.y + 6 + bounce);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(d.x - 22, d.y - 26, 44 * (d.timer / d.maxTime), 4);
    }

    // 4. إشارة تيربو الطاقم
    if (window.extState.staffBoostTimer > 0) {
      ctx.fillStyle = '#ffd600';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ TEAM-TURBO AKTIV!', 185, 108);
    }
  };

  advanceQuest(0);
})();
