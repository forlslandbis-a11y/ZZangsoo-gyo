(() => {
  'use strict';
  const D = DATA, T = D.tune, R = D.rarity, SL = D.seal;
  const SK = (window.SANC && window.SANC.key) || T.saveKey;   /* 계정마다 저장칸이 따로 */
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, a, ...kids) => {
    const e = document.createElement(tag);
    for (const k in (a || {})) {
      const v = a[k]; if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  };
  const RM = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || false;
  ART.iconSeal = (s = 40) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M24 5 L40 11 V24 C40 34 33 41 24 44 C15 41 8 34 8 24 V11Z" fill="#8F9BB8" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 12 V36 M15 20 H33" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/><path d="M30 8 L22 24 L27 24 L19 40" fill="none" stroke="#FFC94D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const inner = s => s.replace(/<svg[^>]*>/, '').replace('</svg>', '');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- 상태 ---------------- */
  const newPlot = type => ({type, worker: null, acc: 0, startAt: null, ready: false, pending: 0, job: null});
  const fresh = () => ({
    v: 3, res: Object.assign({}, D.startRes), dishes: {}, seal: {best: 0, auto: false, fast: false}, bless: {atk: 0, hp: 0}, party: D.starters.slice(0, D.seal.partySize), buff: null,
    owned: Object.fromEntries(D.starters.map(id => [id, {lv: 1}])),
    skins: {}, hidden: {}, frac: {}, pity: 0, pray: {stored: 0, last: Date.now()},
    plots: D.plots.map((_, i) => D.startBuild[i] ? newPlot(D.startBuild[i]) : null), muted: false, ever: {}
  });
  /* 예전 id 바꾸기 + 없는 캐릭터 정리 (캐릭터 목록이 바뀌어도 저장이 깨지지 않게) */
  const LEGACY = D.legacyIds || {};
  function sanitize(s) {
    s.owned = s.owned || {}; s.frac = s.frac || {};
    /* 합쳐져 있던 유라&에린 → 두 명 모두 지급 */
    if (s.owned.yura_erin) { ['yura', 'erin'].forEach(k => { if (!s.owned[k]) s.owned[k] = Object.assign({}, s.owned.yura_erin); }); }
    Object.keys(LEGACY).forEach(k => { if (s.owned[k]) { if (!s.owned[LEGACY[k]]) s.owned[LEGACY[k]] = s.owned[k]; delete s.owned[k]; } });
    Object.keys(s.owned).forEach(id => { if (!D.believers[id]) delete s.owned[id]; });
    if (!Object.keys(s.owned).length) D.starters.forEach(id => { s.owned[id] = {lv: 1}; });
    const fix = id => LEGACY[id] || id;
    s.party = (s.party || []).map(fix).filter((id, i, arr) => s.owned[id] && arr.indexOf(id) === i);
    (s.plots || []).forEach(p => { if (p && p.worker) { p.worker = fix(p.worker); if (!s.owned[p.worker]) p.worker = null; } });
    return s;
  }
  const load = () => { try { const r = JSON.parse(localStorage.getItem(SK)); if (r && r.v === 3 && r.plots && r.plots.length === D.plots.length) return sanitize(r); } catch (e) {} return fresh(); };
  let S = load();
  const save = () => { S.savedAt = Date.now(); try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) {} if (window.SANC) SANC.push(S); };
  const now = () => Date.now();
  const shown = Object.assign({}, S.res);

  /* ---------------- 계산 ---------------- */
  const B = type => D.buildings[type];
  const rar = id => R[D.believers[id].rarity];
  const lvMult = id => 1 + (S.owned[id].lv - 1) * T.lvBonus;
  const specKey = type => (B(type).type === 'farm' ? B(type).res : type);
  const prodMult = (id, type) => rar(id).mult * lvMult(id) * (D.believers[id].spec === specKey(type) ? T.specBonus : 1);
  const where = id => S.plots.findIndex(p => p && p.worker === id);
  const progress = p => p.acc + (p.startAt ? now() - p.startAt : 0);
  const yieldOf = p => Math.max(1, Math.round(B(p.type).base * prodMult(p.worker, p.type)));
  const isFarm = p => p && B(p.type).type === 'farm';
  const templeIdx = () => S.plots.findIndex(p => p && p.type === 'temple');
  const canAfford = cost => Object.keys(cost).every(k => S.res[k] >= cost[k]);
  const pay = cost => Object.keys(cost).forEach(k => { S.res[k] -= cost[k]; shown[k] = S.res[k]; });
  const locked = n => { const p = S.plots[n]; return !!(p && p.type === 'kitchen' && p.job); };
  const prayRate = () => Object.keys(S.owned).filter(id => where(id) < 0).reduce((s, id) => s + rar(id).pray * lvMult(id), 0);
  function accrue() {
    const t = now();
    if (templeIdx() >= 0) {
      const dt = Math.max(0, (t - S.pray.last) / 3600000), rate = prayRate(), cap = Math.max(rate * T.prayCapHours, S.pray.stored);
      S.pray.stored = Math.min(S.pray.stored + rate * dt, cap);
    }
    S.pray.last = t;
  }
  const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60, p = n => String(n).padStart(2, '0'); return hh ? p(hh) + ':' + p(mm) + ':' + p(ss) : p(mm) + ':' + p(ss); };
  const fmtN = n => { n = Math.floor(n); return n >= 100000 ? Math.round(n / 1000) + 'k' : n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n); };
  const rollQ = rarity => { const a = D.quality[rarity]; let x = Math.random(), s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (x < s) return i + 1; } return a.length; };
  const avgQ = r => D.quality[r].reduce((s, p, i) => s + p * (i + 1), 0).toFixed(1);
  const buffTxt = r => [r.buff && r.buff.atk ? '공격 +' + Math.round(r.buff.atk * 100) + '%' : '', r.buff && r.buff.hp ? '체력 +' + Math.round(r.buff.hp * 100) + '%' : ''].filter(Boolean).join(' · ') + ' (품질 배율)';
  const pickW = map => { let x = Math.random(), s = 0, last; for (const k in map) { s += map[k]; last = k; if (x < s) return k; } return last; };

  /* ---------------- 소리 ---------------- */
  let ac = null;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, d, type = 'sine', v = .12, t0 = 0, f2) {
    const a = audio(); if (!a || S.muted) return;
    const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  const sfx = {
    pop: () => tone(520, .09, 'sine', .14, 0, 900), assign: () => { tone(300, .2, 'sine', .16, 0, 620); tone(620, .12, 'triangle', .08, .12, 420); },
    back: () => tone(620, .12, 'sine', .12, 0, 300), ready: () => { tone(880, .22, 'triangle', .1); tone(1318, .3, 'triangle', .09, .09); },
    coin: (i = 0) => { const b = 880 * Math.pow(1.06, i); tone(b, .09, 'square', .05); tone(b * 1.5, .12, 'triangle', .07, .05); },
    nope: () => tone(220, .14, 'sine', .1, 0, 170), build: () => { tone(330, .12, 'square', .06); tone(440, .12, 'square', .06, .1); tone(660, .25, 'triangle', .1, .2); },
    gacha: () => { tone(500, .3, 'triangle', .08, 0, 1000); tone(1500, .4, 'sine', .08, .3); }
  };
  const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

  /* ---------------- 장면 ---------------- */
  const svg = $('#scene');
  svg.innerHTML = ART.defs + ART.scene(D.plots);
  const world = $('#world');
  const cen = D.plots.map(([i, j]) => ART.iso(4 * i + 1.5, 4 * j + 1.5));
  const crops = [];
  const cam = {x: 0, y: 70};
  const applyCam = () => world.setAttribute('transform', 'translate(' + cam.x.toFixed(1) + ' ' + cam.y.toFixed(1) + ')');
  const camLim = () => ({x: [-300, 300], y: [-150, 330]});
  let drag = null, moved = false;
  const kScale = () => { const r = svg.getBoundingClientRect(); return Math.min(r.width / 400, r.height / 640) || 1; };
  svg.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, id: e.pointerId}; moved = false; });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) > 8) { moved = true; try { svg.setPointerCapture(drag.id); } catch (_) {} }
    if (moved) { const k = kScale(), L = camLim(); cam.x = clamp(drag.cx + dx / k, L.x[0], L.x[1]); cam.y = clamp(drag.cy + dy / k, L.y[0], L.y[1]); applyCam(); }
  });
  const endDrag = () => { drag = null; setTimeout(() => { moved = false; }, 60); };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  function focusPlot(n) {
    const L = camLim(), tx = clamp(200 - cen[n][0], L.x[0], L.x[1]), ty = clamp(250 - cen[n][1], L.y[0], L.y[1]), sx = cam.x, sy = cam.y, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3); cam.x = sx + (tx - sx) * e; cam.y = sy + (ty - sy) * e; applyCam(); if (k < 1) requestAnimationFrame(step); };
    if (RM) { cam.x = tx; cam.y = ty; applyCam(); } else requestAnimationFrame(step);
  }

  const believerArt = id => {
    const a = window.ASSETS && ASSETS.believers && ASSETS.believers[id], r = rar(id);
    /* 걷기 그림: 가로 8컷, 윗줄 = 앞(왼쪽 아래로), 아랫줄 = 뒤(오른쪽 위로) */
    if (a && a.walk) return '<g class="pace"><g class="wk"><svg x="-45" y="-150" width="90" height="150" viewBox="0 0 135 225"><g class="walkrow"><image class="walkfr" href="' + a.walk + '" width="1080" height="450"/></g></svg></g></g>';
    if (a && a.sprite) return '<g class="wk"><image href="' + a.sprite + '" x="-45" y="-150" width="90" height="150" preserveAspectRatio="xMidYMax meet"/></g>';
    return '<g class="wk">' + ART.pawn(r.color, r.color2, D.believers[id].name.slice(0, 1)) + '</g>';
  };
  function renderPlot(n) {
    const p = S.plots[n], g = $('#pl_' + n), type = p ? p.type : 'empty', [i, j] = D.plots[n];
    g.innerHTML = ART.building(type, i, j);
    g.setAttribute('aria-label', p ? B(type).name : '빈 터 (건설 가능)');
    crops[n] = [...g.querySelectorAll('.wp-in')];
    const y = ART.BUBBLE_Y[type] != null ? ART.BUBBLE_Y[type] : 24, tf = 'translate(' + cen[n][0].toFixed(1) + ' ' + (cen[n][1] - y).toFixed(1) + ')';
    ['tm_', 'nd_', 'rd_'].forEach(k => $('#' + k + n).setAttribute('transform', tf));
    syncPlot(n);
  }
  const readyIcon = {wheat: ART.iconWheat, berry: ART.iconBerry, milk: ART.iconMilk, dish: ART.iconDish, gem: ART.iconGem};
  function syncPlot(n) {
    const p = S.plots[n], el = k => $('#' + k + n), show = (k, on) => el(k).classList.toggle('hide', !on);
    let slot = false, need = false, rd = false, tm = false, icon = 'wheat', txt = '';
    if (p) {
      const b = B(p.type);
      if (b.type === 'farm') {
        if (p.ready) { rd = true; icon = b.res; txt = '+' + p.pending; } else if (!p.worker) { slot = need = true; } else if (b.cycle >= 60000) tm = true;
      } else if (b.type === 'kitchen') {
        if (p.job && p.job.done) { rd = true; icon = 'dish'; txt = '+1'; } else if (p.job) tm = true; else if (!p.worker) { slot = need = true; }
      } else if (b.type === 'temple') {
        const g = Math.floor(S.pray.stored); if (g >= 1) { rd = true; icon = 'gem'; txt = '+' + g; }
      }
    }
    show('sl_', slot); show('nd_', need); show('tm_', tm);
    const was = !el('rd_').classList.contains('hide'); show('rd_', rd);
    if (rd) { el('ri_').innerHTML = inner(readyIcon[icon](32)); el('rn_').textContent = txt; }
    el('rd_').dataset.kind = rd ? icon : '';
    const who = p && p.worker ? p.worker : '';
    if (el('w_').dataset.who !== who || (who && !el('w_').firstChild)) { el('w_').dataset.who = who; el('w_').innerHTML = who ? believerArt(who) : ''; }
    el('w_').classList.toggle('working', !!(p && p.worker && !(rd)));
    el('w_').classList.toggle('cheer', !!(p && p.worker && rd));
    return rd && !was;
  }
  const syncAll = () => D.plots.forEach((_, n) => syncPlot(n));

  /* 작물 성장 연출 */
  const G0 = [155, 219, 106], G1 = [255, 201, 77], T0 = [111, 201, 95], T1 = [226, 169, 58], F0 = [168, 214, 104], F1 = [232, 69, 60];
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  function growVis(t) {
    S.plots.forEach((p, n) => {
      if (!isFarm(p) || !crops[n] || !crops[n].length) return;
      const b = B(p.type), g = p.ready ? 1 : clamp(progress(p) / b.cycle, 0, 1), berry = p.type === 'berry', node = $('#pl_' + n);
      if (berry) node.style.setProperty('--fruit', mix(F0, F1, g)); else { node.style.setProperty('--grain', mix(G0, G1, g)); node.style.setProperty('--stem', mix(T0, T1, g)); }
      const sy = berry ? .4 + .6 * g : .2 + .8 * g, sx = berry ? .75 + .25 * g : .72 + .28 * g;
      crops[n].forEach((c, i) => { const sw = RM ? 0 : Math.sin(t / 620 + i * .9 + n) * (1.5 + 3 * g); c.setAttribute('transform', 'rotate(' + sw.toFixed(2) + ') scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'); });
    });
  }

  /* ---------------- 이펙트 ---------------- */
  const fx = $('#fx'), STAR = '<path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" stroke="#0E1A33" stroke-width="1.4" stroke-linejoin="round"';
  const centerOf = el => { const r = el.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; };
  const TR = (x, y, s, r) => 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + s + ')' + (r ? ' rotate(' + r + 'deg)' : '');
  function burst(x, y, n = 10) {
    if (RM || !fx.animate) return;
    const cols = ['#FFC94D', '#FFE9A8', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const e = h('div', {class: 'fxs'}), sz = 14 + Math.random() * 12; e.innerHTML = '<svg viewBox="-8 -8 16 16" width="' + sz + '" height="' + sz + '">' + STAR + ' fill="' + cols[i % 3] + '"/></svg>'; fx.append(e);
      const a = Math.random() * 6.283, r = 46 + Math.random() * 50, mx = x + Math.cos(a) * r, my = y + Math.sin(a) * r - 18;
      e.animate([{transform: TR(x, y, .3), opacity: 1}, {transform: TR(mx, my, 1.15, 120), opacity: 1, offset: .55}, {transform: TR(mx + Math.cos(a) * 10, my + 26, .2, 220), opacity: 0}], {duration: 650 + Math.random() * 250, easing: 'ease-out'}).onfinish = () => e.remove();
    }
  }
  function ring(x, y, color) {
    if (RM || !fx.animate) return;
    const e = h('div', {class: 'ring'}); e.style.width = e.style.height = '60px'; if (color) e.style.borderColor = color; fx.append(e);
    e.animate([{transform: TR(x, y, .2), opacity: .95}, {transform: TR(x, y, 2.4), opacity: 0}], {duration: 560, easing: 'ease-out'}).onfinish = () => e.remove();
  }
  function floatText(text, x, y) {
    const e = h('div', {class: 'ft', text}); fx.append(e);
    if (RM || !e.animate) { e.style.transform = TR(x, y, 1); setTimeout(() => e.remove(), 900); return; }
    e.animate([{transform: TR(x, y, .4), opacity: 0}, {transform: TR(x, y - 24, 1.2), opacity: 1, offset: .25}, {transform: TR(x, y - 80, 1), opacity: 0}], {duration: 1000, easing: 'ease-out'}).onfinish = () => e.remove();
  }
  function hudBump(res, n, i) {
    shown[res] = Math.min(S.res[res], shown[res] + n); refreshHUD();
    const p = $('#pill_' + res); if (p) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
    sfx.coin(i || 0);
  }
  function fly(res, amount, from) {
    const to = centerOf($('#ico_' + res)), cnt = Math.min(amount, 8);
    if (RM || !fx.animate) { hudBump(res, amount, 0); return; }
    for (let i = 0; i < cnt; i++) {
      const share = Math.floor(amount / cnt) + (i < amount % cnt ? 1 : 0), e = h('div', {class: 'fly', html: (readyIcon[res] || ART.iconGem)(36)}); fx.append(e);
      const sx = from.x + (Math.random() - .5) * 40, sy = from.y + (Math.random() - .5) * 20, mx = (sx + to.x) / 2 + (Math.random() - .5) * 120, my = Math.min(sy, to.y) - 40 - Math.random() * 50;
      e.animate([{transform: TR(sx, sy, .5), opacity: 0}, {transform: TR(sx, sy - 30, 1.1), opacity: 1, offset: .15}, {transform: TR(mx, my, 1.25), offset: .55}, {transform: TR(to.x, to.y, .75), opacity: 1}], {duration: 760, delay: i * 75, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both'}).onfinish = () => { e.remove(); hudBump(res, share, i); };
    }
  }
  function gain(res, amt, from) { S.res[res] += amt; save(); if (from) fly(res, amt, from); else { shown[res] = S.res[res]; refreshHUD(); } }

  /* ---------------- HUD ---------------- */
  function refreshHUD() {
    ['wheat', 'berry', 'milk', 'gem'].forEach(r => { $('#n_' + r).textContent = fmtN(shown[r]); });
    $('#lvN').textContent = 1 + S.plots.filter(Boolean).length - 1;
  }
  let toastT = 0;
  function toast(t) { const m = $('#msg'); m.textContent = t; m.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => { m.classList.add('hide'); coach(); }, 2400); }
  function coach() {
    if (toastT) return;
    const m = $('#msg'); let t = '';
    const works = S.plots.some(p => p && p.worker);
    if (!S.ever.assigned && !works) t = '밀밭 앞의 + 칸을 눌러 신도를 배치하세요';
    else if (!S.plots.some(p => p && p.type === 'berry') && S.res.wheat >= 60) t = '빈 터(+)를 눌러 딸기 농원을 지어 보세요';
    else if (!S.plots.some(p => p && p.type === 'kitchen') && S.plots.some(p => p && p.type === 'berry')) t = '밀과 딸기를 모아 공동주방을 지어 보세요';
    else if (templeIdx() < 0 && S.plots.some(p => p && p.type === 'kitchen')) t = '신전을 지으면 요리를 봉헌하고 기도로 결정을 모을 수 있어요';
    else if (!S.seal.best) t = '아래 봉인 메뉴에서 짱수의 조각 봉인을 풀어 보세요';
    m.textContent = t; m.classList.toggle('hide', !t);
  }

  /* ---------------- 행동 ---------------- */
  function build(n, type) {
    const b = B(type);
    if (S.plots[n] || !b || (b.unique && S.plots.some(p => p && p.type === type)) || !canAfford(b.cost)) return false;
    accrue(); pay(b.cost); S.plots[n] = newPlot(type); if (type === 'temple') S.pray.last = now();
    save(); renderPlot(n); refreshHUD(); sfx.build(); buzz();
    const c = centerOf($('#pl_' + n)); ring(c.x, c.y); burst(c.x, c.y - 20, 14);
    return true;
  }
  function detach(n) { const p = S.plots[n]; if (p.startAt) { p.acc = progress(p); p.startAt = null; } p.worker = null; }
  function assign(id, n) {
    const p = S.plots[n];
    if (!p || !S.owned[id] || B(p.type).type === 'temple') return false;
    accrue();
    const at = where(id);
    if (at === n) { if (locked(n)) return false; detach(n); } else {
      if (locked(n) || (at >= 0 && locked(at))) return false;
      if (at >= 0) { detach(at); renderPlotWorker(at); }
      if (p.worker) detach(n);
      p.worker = id; S.ever.assigned = true;
      if (isFarm(p) && !p.ready) p.startAt = now();
    }
    save(); renderPlotWorker(n); syncPlot(n); if (at >= 0) syncPlot(at); return true;
  }
  const renderPlotWorker = n => { const el = $('#w_' + n); if (el) el.innerHTML = S.plots[n] && S.plots[n].worker ? believerArt(S.plots[n].worker) : ''; };
  function harvest(n) {
    const p = S.plots[n]; if (!p) return;
    const b = B(p.type), from = centerOf($('#rd_' + n));
    if (b.type === 'farm') {
      if (!p.ready) return; const amt = p.pending; p.ready = false; p.pending = 0; p.acc = 0; p.startAt = p.worker ? now() : null;
      ring(from.x, from.y - 10); burst(from.x, from.y - 12, 12); floatText('+' + amt, from.x, from.y - 30); gain(b.res, amt, from); buzz();
    } else if (p.type === 'kitchen') {
      if (!p.job || !p.job.done) return; const key = p.job.rid + ':' + p.job.q; S.dishes[key] = (S.dishes[key] || 0) + 1; p.job = null; save();
      ring(from.x, from.y - 10); burst(from.x, from.y - 12, 10); floatText('요리 완성!', from.x, from.y - 30); sfx.coin(2);
    } else if (p.type === 'temple') {
      accrue(); const g = Math.floor(S.pray.stored); if (g < 1) return; S.pray.stored -= g;
      ring(from.x, from.y - 10, '#9DEBFF'); burst(from.x, from.y - 12, 12); floatText('+' + g, from.x, from.y - 30); gain('gem', g, from);
    }
    syncPlot(n); refreshSheet();
  }
  function startCook(n, rid) {
    const p = S.plots[n], r = D.recipes[rid];
    if (!p || p.type !== 'kitchen' || p.job) return 'busy'; if (!p.worker) return 'need'; if (!canAfford(r.cost)) return 'lack';
    pay(r.cost); p.job = {rid, q: rollQ(D.believers[p.worker].rarity), startAt: now(), dur: r.time, done: false}; save(); syncPlot(n); refreshHUD(); sfx.pop(); return 'ok';
  }
  function offer(key, count) {
    if (templeIdx() < 0) return 0; const [rid, q] = key.split(':'), have = S.dishes[key] || 0; count = Math.min(count, have); if (count <= 0) return 0;
    const g = Math.round(D.recipes[rid].gem * T.qualityMult[q] * T.festivalMult) * count;
    S.dishes[key] -= count; if (S.dishes[key] <= 0) delete S.dishes[key]; S.res.gem += g; shown.gem = S.res.gem; save(); refreshHUD(); return g;
  }
  function grantBeliever(id) {
    const o = S.owned[id];
    if (!o) { S.owned[id] = {lv: 1}; if (S.party.length < SL.partySize) S.party.push(id); return {kind: 'believer', id, isNew: true}; }
    if (o.lv < T.maxLv) { o.lv++; return {kind: 'believer', id, isNew: false, lvUp: o.lv}; }
    const g = T.dupRefund[D.believers[id].rarity]; S.res.gem += g; return {kind: 'believer', id, isNew: false, refund: g};
  }
  function grantItem(kind, id) {
    const bag = kind === 'skin' ? S.skins : S.hidden;
    if (!bag[id]) { bag[id] = true; return {kind, id, isNew: true}; }
    S.res.gem += 10; return {kind, id, isNew: false, refund: 10};
  }
  const PITY_FROM = D.rarityOrder.indexOf('hollowed');
  const hiOdds = (() => { const o = {}, ks = D.rarityOrder.slice(PITY_FROM), t = ks.reduce((s, k) => s + D.gacha.bel[k], 0); ks.forEach(k => { o[k] = D.gacha.bel[k] / t; }); return o; })();
  function pull1() {
    S.pity++; let cat = pickW(D.gacha.cat), forced = false;
    if (S.pity >= T.pityHero) { cat = 'believer'; forced = true; }
    if (cat === 'believer') {
      let rr = pickW(D.gacha.bel); if (forced) rr = pickW(hiOdds);
      if (D.rarityOrder.indexOf(rr) >= PITY_FROM) S.pity = 0;
      const pool = Object.keys(D.believers).filter(id => D.believers[id].rarity === rr);
      return grantBeliever(pool[Math.floor(Math.random() * pool.length)]);
    }
    const src = cat === 'skin' ? D.skins : D.hidden, ids = Object.keys(src);
    return grantItem(cat, ids[Math.floor(Math.random() * ids.length)]);
  }
  function pull(n) {
    const cost = n === 10 ? T.gachaCost10 : T.gachaCost; if (S.res.gem < cost) return null;
    accrue(); S.res.gem -= cost; const out = []; for (let i = 0; i < n; i++) out.push(pull1());
    shown.gem = S.res.gem; save(); refreshHUD(); return out;
  }
  function shiftTime(ms) {
    S.plots.forEach(p => { if (!p) return; if (p.startAt) p.startAt -= ms; if (p.job) p.job.startAt -= ms; }); S.pray.last -= ms; save(); tick();
  }

  /* ---------------- 틱 ---------------- */
  const live = [];
  function tick() {
    accrue();
    S.plots.forEach((p, n) => {
      if (!p) return; let ch = false;
      if (isFarm(p) && p.worker && !p.ready && p.startAt && progress(p) >= B(p.type).cycle) { p.ready = true; p.pending = yieldOf(p); p.acc = 0; p.startAt = null; ch = true; }
      if (p.type === 'kitchen' && p.job && !p.job.done && now() >= p.job.startAt + p.job.dur) { p.job.done = true; ch = true; }
      const newly = syncPlot(n);
      if (ch || newly) { save(); sfx.ready(); const c = centerOf($('#rd_' + n)); if (newly) { ring(c.x, c.y, '#FFF3A8'); burst(c.x, c.y - 10, 6); } }
      if (isFarm(p) && p.worker && !p.ready && B(p.type).cycle >= 60000) $('#tmT_' + n).textContent = fmtT(B(p.type).cycle - progress(p));
      if (p.type === 'kitchen' && p.job && !p.job.done) $('#tmT_' + n).textContent = fmtT(p.job.startAt + p.job.dur - now());
    });
    live.forEach(f => f());
    const ti = templeIdx(); if (ti >= 0) syncPlot(ti);
    refreshHUD(); coach();
  }

  /* ---------------- UI 부품 ---------------- */
  const costChips = cost => h('div', {class: 'chips'}, Object.keys(cost).length ? Object.keys(cost).map(k => h('span', {class: 'chip2' + (S.res[k] >= cost[k] ? '' : ' lack'), html: (readyIcon[k] ? readyIcon[k](18) : '') + '<b>' + cost[k] + '</b>'})) : h('span', {class: 'chip2', text: '무료'}));
  const stars = r => h('span', {class: 'stars', html: [1, 2, 3, 4, 5, 6, 7].map(n => ART.iconStar(n <= R[r].stars, 12)).join('')});
  function portrait(id) {
    const a = window.ASSETS && ASSETS.believers && ASSETS.believers[id], r = rar(id);
    const w = h('div', {class: 'pt r-' + D.believers[id].rarity});
    const fallback = () => { w.innerHTML = ART.portraitSvg(r.color, r.color2); };
    if (a && a.portrait) { const im = h('img', {src: a.portrait, alt: '', draggable: 'false'}); im.addEventListener('error', fallback); w.append(im); } else fallback();
    return w;
  }
  function belCard(id, {sub, right, onclick, dim} = {}) {
    const b = D.believers[id], o = S.owned[id], r = rar(id);
    return h('div', {class: 'bcard r-' + b.rarity + (dim ? ' dim' : '') + (onclick ? ' tap' : ''), onclick, role: onclick ? 'button' : null, tabindex: onclick ? '0' : null},
      portrait(id),
      h('div', {class: 'ct'}, h('div', {class: 'nm', text: b.name}), h('div', {class: 'tt', text: b.title}),
        h('div', {class: 'row'}, h('i', {class: 'chip rr-' + b.rarity, text: r.name}), stars(b.rarity), h('span', {class: 'lv', text: 'Lv.' + o.lv})),
        sub ? h('div', {class: 'sub'}, sub) : null),
      right || null);
  }
  const btn = (text, onclick, o = {}) => h('button', {type: 'button', class: 'btn ' + (o.kind || 'gold') + (o.small ? ' sm' : ''), disabled: o.disabled, onclick: e => { audio(); onclick(e); }}, text);
  const bar = pct => h('div', {class: 'pbar'}, h('i', {style: 'width:' + clamp(pct, 0, 100) + '%'}));

  /* ---------------- 시트 ---------------- */
  let cur = null;
  function openSheet(title, render) { cur = {title, render}; paintSheet(); sfx.pop(); }
  function closeSheet() { cur = null; live.length = 0; $('#sheetWrap').classList.add('hide'); }
  function refreshSheet() { if (cur) paintSheet(); }
  function paintSheet() {
    const wrap = $('#sheetWrap'), body = $('#sheetBody'), st = body.scrollTop;
    live.length = 0; $('#sheetTitle').textContent = typeof cur.title === 'function' ? cur.title() : cur.title;
    body.replaceChildren(cur.render()); wrap.classList.remove('hide'); body.scrollTop = st;
  }
  const notYet = () => { sfx.nope(); toast('아직 준비 중이에요'); };

  function workerBlock(n, label) {
    const p = S.plots[n];
    return h('div', {class: 'sec'}, h('h4', {text: label}),
      p.worker ? belCard(p.worker, {sub: B(p.type).type === 'kitchen' ? '요리 평균 ★' + avgQ(D.believers[p.worker].rarity) : '생산 ×' + prodMult(p.worker, p.type).toFixed(2)}) : h('div', {class: 'empty', text: '배치된 신도가 없어요'}),
      h('div', {class: 'btns'}, btn(p.worker ? '신도 변경' : '신도 배치', () => openPick(n)), p.worker ? btn('내보내기', () => { if (assign(p.worker, n)) { sfx.back(); refreshSheet(); } else { sfx.nope(); toast('조리 중에는 바꿀 수 없어요'); } }, {kind: 'dark'}) : null));
  }

  function openBuild(n) {
    openSheet('건설', () => {
      const wrap = h('div', {class: 'col'});
      Object.keys(D.buildings).forEach(type => {
        const b = B(type), dup = b.unique && S.plots.some(p => p && p.type === type), ok = !dup && canAfford(b.cost);
        wrap.append(h('div', {class: 'item'}, h('div', {class: 'ico', html: (type === 'wheat' ? ART.iconWheat : type === 'berry' ? ART.iconBerry : type === 'ranch' ? ART.iconMilk : type === 'kitchen' ? ART.iconDish : ART.iconGem)(34)}),
          h('div', {class: 'ct'}, h('div', {class: 'nm', text: b.name}), h('div', {class: 'tt', text: b.desc}), costChips(b.cost)),
          dup ? h('span', {class: 'tag', text: '건설됨'}) : btn('건설', () => { if (build(n, type)) { closeSheet(); toast(b.name + '을(를) 지었어요!'); } else { sfx.nope(); } }, {disabled: !ok})));
      });
      return wrap;
    });
  }
  function openFarm(n) {
    openSheet(() => B(S.plots[n].type).name, () => {
      const p = S.plots[n], b = B(p.type), wrap = h('div', {class: 'col'});
      wrap.append(h('p', {class: 'desc', text: b.desc + ' (수확 주기 ' + fmtT(b.cycle) + ')'}));
      const st = h('div', {class: 'sec'}, h('h4', {text: '생산 현황'}));
      if (p.ready) st.append(h('div', {class: 'big', text: '수확 가능: ' + p.pending}), btn('수확하기', () => { closeSheet(); harvest(n); }));
      else if (p.worker) { const t = h('div', {class: 'big'}), pb = h('div', {class: 'pbar'}, h('i')); live.push(() => { const left = b.cycle - progress(p); t.textContent = '남은 시간 ' + fmtT(left); pb.firstChild.style.width = clamp(progress(p) / b.cycle * 100, 0, 100) + '%'; }); live[live.length - 1](); st.append(t, pb, h('div', {class: 'sub2', text: '다 자라면 ' + D.res[b.res] + ' ' + yieldOf(p) + '개를 얻어요'})); }
      else st.append(h('div', {class: 'empty', text: '신도를 배치하면 생산이 시작돼요'}));
      wrap.append(st, workerBlock(n, '일하는 신도'));
      return wrap;
    });
  }
  function openKitchen(n) {
    openSheet('공동주방', () => {
      const p = S.plots[n], wrap = h('div', {class: 'col'});
      wrap.append(h('p', {class: 'desc', text: B('kitchen').desc}));
      const js = h('div', {class: 'sec'}, h('h4', {text: '조리 현황'}));
      if (p.job) {
        const r = D.recipes[p.job.rid];
        if (p.job.done) js.append(h('div', {class: 'big', text: r.name + ' ★' + p.job.q + ' 완성!'}), btn('받기', () => { harvest(n); }));
        else { const t = h('div', {class: 'big'}), pb = h('div', {class: 'pbar'}, h('i')); live.push(() => { t.textContent = r.name + ' 조리 중 ' + fmtT(p.job.startAt + p.job.dur - now()); pb.firstChild.style.width = clamp((now() - p.job.startAt) / p.job.dur * 100, 0, 100) + '%'; }); live[live.length - 1](); js.append(t, pb); }
      } else js.append(h('div', {class: 'empty', text: p.worker ? '아래에서 요리를 골라 주세요' : '요리사 신도가 필요해요'}));
      wrap.append(js, workerBlock(n, '요리사'));
      const rs = h('div', {class: 'sec'}, h('h4', {text: '레시피'}));
      Object.keys(D.recipes).forEach(rid => {
        const r = D.recipes[rid];
        rs.append(h('div', {class: 'item'}, h('div', {class: 'ico', html: ART.iconDish(34)}), h('div', {class: 'ct'}, h('div', {class: 'nm', text: r.name}), h('div', {class: 'tt', text: '조리 ' + fmtT(r.time) + ' · 봉헌 시 결정 ' + r.gem + '~ · 도시락 ' + buffTxt(r)}), costChips(r.cost)),
          btn('조리', () => { const res = startCook(n, rid); if (res === 'ok') { refreshSheet(); } else { sfx.nope(); toast(res === 'need' ? '요리사 신도를 먼저 배치하세요' : res === 'lack' ? '재료가 부족해요' : '이미 조리 중이에요'); } }, {disabled: !!p.job})));
      });
      wrap.append(rs);
      const dk = Object.keys(S.dishes);
      wrap.append(h('div', {class: 'sec'}, h('h4', {text: '보관 중인 요리'}), dk.length ? h('div', {class: 'chips'}, dk.map(k => { const [rid, q] = k.split(':'); return h('span', {class: 'chip2', html: ART.iconDish(18) + '<b>' + D.recipes[rid].name + ' ★' + q + ' ×' + S.dishes[k] + '</b>'}); })) : h('div', {class: 'empty', text: '아직 없어요'})));
      return wrap;
    });
  }
  let templeTab = 'offer';
  function openTemple(n) {
    openSheet('신전', () => {
      const wrap = h('div', {class: 'col'}), tabs = h('div', {class: 'tabs'});
      [['offer', '봉헌'], ['pray', '기도']].forEach(([k, t]) => tabs.append(h('button', {type: 'button', class: 'tab' + (templeTab === k ? ' on' : ''), onclick: () => { templeTab = k; refreshSheet(); }}, t)));
      wrap.append(tabs);
      if (templeTab === 'offer') {
        wrap.append(h('p', {class: 'desc', text: '요리를 바치면 품질이 높을수록 많은 짱수의 결정을 받아요.'}));
        const dk = Object.keys(S.dishes);
        if (!dk.length) wrap.append(h('div', {class: 'empty', text: '봉헌할 요리가 없어요. 공동주방에서 요리를 만들어 보세요'}));
        dk.sort().forEach(k => {
          const [rid, q] = k.split(':'), g = Math.round(D.recipes[rid].gem * T.qualityMult[q] * T.festivalMult), have = S.dishes[k];
          wrap.append(h('div', {class: 'item'}, h('div', {class: 'ico', html: ART.iconDish(34)}), h('div', {class: 'ct'}, h('div', {class: 'nm', text: D.recipes[rid].name + ' ★' + q}), h('div', {class: 'tt', text: '보유 ' + have + '개 · 1개당 결정 ' + g})),
            h('div', {class: 'btns v'}, btn('1개', () => { const x = offer(k, 1); if (x) { sfx.coin(); toast('결정 +' + x); refreshSheet(); } }, {small: true}), have > 1 ? btn('전부', () => { const x = offer(k, have); if (x) { sfx.coin(); toast('결정 +' + x); refreshSheet(); } }, {small: true, kind: 'dark'}) : null)));
        });
      } else {
        accrue(); const rate = prayRate(), idle = Object.keys(S.owned).filter(id => where(id) < 0);
        wrap.append(h('p', {class: 'desc', text: '일하지 않고 쉬는 신도가 자동으로 기도해 결정을 모아요. (최대 ' + T.prayCapHours + '시간분 보관)'}));
        const stored = h('div', {class: 'big'}); live.push(() => { stored.textContent = '모인 결정 ' + Math.floor(S.pray.stored) + ' · 시간당 ' + rate.toFixed(1); }); live[live.length - 1]();
        wrap.append(h('div', {class: 'sec'}, stored, btn('결정 받기', () => harvest(n), {disabled: S.pray.stored < 1})));
        wrap.append(h('div', {class: 'sec'}, h('h4', {text: '기도 중인 신도 (' + idle.length + ')'}), idle.length ? idle.map(id => belCard(id, {sub: '시간당 결정 ' + (rar(id).pray * lvMult(id)).toFixed(1)})) : h('div', {class: 'empty', text: '모든 신도가 일하는 중이에요'})));
      }
      return wrap;
    });
  }
  function openPick(n) {
    const p = S.plots[n], b = B(p.type);
    openSheet('신도 배치 · ' + b.name, () => {
      const wrap = h('div', {class: 'col'});
      const ids = Object.keys(S.owned).sort((a, c) => D.rarityOrder.indexOf(D.believers[c].rarity) - D.rarityOrder.indexOf(D.believers[a].rarity));
      ids.forEach(id => {
        const at = where(id), here = at === n, lockedAt = at >= 0 && locked(at);
        const sub = b.type === 'farm' ? h('span', {text: '예상 수확 ' + Math.max(1, Math.round(b.base * prodMult(id, p.type))) + (D.believers[id].spec === specKey(p.type) ? ' (특기!)' : '') + (at >= 0 && !here ? ' · ' + B(S.plots[at].type).name + '에서 이동' : '')}) : h('span', {text: '요리 평균 ★' + avgQ(D.believers[id].rarity) + (D.believers[id].spec === 'kitchen' ? ' (특기!)' : '')});
        wrap.append(belCard(id, {sub, dim: lockedAt || here, onclick: () => { if (here) { sfx.pop(); return; } if (assign(id, n)) { sfx.assign(); buzz(); closeSheet(); } else { sfx.nope(); toast('조리 중인 신도는 옮길 수 없어요'); } }, right: here ? h('span', {class: 'tag', text: '배치됨'}) : lockedAt ? h('span', {class: 'tag', text: '조리 중'}) : null}));
      });
      return wrap;
    });
  }
  function openBelievers() {
    openSheet('신도', () => {
      const wrap = h('div', {class: 'col'}), owned = Object.keys(S.owned), total = Object.keys(D.believers).length;
      wrap.append(h('p', {class: 'desc', text: '보유 ' + owned.length + ' / ' + total + ' · 쉬는 신도는 자동으로 기도해요 (시간당 결정 ' + prayRate().toFixed(1) + ')'}));
      owned.forEach(id => { const at = where(id); wrap.append(belCard(id, {sub: at >= 0 ? B(S.plots[at].type).name + '에서 일하는 중' : templeIdx() >= 0 ? '쉬는 중 (기도)' : '쉬는 중', onclick: () => { sfx.pop(); openLobby(id); }})); });
      return wrap;
    });
  }
  function openCodex() {
    let tab = 'bel';
    openSheet('도감', () => {
      const wrap = h('div', {class: 'col'}), tabs = h('div', {class: 'tabs'});
      [['bel', '신도'], ['skin', '스킨'], ['hid', '히든']].forEach(([k, t]) => tabs.append(h('button', {type: 'button', class: 'tab' + (tab === k ? ' on' : ''), onclick: () => { tab = k; refreshSheet(); }}, t)));
      wrap.append(tabs);
      const grid = h('div', {class: 'grid'});
      if (tab === 'bel') Object.keys(D.believers).forEach(id => { const own = !!S.owned[id], b = D.believers[id]; grid.append(h('div', {class: 'gi' + (own ? ' tap' : ' lockd') + ' r-' + b.rarity, onclick: own ? () => { sfx.pop(); openBelDetail(id, openCodex); } : null}, own ? portrait(id) : h('div', {class: 'pt', html: ART.iconLock(30)}), h('div', {class: 'nm', text: own ? b.name : '???'}), h('div', {class: 'tt', text: own ? b.title : R[b.rarity].name}))); });
      else { const src = tab === 'skin' ? D.skins : D.hidden, bag = tab === 'skin' ? S.skins : S.hidden, folder = 'items'; Object.keys(src).forEach(id => { const own = !!bag[id], img = window.ASSETS && ASSETS.items && ASSETS.items[id]; grid.append(h('div', {class: 'gi' + (own ? '' : ' lockd')}, h('div', {class: 'pt sq', html: own ? (img ? '<img src="' + img + '" alt="">' : ART.iconGem(34)) : ART.iconLock(30)}), h('div', {class: 'nm', text: own ? src[id].name : '???'}), h('div', {class: 'tt', text: own ? src[id].desc : (tab === 'skin' ? '뽑기에서 획득' : '숨겨진 아이템')}))); }); }
      wrap.append(grid); return wrap;
    });
  }
  function openGacha() {
    openSheet('뽑기 · 짱수의 부름', () => {
      const wrap = h('div', {class: 'col'}), left = Math.max(0, T.pityHero - S.pity);
      wrap.append(h('div', {class: 'banner'}, h('div', {class: 'bt', text: '짱수의 부름'}), h('div', {class: 'bs', text: '신도 · 스킨 · 히든 아이템'})),
        h('div', {class: 'sec'}, h('div', {class: 'big', text: '할로우드 이상 확정까지 ' + left + '회'}), bar((T.pityHero - left) / T.pityHero * 100)),
        h('div', {class: 'btns'}, btn('1회  🔮' + T.gachaCost, () => doPull(1), {disabled: S.res.gem < T.gachaCost}), btn('10회  🔮' + T.gachaCost10, () => doPull(10), {disabled: S.res.gem < T.gachaCost10})),
        h('div', {class: 'sec'}, h('h4', {text: '확률'}),
          h('div', {class: 'rates'}, '신도 ' + Math.round(D.gacha.cat.believer * 100) + '% · 스킨 ' + Math.round(D.gacha.cat.skin * 100) + '% · 히든 ' + Math.round(D.gacha.cat.hidden * 100) + '%'),
          h('div', {class: 'rates'}, '신도 중: ' + Object.keys(D.gacha.bel).map(k => R[k].name + ' ' + +(D.gacha.bel[k] * 100).toFixed(2) + '%').join(' · ')),
          h('div', {class: 'rates sm', text: '신도 중복 시 레벨업(최대 Lv.' + T.maxLv + '), 최대 레벨이면 결정 환급. 결정이 부족하면 요리를 봉헌하거나 신도를 쉬게 해 기도로 모으세요.'})));
      return wrap;
    });
  }
  function doPull(n) {
    const res = pull(n); if (!res) { sfx.nope(); toast('결정이 부족해요'); return; }
    sfx.gacha(); showResults(res); refreshSheet();
  }
  function showResults(list) {
    const m = $('#modal'), box = $('#modalBody'); box.replaceChildren(); m.classList.remove('hide');
    const grid = h('div', {class: 'rgrid n' + list.length});
    list.forEach((r, i) => {
      let name, sub, cls = '', art;
      if (r.kind === 'believer') { const b = D.believers[r.id]; name = b.name; sub = R[b.rarity].name + (r.isNew ? ' · NEW' : r.lvUp ? ' · Lv.' + r.lvUp : ' · 환급 🔮' + r.refund); cls = 'r-' + b.rarity; art = portrait(r.id); }
      else { const src = r.kind === 'skin' ? D.skins : D.hidden; name = src[r.id].name; sub = (r.kind === 'skin' ? '스킨' : '히든') + (r.isNew ? ' · NEW' : ' · 환급 🔮' + r.refund); cls = r.kind === 'hidden' ? 'r-paragon' : 'r-relic'; art = h('div', {class: 'pt sq', html: ART.iconGem(40)}); }
      const c = h('div', {class: 'rc ' + cls}, art, h('div', {class: 'nm', text: name}), h('div', {class: 'tt', text: sub}));
      c.style.animationDelay = (i * 110) + 'ms'; grid.append(c);
    });
    box.append(h('h3', {text: '결과'}), grid, btn('확인', () => { m.classList.add('hide'); }, {}));
  }
  function openDebug() {
    openSheet('설정', () => h('div', {class: 'col'},
      h('div', {class: 'sec'}, h('h4', {text: '캐릭터 보기'}), h('div', {class: 'btns'},
        btn(view2d ? '지금: 2D 원화 → 3D로 바꾸기' : '지금: 3D → 2D 원화로 바꾸기', () => { setView2d(!view2d); refreshSheet(); }))),
      h('p', {class: 'desc', text: '테스트용 도구예요. 정식 버전에서는 지우세요.'}),
      h('div', {class: 'btns wrapb'},
        btn('결정 +5000', () => { S.res.gem += 5000; shown.gem = S.res.gem; save(); refreshHUD(); }),
        btn('결정 +500', () => { S.res.gem += 500; shown.gem = S.res.gem; save(); refreshHUD(); }),
        btn('밀·딸기·우유 +300', () => { ['wheat', 'berry', 'milk'].forEach(k => { S.res[k] += 300; shown[k] = S.res[k]; }); save(); refreshHUD(); }),
        btn('봉인 +10단계', () => { S.seal.best = Math.min(SL.maxStage, S.seal.best + 10); save(); refreshSheet(); toast('봉인 ' + S.seal.best + '단계까지 해제'); }),
        btn('봉인 +100단계', () => { S.seal.best = Math.min(SL.maxStage, S.seal.best + 100); save(); refreshSheet(); toast('봉인 ' + S.seal.best + '단계까지 해제'); }),
        btn('시간 +1시간', () => { shiftTime(3600000); toast('1시간이 지났어요'); refreshSheet(); }),
        btn('시간 +6시간', () => { shiftTime(6 * 3600000); toast('6시간이 지났어요'); refreshSheet(); }),
        btn('모든 신도 지급', () => { Object.keys(D.believers).forEach(id => { if (!S.owned[id]) S.owned[id] = {lv: 1}; }); save(); refreshSheet(); toast('전원 지급'); }),
        btn('처음부터 다시', () => { if (confirm('저장 데이터를 지우고 처음부터 시작할까요?')) { try { localStorage.removeItem(SK); } catch (e) {} Promise.resolve(window.SANC && SANC.wipe ? SANC.wipe() : null).then(() => location.reload(), () => location.reload()); } }, {kind: 'dark'}))));
  }

  /* ---------------- 짱수의 조각 · 봉인 해제 (전투) ---------------- */
  const sealPow = id => R[D.believers[id].rarity].power * lvMult(id);
  const bless = k => Math.min(SL.blessMax, Math.pow(SL.bless[k].eff, S.bless[k]));
  const blessFull = k => bless(k) >= SL.blessMax;
  const blessCost = k => Math.ceil(SL.bless[k].base * Math.pow(SL.bless[k].costGrow, S.bless[k]));
  const buffOn = () => !!(S.buff && S.buff.left > 0);
  const buffM = k => 1 + (buffOn() ? (S.buff[k] || 0) : 0);
  const unitOf = id => ({
    id, name: D.believers[id].name, rarity: D.believers[id].rarity,
    maxHp: Math.max(1, Math.round(SL.unit.hp * sealPow(id) * bless('hp') * buffM('hp'))),
    atk: Math.max(1, Math.round(SL.unit.atk * sealPow(id) * bless('atk') * buffM('atk')))
  });
  const enemyScale = k => 1 + SL.growth * (k - 1);
  const isBoss = k => k % SL.boss.every === 0;
  const enemyOf = k => {
    const e = enemyScale(k), b = isBoss(k);
    return {name: b ? '봉인수호자 #' + k : '봉인의 그림자 #' + k, boss: b,
      maxHp: Math.max(1, Math.round(SL.enemy.hp * e * (b ? SL.boss.hp : 1))), atk: Math.max(1, Math.round(SL.enemy.atk * e * (b ? SL.boss.atk : 1)))};
  };
  const strongFirst = (a, c) => sealPow(c) - sealPow(a);
  const partyIds = () => {
    S.party = S.party.filter(id => S.owned[id]).slice(0, SL.partySize);
    if (!S.party.length) S.party = Object.keys(S.owned).sort(strongFirst).slice(0, SL.partySize);
    return S.party;
  };
  /* 평균값으로 돌려 본 예상 도달 단계 (체력 이어짐·회복 포함, 적은 앞줄부터 때림) */
  /* 단계별 디버프 세기 (0 = 없음) */
  function debuffAt(k) {
    const o = {};
    Object.keys(SL.debuff).forEach(key => { const d = SL.debuff[key]; o[key] = k < d.from ? 0 : Math.min(d.max, d.per * (k - d.from + 1)); });
    return o;
  }
  const healAt = k => SL.run.heal * (1 - debuffAt(k).curse);
  const debuffText = k => {
    const o = debuffAt(k), pct = x => +(x * 100).toFixed(1) + '%', t = [];
    if (o.weak) t.push(SL.debuff.weak.name + ' 공격 -' + pct(o.weak));
    if (o.curse) t.push(SL.debuff.curse.name + ' 회복 -' + pct(o.curse));
    if (o.poison) t.push(SL.debuff.poison.name + ' 매 라운드 체력 -' + pct(o.poison));
    return t.join(' · ');
  };
  function poisonTick(units, k) { const p = debuffAt(k).poison; if (p) units.forEach(u => { if (u.hp > 0) u.hp = Math.max(0, u.hp - Math.max(1, Math.round(u.maxHp * p))); }); }
  function estimateReach(ids) {
    const us = ids.map(id => { const u = unitOf(id); u.hp = u.maxHp; return u; });
    for (let k = 1; k <= SL.maxStage; k++) {
      const en = enemyOf(k), weak = 1 - debuffAt(k).weak; let hp = en.maxHp, ok = false;
      for (let r = 1; r <= SL.maxRounds; r++) {
        hp -= us.reduce((s, u) => s + (u.hp > 0 ? u.atk : 0), 0) * weak;
        if (hp <= 0) { ok = true; break; }
        const t = us.find(u => u.hp > 0); if (!t) break;
        t.hp = Math.max(0, t.hp - en.atk);
        poisonTick(us, k);
        if (us.every(u => u.hp <= 0)) break;
      }
      if (!ok) return k - 1;
      us.forEach(u => { if (u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * healAt(k))); });
    }
    return SL.maxStage;
  }

  /* 보상: 배율을 곱한 기대값 (소수는 S.frac에 모았다가 1이 넘으면 지급) */
  function sealRewardOf(k) {
    const rw = SL.reward, boss = isBoss(k), m = (boss ? rw.bossMult : 1) * SL.rewardMult;
    return {gem: (rw.gemBase + rw.gemPer * k) * m, res: (rw.resBase + rw.resPer * k) * m, boss};
  }
  const gainFrac = (key, x) => { S.frac = S.frac || {}; S.frac[key] = (S.frac[key] || 0) + x; const n = Math.floor(S.frac[key] + 1e-9); S.frac[key] -= n; S.res[key] += n; return n; };
  const resultLine = r => {
    if (r.kind === 'believer') { const b = D.believers[r.id]; return '🙏 ' + b.name + ' (' + R[b.rarity].name + ') ' + (r.isNew ? 'NEW!' : r.lvUp ? 'Lv.' + r.lvUp : '환급 🔮' + r.refund); }
    const src = r.kind === 'skin' ? D.skins : D.hidden; return (r.kind === 'skin' ? '🎨 스킨 · ' : '🎁 히든 · ') + src[r.id].name + (r.isNew ? ' NEW!' : ' (중복 환급 🔮' + r.refund + ')');
  };
  function sealGrant(k) {
    const rw = sealRewardOf(k), lines = [], extra = [], got = {gem: 0, res: 0};
    got.gem = gainFrac('gem', rw.gem);
    const rs = ['wheat', 'berry', 'milk'].map(r => gainFrac(r, rw.res)); got.res = rs[0] + rs[1] + rs[2];
    if (k % 100 === 0) got.gem += gainFrac('gem', (100 + Math.round(k / 5)) * SL.rewardMult);
    if (got.gem) lines.push('🔮 결정 +' + fmtN(got.gem));
    if (got.res) lines.push('밀 +' + rs[0] + ' · 딸기 +' + rs[1] + ' · 우유 +' + rs[2]);
    if (!got.gem && !got.res) lines.push('보상이 작아서 소수로 모아 두었어요 (1이 되면 지급)');
    if (rw.boss) lines.push('🧩 짱수의 조각 #' + (k / SL.boss.every) + ' 회수!');
    if (k % 100 === 0 && Math.random() < SL.dropChance) {
      const cat = Math.random() < .5 ? 'skin' : 'hidden', src = cat === 'skin' ? D.skins : D.hidden, ids = Object.keys(src);
      const l = resultLine(grantItem(cat, ids[Math.floor(Math.random() * ids.length)])); lines.push(l); extra.push(l);
    }
    if (k === SL.maxStage || (k % 1000 === 0 && Math.random() < SL.dropChance)) {
      const rr = k === SL.maxStage ? 'eldritch' : pickW(SL.reward.big1000), pool = Object.keys(D.believers).filter(id => D.believers[id].rarity === rr);
      const l = resultLine(grantBeliever(pool[Math.floor(Math.random() * pool.length)])); lines.push(l); extra.push(l);
    }
    if (k === SL.maxStage) lines.push('✨ 짱수의 조각이 모두 모였다. 3차 휴면기가 끝난다…');
    Object.keys(S.res).forEach(r => { shown[r] = S.res[r]; });
    return {lines, got, extra};
  }

  let run = null, bt = null, btTimer = 0, btUI = null, sealTab = 'fight';
  const stopBattle = () => { clearInterval(btTimer); btTimer = 0; };
  function newRun() {
    const ids = partyIds(); if (!ids.length) return false;
    run = {stage: 1, units: ids.map(id => { const u = unitOf(id); u.hp = u.maxHp; return u; }), tot: {gem: 0, res: 0, cleared: 0, drops: []}, over: false, done: false};
    return true;
  }
  function startBattle() {
    if (!run || run.over || run.done) return false;
    const en = enemyOf(run.stage); en.hp = en.maxHp;
    bt = {stage: run.stage, units: run.units, enemy: en, round: 0, over: false, win: false, last: null, lines: []};
    return true;
  }
  function endBattle(win, timeout) {
    bt.over = true; bt.win = win; bt.timeout = !!timeout;
    if (win) {
      S.seal.best = Math.max(S.seal.best, bt.stage);
      const g = sealGrant(bt.stage); bt.lines = g.lines; run.tot.gem += g.got.gem; run.tot.res += g.got.res; run.tot.cleared++; run.tot.drops.push(...g.extra);
      run.units.forEach(u => { if (u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * healAt(bt.stage))); });
      if (buffOn()) { S.buff.left--; if (S.buff.left <= 0) S.buff = null; }
      run.stage = bt.stage + 1; if (run.stage > SL.maxStage) run.done = true;
    } else run.over = true;
    save(); refreshHUD();
  }
  function battleRound() {
    if (!bt || bt.over) return;
    bt.round++;
    const dealt = bt.units.reduce((s, u) => s + (u.hp > 0 ? u.atk : 0), 0), dmg = Math.max(1, Math.round(dealt * (1 - debuffAt(bt.stage).weak) * (0.9 + Math.random() * 0.2)));
    bt.enemy.hp = Math.max(0, bt.enemy.hp - dmg); bt.last = {dmg, taken: 0, target: ''};
    if (bt.enemy.hp <= 0) { endBattle(true); return; }
    const alive = bt.units.filter(u => u.hp > 0), tgt = alive[Math.floor(Math.random() * alive.length)];
    const ed = Math.max(1, Math.round(bt.enemy.atk * (0.9 + Math.random() * 0.2)));
    tgt.hp = Math.max(0, tgt.hp - ed); bt.last.taken = ed; bt.last.target = tgt.name;
    poisonTick(bt.units, bt.stage);
    if (bt.units.every(u => u.hp <= 0)) endBattle(false); else if (bt.round >= SL.maxRounds) endBattle(false, true);
  }
  function paintBattle() {
    if (!bt || !btUI) return;
    const e = bt.enemy; btUI.eBar.style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + '%';
    btUI.eTxt.textContent = fmtN(e.hp) + ' / ' + fmtN(e.maxHp) + ' · 공격 ' + fmtN(e.atk);
    bt.units.forEach((u, i) => { const r = btUI.units[i]; if (!r) return; r.bar.style.width = clamp(u.hp / u.maxHp * 100, 0, 100) + '%'; r.txt.textContent = fmtN(u.hp) + '/' + fmtN(u.maxHp); r.box.classList.toggle('dead', u.hp <= 0); });
    btUI.log.textContent = !bt.last ? '전투 준비…' : '아군 ' + fmtN(bt.last.dmg) + ' 피해!' + (bt.last.taken ? '  ' + bt.last.target + ' ' + fmtN(bt.last.taken) + ' 피해' : '') + '  (라운드 ' + bt.round + '/' + SL.maxRounds + ')';
  }
  function runBattle() { stopBattle(); btTimer = setInterval(btStep, S.seal.fast ? 80 : 420); }
  function btStep() {
    if (!bt || bt.over) { stopBattle(); return; }
    if (!btUI || !btUI.arena.isConnected) { stopBattle(); bt = null; return; }
    battleRound(); paintBattle(); animBattle();
    if (bt.over) { stopBattle(); onBattleEnd(); }
  }
  /* 라운드마다 아군은 적에게 돌진, 적은 흔들리고, 맞은 신도는 붉게 번쩍 */
  function animBattle() {
    const ms = S.seal.fast ? 70 : 320, shake = [0, -8, 8, -4, 0].map(x => ({transform: 'translateX(' + x + 'px)'}));
    const enemy = btUI.arena.querySelector('.ebox'); if (enemy.animate) enemy.animate(shake, {duration: ms, delay: ms / 3});
    btUI.units.forEach((r, i) => {
      const u = bt.units[i]; if (!r.box.animate) return;
      if (u.hp > 0) r.box.animate([{transform: 'none'}, {transform: 'translateY(-16px) scale(1.08)'}, {transform: 'none'}], {duration: ms});
      if (bt.last && bt.last.taken && u.name === bt.last.target) r.box.firstChild.animate([{filter: 'none'}, {filter: 'brightness(.7) sepia(1) saturate(6) hue-rotate(-40deg)'}, {filter: 'none'}], {duration: ms, delay: ms / 2});
    });
  }
  function onBattleEnd() {
    if (bt.win) { sfx.build(); buzz(); } else sfx.nope();
    refreshSheet();
    if (bt.win && run && !run.done && S.seal.auto) {
      setTimeout(() => { if (run && !run.over && !run.done && bt && bt.over && bt.win && S.seal.auto && cur && sealTab === 'fight' && $('#btArena')) { startBattle(); refreshSheet(); runBattle(); } }, S.seal.fast ? 350 : 900);
    }
  }
  function eatDish(key) {
    const [rid, q] = key.split(':'), r = D.recipes[rid]; if (!S.dishes[key]) return false;
    const m = T.qualityMult[q], b = {left: SL.buffStages, name: r.name + ' ★' + q, atk: (r.buff.atk || 0) * m, hp: (r.buff.hp || 0) * m};
    S.dishes[key]--; if (S.dishes[key] <= 0) delete S.dishes[key]; S.buff = b; save(); return b;
  }
  function buyBless(k, n) {
    let c = 0; while (c < n && !blessFull(k) && S.res.gem >= blessCost(k)) { S.res.gem -= blessCost(k); S.bless[k]++; c++; }
    if (c) { shown.gem = S.res.gem; save(); refreshHUD(); } return c;
  }
  const pct = v => '+' + Math.round(v * 100) + '%';
  const buffStr = b => [b.atk ? '공격 ' + pct(b.atk) : '', b.hp ? '체력 ' + pct(b.hp) : ''].filter(Boolean).join(' · ');

  function sealHeader() {
    const done = S.seal.best >= SL.maxStage;
    return h('div', {class: 'banner sealb'}, h('div', {class: 'bt', text: run ? '던전 ' + Math.min(run.stage, SL.maxStage).toLocaleString() + '단계' : (done ? '모든 봉인 해제!' : '봉인의 던전')}),
      h('div', {class: 'bs', text: '최고 기록 ' + S.seal.best.toLocaleString() + '단계 · 조각 ' + Math.floor(S.seal.best / SL.boss.every).toLocaleString() + '개' + (run ? ' · 이번 도전 ' + run.tot.cleared + '단계 클리어' : '')}));
  }
  const unitPic = (id, r) => { const a = window.ASSETS && ASSETS.believers && ASSETS.believers[id]; return a && a.portrait ? '<img src="' + a.portrait + '" alt="" draggable="false" onerror="this.remove()">' : ART.portraitSvg(r.color, r.color2); };
  function arenaView() {
    const e = bt.enemy, eBar = h('i'), eTxt = h('div', {class: 'tt'}), log = h('div', {class: 'btlog'});
    const arena = h('div', {class: 'arena', id: 'btArena'},
      h('div', {class: 'ebox' + (e.boss ? ' boss' : '')}, h('div', {class: 'nm', text: (e.boss ? '👁 ' : '') + e.name}), h('div', {class: 'hpbar'}, eBar), eTxt));
    const row = h('div', {class: 'urow'}); btUI = {arena, eBar, eTxt, log, units: []};
    bt.units.forEach(u => {
      const bar = h('i'), txt = h('div', {class: 'tt'}), r = R[u.rarity];
      const box = h('div', {class: 'ubox r-' + u.rarity}, h('div', {class: 'uic', html: unitPic(u.id, r)}), h('div', {class: 'nm', text: u.name}), h('div', {class: 'hpbar sm'}, bar), txt, h('div', {class: 'tt', text: '공격 ' + fmtN(u.atk)}));
      row.append(box); btUI.units.push({box, bar, txt});
    });
    arena.append(row, log); paintBattle(); return arena;
  }
  function dishSection() {
    const dk = Object.keys(S.dishes), sec = h('div', {class: 'sec'}, h('h4', {text: '도시락 (전투 버프)'}));
    sec.append(h('div', {class: 'tt', text: buffOn() ? '적용 중: ' + S.buff.name + ' — ' + buffStr(S.buff) + ' · 남은 승리 ' + S.buff.left + '회' : '요리를 먹으면 ' + SL.buffStages + '번 승리할 때까지 전투 능력치가 올라가요. (새로 먹으면 덮어씀)'}));
    if (!dk.length) sec.append(h('div', {class: 'empty', text: '요리가 없어요. 공동주방에서 만들어 보세요'}));
    dk.sort().forEach(k => {
      const [rid, q] = k.split(':'), r = D.recipes[rid], m = T.qualityMult[q];
      sec.append(h('div', {class: 'item'}, h('div', {class: 'ico', html: ART.iconDish(34)}), h('div', {class: 'ct'}, h('div', {class: 'nm', text: r.name + ' ★' + q + ' ×' + S.dishes[k]}), h('div', {class: 'tt', text: buffStr({atk: (r.buff.atk || 0) * m, hp: (r.buff.hp || 0) * m})})),
        btn('먹기', () => { eatDish(k); sfx.assign(); toast('도시락 효과 적용!'); refreshSheet(); }, {small: true})));
    });
    return sec;
  }
  const fmtF = v => v >= 100 ? fmtN(Math.round(v)) : String(Math.round(v * 100) / 100);
  const leaveRun = () => { stopBattle(); bt = null; run = null; refreshSheet(); };
  const enterRun = () => { if (newRun() && startBattle()) { refreshSheet(); runBattle(); } else { sfx.nope(); toast('출전할 신도가 없어요'); } };
  function sealFight() {
    const wrap = h('div', {class: 'col'}), ids = partyIds();
    wrap.append(sealHeader());
    if (run && bt) {
      wrap.append(arenaView());
      if (debuffText(bt.stage)) wrap.append(h('div', {class: 'sec lose'}, h('div', {class: 'tt', text: '디버프 · ' + debuffText(bt.stage)})));
      if (!bt.over) wrap.append(h('div', {class: 'btns'}, btn('던전 포기', leaveRun, {kind: 'dark'})));
      else if (bt.win) {
        wrap.append(h('div', {class: 'sec win'}, h('div', {class: 'big', text: '봉인 ' + bt.stage.toLocaleString() + ' 해제!'}), ...bt.lines.map(l => h('div', {class: 'tt', text: l})),
          h('div', {class: 'tt', text: healAt(bt.stage) ? '살아있는 신도가 체력을 ' + +(healAt(bt.stage) * 100).toFixed(2) + '% 회복했어요' : '저주 때문에 체력이 회복되지 않았어요'})));
        wrap.append(h('div', {class: 'btns'}, run.done ? null : btn('다음 단계 (' + run.stage.toLocaleString() + ')', () => { startBattle(); refreshSheet(); runBattle(); }), btn('던전 나가기', leaveRun, {kind: 'dark'})));
      } else {
        wrap.append(h('div', {class: 'sec lose'}, h('div', {class: 'big', text: bt.timeout ? '시간 초과… 던전 종료' : '전멸… 던전 종료'}),
          h('div', {class: 'tt', text: '이번 도전: ' + run.tot.cleared.toLocaleString() + '단계 클리어 (최고 기록 ' + S.seal.best.toLocaleString() + '단계)'}),
          h('div', {class: 'tt', text: '얻은 보상: 🔮 +' + fmtN(run.tot.gem) + ' · 재료 +' + fmtN(run.tot.res) + ' (밀·딸기·우유 각각)'}),
          ...run.tot.drops.map(l => h('div', {class: 'tt', text: l})),
          h('div', {class: 'tt', text: '던전은 다시 들어가면 1단계부터 시작해요. 가호를 올리거나 파티·도시락을 바꿔 보세요.'})));
        wrap.append(h('div', {class: 'btns'}, btn('다시 입장', enterRun), btn('나가기', leaveRun, {kind: 'dark'})));
      }
    } else {
      const us = ids.map(unitOf), hp = us.reduce((s, u) => s + u.maxHp, 0), atk = us.reduce((s, u) => s + u.atk, 0), reach = estimateReach(ids), rw = sealRewardOf(1), inv = Math.round(1 / SL.rewardMult), ch = Math.round(SL.dropChance * 100);
      wrap.append(h('div', {class: 'sec'}, h('h4', {text: '봉인의 던전'}),
        h('div', {class: 'tt', text: '들어갈 때마다 1단계부터 다시 시작해요. 체력은 다음 단계로 이어지고, 승리하면 ' + Math.round(SL.run.heal * 100) + '% 회복해요. 쓰러진 신도는 이번 도전이 끝날 때까지 돌아오지 않아요.'}),
        h('div', {class: 'tt', text: '우리 파티(' + ids.length + '명) 체력 ' + fmtN(hp) + ' · 공격/라운드 ' + fmtN(atk)}),
        h('div', {class: 'tt', text: '깊이 갈수록 디버프: ' + Object.values(SL.debuff).map(d => d.from + '단계부터 ' + d.name).join(', ')}),
        h('div', {class: 'big', text: '예상 도달: 약 ' + reach.toLocaleString() + '단계'})));
      wrap.append(h('div', {class: 'sec'}, h('h4', {text: '보상 (×1/' + inv + ')'}),
        h('div', {class: 'tt', text: '1단계 클리어: 🔮 ' + fmtF(rw.gem) + ' · 밀/딸기/우유 ' + fmtF(rw.res) + ' (소수는 모아서 지급)'}),
        h('div', {class: 'tt', text: '보스(10단계마다) ×' + SL.reward.bossMult + ' · 100단계마다 ' + ch + '% 스킨/히든 · 1000단계마다 ' + ch + '% 신도'})));
      wrap.append(h('div', {class: 'btns'}, btn('던전 입장', enterRun)));
    }
    wrap.append(h('div', {class: 'btns'},
      btn('자동 진행: ' + (S.seal.auto ? 'ON' : 'OFF'), () => { S.seal.auto = !S.seal.auto; save(); refreshSheet(); if (S.seal.auto && bt && bt.over && bt.win) onBattleEnd(); }, {kind: S.seal.auto ? 'gold' : 'dark', small: true}),
      btn('속도: ' + (S.seal.fast ? '빠르게' : '보통'), () => { S.seal.fast = !S.seal.fast; save(); if (bt && !bt.over) runBattle(); refreshSheet(); }, {kind: 'dark', small: true})));
    if (!bt || bt.over) wrap.append(dishSection());
    return wrap;
  }
  function sealBless() {
    const wrap = h('div', {class: 'col'});
    wrap.append(h('p', {class: 'desc', text: '짱수의 결정으로 파티 전원을 영구 강화해요. 최대 ×' + SL.blessMax + '까지예요. 레벨이 오를수록 효과는 ×' + SL.bless.atk.eff + '배씩 복리로, 비용도 ×' + SL.bless.atk.costGrow + '배씩 늘어나요.'}));
    ['atk', 'hp'].forEach(k => {
      const c = blessCost(k), full = blessFull(k);
      wrap.append(h('div', {class: 'sec'}, h('div', {class: 'nm', text: SL.bless[k].name + ' Lv.' + S.bless[k]}), h('div', {class: 'tt', text: '현재 ' + (k === 'atk' ? '공격' : '체력') + ' ×' + bless(k).toFixed(2) + (full ? ' (최대)' : ' → 다음 레벨 ×' + (bless(k) * SL.bless[k].eff).toFixed(2))}),
        h('div', {class: 'btns'}, btn('+1  🔮' + fmtN(c), () => { if (buyBless(k, 1)) { sfx.coin(); refreshSheet(); } else { sfx.nope(); toast('결정이 부족해요'); } }, {disabled: full || S.res.gem < c}),
          btn('+10', () => { const n = buyBless(k, 10); if (n) { sfx.coin(); toast(SL.bless[k].name + ' +' + n); refreshSheet(); } else { sfx.nope(); toast('결정이 부족해요'); } }, {kind: 'dark', disabled: full || S.res.gem < c}))));
    });
    return wrap;
  }
  function sealParty() {
    const wrap = h('div', {class: 'col'}), ids = partyIds();
    wrap.append(h('p', {class: 'desc', text: '출전 파티는 최대 ' + SL.partySize + '명이에요. 일하거나 기도 중인 신도도 전투에 나갈 수 있어요.'}));
    wrap.append(h('div', {class: 'btns'}, btn('자동 편성 (최강 ' + SL.partySize + '명)', () => { S.party = Object.keys(S.owned).sort(strongFirst).slice(0, SL.partySize); save(); sfx.assign(); refreshSheet(); }, {kind: 'dark', small: true})));
    Object.keys(S.owned).sort(strongFirst).forEach(id => {
      const on = ids.includes(id), u = unitOf(id);
      wrap.append(belCard(id, {sub: '체력 ' + fmtN(u.maxHp) + ' · 공격 ' + fmtN(u.atk), dim: false,
        right: btn(on ? '해제' : '출전', () => { if (on) { if (S.party.length <= 1) { sfx.nope(); toast('최소 1명은 출전해야 해요'); return; } S.party = S.party.filter(x => x !== id); } else { if (S.party.length >= SL.partySize) { sfx.nope(); toast('파티가 가득 찼어요'); return; } S.party.push(id); } save(); sfx.assign(); refreshSheet(); }, {small: true, kind: on ? 'dark' : 'gold'})}));
    });
    return wrap;
  }
  function openSeal() {
    stopBattle(); bt = null; run = null; sealTab = 'fight';
    openSheet('짱수의 조각 · 봉인 해제', () => {
      const wrap = h('div', {class: 'col'}), tabs = h('div', {class: 'tabs'});
      [['fight', '던전'], ['bless', '가호'], ['party', '파티']].forEach(([k, t]) => tabs.append(h('button', {type: 'button', class: 'tab' + (sealTab === k ? ' on' : ''), onclick: () => { if (k !== sealTab) { stopBattle(); bt = null; run = null; sealTab = k; refreshSheet(); } }}, t)));
      wrap.append(tabs, sealTab === 'fight' ? sealFight() : sealTab === 'bless' ? sealBless() : sealParty());
      return wrap;
    });
  }

  /* ---------------- 캐릭터 소개 ---------------- */
  const SPEC_LABEL = {wheat: '밀밭', berry: '딸기 농원', milk: '목장', kitchen: '공동주방', temple: '신전'};
  function openBelDetail(id, back) {
    const b = D.believers[id], r = rar(id);
    openSheet(b.name, () => {
      const o = S.owned[id] || {lv: 1}, a = window.ASSETS && ASSETS.believers && ASSETS.believers[id], u = unitOf(id), wrap = h('div', {class: 'col'});
      const flat = use2d(id), pic = flat ? a.art : a && a.portrait;
      wrap.append(h('div', {class: 'detail r-' + b.rarity}, pic ? (() => { const im = h('img', {class: 'bigpt', src: pic, alt: b.name, draggable: 'false'}); im.addEventListener('error', () => { const f = h('div', {class: 'bigpt svg', html: ART.portraitSvg(r.color, r.color2)}); im.replaceWith(f); }); return im; })() : h('div', {class: 'bigpt svg', html: ART.portraitSvg(r.color, r.color2)})));
      if (!flat && a && a.model && window.SANC3D) SANC3D.view(wrap.firstChild, a.model);
      wrap.append(h('div', {class: 'sec'},
        h('div', {class: 'row'}, h('i', {class: 'chip rr-' + b.rarity, text: r.name}), stars(b.rarity), h('span', {class: 'lv', text: 'Lv.' + o.lv + '/' + T.maxLv})),
        h('div', {class: 'tt', text: b.title}),
        h('div', {class: 'tt', text: '전투 체력 ' + fmtN(u.maxHp) + ' · 공격 ' + fmtN(u.atk) + ' · 특기 ' + (SPEC_LABEL[b.spec] || '-')})));
      [['소개', b.intro], ['일반 특성', b.trait], ['전투 특성', b.combat]].forEach(([t, v]) => { if (v) wrap.append(h('div', {class: 'sec'}, h('h4', {text: t}), h('p', {class: 'prose', text: v}))); });
      wrap.append(h('div', {class: 'btns'}, btn('← 목록으로', () => { sfx.back(); if (back) back(); else closeSheet(); }, {kind: 'dark'})));
      return wrap;
    });
  }

  /* ---------------- 신도 로비 / 2D·3D 보기 ---------------- */
  const V2D = 'sanc_view2d';
  let view2d = false; try { view2d = localStorage.getItem(V2D) === '1'; } catch (e) {}
  const setView2d = v => { view2d = v; try { localStorage.setItem(V2D, v ? '1' : '0'); } catch (e) {} };
  const assetOf = id => (window.ASSETS && ASSETS.believers && ASSETS.believers[id]) || {};
  const use2d = id => !!assetOf(id).art && (view2d || !!assetOf(id).prefer2d);
  function openLobby(id) {
    const b = D.believers[id], a = assetOf(id), old = $('#lobby'); if (old) old.remove();
    let flat = use2d(id);
    const stage = h('div', {class: 'lbStage'}), story = h('div', {class: 'lbStory hide'});
    const parts = [['소개', b.intro], ['일반 특성', b.trait], ['전투 특성', b.combat]].filter(p => p[1]);
    (parts.length ? parts : [['서사', '아직 준비 중이에요']]).forEach(([t, v]) => story.append(h('h4', {text: t}), h('p', {class: 'prose', text: v})));
    const paint = () => {
      const src = flat ? a.art : a.portrait;
      const pic = src ? h('img', {class: 'lbPic', src, alt: b.name}) : h('div', {class: 'lbPic', html: ART.portraitSvg(rar(id).color, rar(id).color2)});
      stage.replaceChildren(pic);
      if (!flat && a.model && window.SANC3D) SANC3D.view(stage, a.model, {idle: true});
      mode.textContent = flat ? '3D로 보기' : '2D로 보기';
    };
    const mode = btn('', () => { if (!a.art) { sfx.nope(); toast('2D 원화를 준비 중이에요'); return; } flat = !flat; sfx.pop(); paint(); });
    const box = h('div', {id: 'lobby', class: 'lobby'},
      h('div', {class: 'lbHead'}, h('b', {text: b.name}), h('span', {text: b.title})), stage, story,
      h('div', {class: 'btns wrapb lbBtns'}, btn('서사 보기', () => { sfx.pop(); story.classList.toggle('hide'); }), mode,
        btn('개발중', notYet, {kind: 'dark'}), btn('개발중', notYet, {kind: 'dark'}), btn('개발중', notYet, {kind: 'dark'}),
        btn('← 돌아가기', () => { sfx.back(); box.remove(); }, {kind: 'dark'})));
    $('#sheetWrap').parentNode.append(box); paint(); sfx.pop();
  }

  function openAccount() {
    openSheet('계정', () => {
      const A = window.SANC || {}, u = A.user, wrap = h('div', {class: 'col'});
      wrap.append(h('div', {class: 'sec'}, h('div', {class: 'nm', text: u ? u.name : '게스트'}),
        h('div', {class: 'tt', text: u ? '생츄어리 전용 계정 · 짱수교 사이트 계정과는 별개예요' : '게스트로 플레이 중 · 이 기기의 브라우저에만 저장돼요'}),
        u ? h('div', {class: 'tt', text: A.status || '진행 상황은 자동으로 클라우드에 저장돼요'}) : null));
      wrap.append(h('div', {class: 'btns v'},
        u ? btn('지금 저장', async () => { save(); if (A.flush) await A.flush(); toast('저장했어요'); refreshSheet(); }) : null,
        btn(u ? '로그아웃' : '로그인 / 가입하기', () => { if (u && A.logout) A.logout(); else location.reload(); }, {kind: 'dark'})));
      return wrap;
    });
  }

  /* ---------------- 입력 ---------------- */
  function onPlot(n) {
    if (moved) return; audio();
    const p = S.plots[n];
    if (!p) { openBuild(n); return; }
    const b = B(p.type);
    if (b.type === 'farm') { if (p.ready) harvest(n); else openFarm(n); }
    else if (b.type === 'kitchen') { if (p.job && p.job.done) harvest(n); else openKitchen(n); }
    else openTemple(n);
  }
  const press = (el, fn) => { el.addEventListener('click', fn); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
  D.plots.forEach((_, n) => {
    press($('#pl_' + n), () => onPlot(n));
    press($('#sl_' + n), () => { if (moved) return; audio(); sfx.pop(); openPick(n); });
    press($('#rd_' + n), () => { if (moved) return; audio(); harvest(n); });
    press($('#w_' + n), () => { if (moved) return; audio(); if (S.plots[n] && S.plots[n].worker) openPick(n); });
  });
  press($('#navBuild'), () => {
    audio(); sfx.pop(); const n = S.plots.findIndex(p => !p);
    if (n < 0) { toast('지을 수 있는 빈 터가 없어요'); return; }
    focusPlot(n); toast('빈 터(+)를 눌러 건물을 지어요');
  });
  press($('#navBel'), () => { audio(); openBelievers(); });
  press($('#navDraw'), () => { audio(); openGacha(); });
  press($('#navSeal'), () => { audio(); openSeal(); });
  press($('#navBook'), () => { audio(); openCodex(); });
  press($('#gearBtn'), () => { audio(); openDebug(); });
  press($('#sheetClose'), () => { sfx.back(); closeSheet(); });
  $('#sheetBack').addEventListener('click', () => { sfx.back(); closeSheet(); });
  $('#sndBtn').addEventListener('click', () => { S.muted = !S.muted; save(); paintSnd(); if (!S.muted) sfx.pop(); });
  function paintSnd() { $('#sndBtn').innerHTML = ART.iconSound(!S.muted); $('#sndBtn').setAttribute('aria-pressed', String(S.muted)); $('#sndBtn').setAttribute('aria-label', S.muted ? '소리 켜기' : '소리 끄기'); }
  ['wheat', 'berry', 'milk', 'gem'].forEach(r => { $('#ico_' + r).innerHTML = readyIcon[r](38); });
  $('#backBtn').innerHTML = ART.iconBack(); $('#gearBtn').innerHTML = ART.iconGear(24); $('#closeIco').innerHTML = ART.iconClose(20);
  $('#navBuildIco').innerHTML = ART.iconBuild(38); $('#navBelIco').innerHTML = ART.iconUsers(38); $('#navDrawIco').innerHTML = ART.iconDraw(38); $('#navBookIco').innerHTML = ART.iconBook(38); $('#navSealIco').innerHTML = ART.iconSeal(38);
  $('#pface').innerHTML = ART.portraitSvg(R.ashen.color, R.ashen.color2);
  $('#sheetClose').setAttribute('aria-label', '닫기');
  { const pf = $('.profile'); $('.pname').textContent = (window.SANC && SANC.user ? SANC.user.name : '짱수교') + ' 마을'; pf.setAttribute('role', 'button'); pf.setAttribute('tabindex', '0'); pf.style.cursor = 'pointer'; press(pf, () => { audio(); openAccount(); }); }
  paintSnd(); applyCam();

  /* ---------------- 시작 ---------------- */
  D.plots.forEach((_, n) => renderPlot(n));
  accrue(); S.plots.forEach(p => { if (isFarm(p) && p.worker && !p.ready && p.startAt && progress(p) >= B(p.type).cycle) { p.ready = true; p.pending = yieldOf(p); p.acc = 0; p.startAt = null; } if (p && p.type === 'kitchen' && p.job && !p.job.done && now() >= p.job.startAt + p.job.dur) p.job.done = true; });
  save(); syncAll(); refreshHUD(); coach();
  setInterval(tick, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  const loop = t => { growVis(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  /* 테스트/교체 작업용 */
  window.__game = {S: () => S, D, openBelDetail, sanitize, newRun, startBattle, battleRound, sealRewardOf, estimateReach, run: () => run, enemyOf, unitOf, buyBless, eatDish, openSeal, sealGrant, bt: () => bt, build, assign, harvest, startCook, offer, pull, shiftTime, tick, accrue, prayRate, prodMult, where, openBuild, openKitchen, openTemple, openGacha, openCodex, openBelievers, openPick, openFarm, closeSheet, shown};
})();
