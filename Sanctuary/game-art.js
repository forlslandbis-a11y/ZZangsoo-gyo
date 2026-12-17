const OUT = '#4A3028';
const ART = (() => {
  const st = (w = 2.6, extra = '') => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;
  /* ---------- 사선(아이소메트릭) 좌표 ---------- */
  const TW = 64, TH = 32, OX = 200, OY = 156;
  const iso = (gx, gy, z = 0) => [OX + (gx - gy) * TW / 2, OY + (gx + gy) * TH / 2 - z];
  const P = (a) => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const poly = (pts, fill, extra = '') => `<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;
  const quadP = (x0, y0, x1, y1, z = 0) => [iso(x0, y0, z), iso(x1, y0, z), iso(x1, y1, z), iso(x0, y1, z)];
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let seed = 7;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

  const defs = `<defs>
    <radialGradient id="gSkin" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFF4E4"/><stop offset=".6" stop-color="#FCE0C2"/><stop offset="1" stop-color="#F0C69C"/></radialGradient>
    <radialGradient id="gBlush" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F08A7A" stop-opacity=".4"/><stop offset="1" stop-color="#F08A7A" stop-opacity="0"/></radialGradient>
    <linearGradient id="gIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E2B1E"/><stop offset=".55" stop-color="#8A4E30"/><stop offset="1" stop-color="#C98349"/></linearGradient>
    <linearGradient id="gIrisTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E4A5E"/><stop offset=".55" stop-color="#2C8AA8"/><stop offset="1" stop-color="#7BD3E6"/></linearGradient>
    <linearGradient id="gHairGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE48E"/><stop offset="1" stop-color="#F0B03A"/></linearGradient>
    <linearGradient id="gHairBrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A5F34"/><stop offset="1" stop-color="#6C3E22"/></linearGradient>
    <linearGradient id="gHairSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#B9C6DE"/></linearGradient>
    <linearGradient id="gCream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#E9D2A4"/></linearGradient>
    <linearGradient id="gRobeTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BC3D4"/><stop offset="1" stop-color="#2A8199"/></linearGradient>
    <linearGradient id="gApron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED979"/><stop offset="1" stop-color="#5EAE55"/></linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEB94"/><stop offset=".55" stop-color="#FFD04F"/><stop offset="1" stop-color="#E5A12A"/></linearGradient>
    <linearGradient id="gCape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E63D6"/><stop offset="1" stop-color="#3B2F8F"/></linearGradient>
    <linearGradient id="gStraw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DC93"/><stop offset="1" stop-color="#DDA94E"/></linearGradient>
    <linearGradient id="gBoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B27648"/><stop offset="1" stop-color="#80502F"/></linearGradient>
    <linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FCBF7"/><stop offset="1" stop-color="#2F9EE4"/></linearGradient>
    <linearGradient id="gWallL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7C4"/><stop offset="1" stop-color="#E2C791"/></linearGradient>
    <linearGradient id="gWallR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDBF8D"/><stop offset="1" stop-color="#C39C68"/></linearGradient>
    <linearGradient id="gRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9774F"/><stop offset="1" stop-color="#B2492F"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98C4D"/><stop offset="1" stop-color="#9A6431"/></linearGradient>
    <radialGradient id="gLeaf" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#8FD961"/><stop offset="1" stop-color="#2F9A4A"/></radialGradient>
    <linearGradient id="gGem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3FCFF"/><stop offset=".5" stop-color="#4FD1E0"/><stop offset="1" stop-color="#1E7FC0"/></linearGradient>
    <linearGradient id="gGrainIcon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset="1" stop-color="#EFA92B"/></linearGradient>
    <linearGradient id="gBubble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F1ECE0"/></linearGradient>
  </defs>`;

  /* ---------- 아이콘 ---------- */
  const iconWheat = (s = 32) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true">
    <g ${st(2.4)} fill="none"><path d="M16 27 C16 19 16 12 16 7"/><path d="M16 27 C13 21 9 16 8 11"/><path d="M16 27 C19 21 23 16 24 11"/></g>
    <g fill="url(#gGrainIcon)" ${st(1.8)}><ellipse cx="16" cy="6" rx="3" ry="4.8"/><ellipse cx="8" cy="9.5" rx="2.7" ry="4.3" transform="rotate(-24 8 9.5)"/><ellipse cx="24" cy="9.5" rx="2.7" ry="4.3" transform="rotate(24 24 9.5)"/></g>
    <path d="M15 3.5 q1.2 -1 2 0" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M10 23.5 Q16 26.5 22 23.5 L21 28.5 Q16 31 11 28.5Z" fill="#B98A52" ${st(2)}/></svg>`;
  const iconGem = (s = 32) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true">
    <path d="M6 12 L11 5 H21 L26 12Z" fill="#CFF7FF"/><path d="M6 12 H26 L16 28Z" fill="url(#gGem)"/>
    <path d="M11 5 L13 12 L16 28 L19 12 L21 5" fill="none" stroke="${OUT}" stroke-width="1.3" opacity=".35" stroke-linejoin="round"/>
    <path d="M6 12 L11 5 H21 L26 12 L16 28Z" fill="none" ${st(2.2)}/>
    <path d="M9.5 11 L12.5 7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const iconStar = (on, s = 16) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" aria-hidden="true"><path d="M10 1.8 L12.6 7.3 L18.6 8 L14.1 12.1 L15.4 18 L10 15 L4.6 18 L5.9 12.1 L1.4 8 L7.4 7.3Z" fill="${on ? 'url(#gGold)' : '#5B6478'}" ${st(1.4)}/></svg>`;
  const iconSound = (on) => `<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M5 12 H10 L17 6 V26 L10 20 H5Z" fill="#fff" ${st(2.2)}/>${on ? `<path d="M21 11 Q25 16 21 21 M24.5 8 Q31 16 24.5 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M22 12 L29 20 M29 12 L22 20" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`}</svg>`;
  const iconPlus = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="url(#gGold)" ${st(2.2)}/><path d="M12 7 V17 M7 12 H17" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  const iconBack = () => `<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><path d="M20 6 L10 16 L20 26" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const iconBuild = (s = 40) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M6 24 L24 10 L42 24 V42 H6Z" fill="#F3DDB0" ${st(2.6)}/><path d="M2 26 L24 7 L46 26 L42 28 L24 13 L6 28Z" fill="url(#gRoof)" ${st(2.4)}/><rect x="19" y="28" width="10" height="14" rx="3" fill="url(#gWood)" ${st(2)}/><rect x="9" y="28" width="7" height="7" fill="#7FCBEA" ${st(1.8)}/><rect x="32" y="28" width="7" height="7" fill="#7FCBEA" ${st(1.8)}/></svg>`;
  const iconDraw = (s = 40) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><rect x="7" y="20" width="34" height="22" rx="4" fill="url(#gWood)" ${st(2.6)}/><path d="M5 20 H43 V14 Q43 8 37 8 H11 Q5 8 5 14Z" fill="#B97D43" ${st(2.6)}/><rect x="21" y="18" width="6" height="10" rx="2" fill="url(#gGold)" ${st(2)}/><g transform="translate(24 8) scale(.75) translate(-16 -16)"><path d="M6 12 L11 5 H21 L26 12Z" fill="#CFF7FF"/><path d="M6 12 H26 L16 28Z" fill="url(#gGem)"/><path d="M6 12 L11 5 H21 L26 12 L16 28Z" fill="none" ${st(2.6)}/></g></svg>`;
  const iconLevel = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 2 L14.8 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.4 L5.8 21 L7.4 14 L2 9.3 L9.2 8.6Z" fill="url(#gGold)" ${st(1.6)}/></svg>`;

  /* ---------- 장식 ---------- */
  const tuft = (x, y) => `<path d="M${x - 6} ${y} q2 -8 5 -9 q1 5 1 9 M${x + 1} ${y} q2 -9 6 -10 q1 6 0 10" fill="none" stroke="#3E9A32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 3.4).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 3.4).toFixed(1)}" r="2.5" fill="${c}"/>`).join('')}<circle r="2" fill="#FFD54F"/></g>`;
  const rock = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="14" ry="4" fill="rgba(20,50,20,.28)"/><path d="M-12 2 C-14 -7 -6 -13 2 -12 C10 -11 14 -4 12 2Z" fill="#B9B5AC" ${st(2.2)}/><path d="M-7 -5 C-5 -8 0 -9 3 -8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`;
  const barrel = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="3" rx="11" ry="4" fill="rgba(20,50,20,.28)"/><path d="M-9 -16 Q-12 -6 -9 2 Q0 6 9 2 Q12 -6 9 -16Z" fill="url(#gWood)" ${st(2.2)}/><ellipse cx="0" cy="-16" rx="9" ry="3.6" fill="#E0AE6E" ${st(2)}/><path d="M-10 -10 Q0 -6 10 -10 M-10 -2 Q0 2 10 -2" fill="none" stroke="#6C4524" stroke-width="2"/></g>`;
  const crate = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="3" rx="13" ry="4" fill="rgba(20,50,20,.28)"/><path d="M-11 -14 L0 -9 L11 -14 L11 0 L0 5 L-11 0Z" fill="url(#gWood)" ${st(2.2)}/><path d="M-11 -14 L0 -19 L11 -14 L0 -9Z" fill="#E0AE6E" ${st(2.2)}/><path d="M0 -9 V5" stroke="#6C4524" stroke-width="2"/></g>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="7" ry="2.6" fill="rgba(20,40,20,.28)"/><path d="M0 0 V-40" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/><path d="M0 0 V-40" stroke="#5E6B7A" stroke-width="2.4" stroke-linecap="round"/><path d="M-6 -50 L0 -56 L6 -50 V-42 H-6Z" fill="#FFE59A" ${st(2)}/><path d="M-7 -50 L0 -58 L7 -50Z" fill="#3A4656" ${st(1.8)}/><circle cx="0" cy="-46" r="9" fill="#FFF3B8" opacity=".35"/></g>`;
  function tree(x, y, s = 1) {
    const C = [[0, -64, 28], [-25, -46, 22], [25, -46, 22], [-10, -36, 21], [13, -36, 21]];
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="2" cy="3" rx="32" ry="8" fill="rgba(20,60,25,.3)"/>
      <path d="M-7 2 C-6 -14 -5 -26 -4 -40 L6 -40 C6 -26 7 -14 9 2 C4 5 -2 5 -7 2Z" fill="url(#gWood)" ${st(2.6)}/>
      <g stroke="#1F5A2D" stroke-width="6" stroke-linejoin="round">${C.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>
      <g fill="#2E8F3E">${C.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>
      <g fill="url(#gLeaf)">${C.map(c => `<circle cx="${c[0] - 3}" cy="${c[1] - 4}" r="${c[2] - 6}"/>`).join('')}</g>
      <g fill="#C6F28E" opacity=".55"><ellipse cx="-10" cy="-78" rx="10" ry="5"/><ellipse cx="-32" cy="-56" rx="7" ry="4"/></g>
      <g fill="#D9473B" ${st(1)}><circle cx="-8" cy="-58" r="3"/><circle cx="15" cy="-70" r="2.8"/><circle cx="-28" cy="-40" r="2.6"/><circle cx="28" cy="-42" r="3"/></g>
    </g>`;
  }
  function bush(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="22" ry="6" fill="rgba(20,60,25,.28)"/><g stroke="#1F5A2D" stroke-width="5" stroke-linejoin="round"><circle cx="-10" cy="-8" r="11"/><circle cx="9" cy="-9" r="12"/><circle cx="0" cy="-14" r="11"/></g><g fill="url(#gLeaf)"><circle cx="-10" cy="-8" r="11"/><circle cx="9" cy="-9" r="12"/><circle cx="0" cy="-14" r="11"/></g><circle cx="-4" cy="-19" r="4" fill="#C6F28E" opacity=".6"/></g>`;
  }

  /* ---------- 집 (아이소메트릭) ---------- */
  function house(x0, x1, y0, y1, h = 34, rh = 22) {
    const ym = (y0 + y1) / 2, o = .18;
    const wallL = [iso(x0, y1, 0), iso(x1, y1, 0), iso(x1, y1, h), iso(x0, y1, h)];
    const wallR = [iso(x1, y0, 0), iso(x1, y1, 0), iso(x1, y1, h), iso(x1, ym, h + rh), iso(x1, y0, h)];
    const e0 = iso(x0 - o, y1 + o, h - 4), e1 = iso(x1 + o, y1 + o, h - 4), r1 = iso(x1 + o, ym, h + rh), r0 = iso(x0 - o, ym, h + rh);
    const roof = [e0, e1, r1, r0];
    const rows = [.22, .44, .66, .86].map(t => { const a = lerp2(e0, r0, t), b = lerp2(e1, r1, t); return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="#8E3520" stroke-width="2" opacity=".55"/>`; }).join('');
    const cols = []; for (let k = 1; k < 7; k++) { const t = k / 7; const a = lerp2(e0, e1, t), b = lerp2(r0, r1, t); cols.push(`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="#8E3520" stroke-width="1.2" opacity=".3"/>`); }
    const dX = x0 + (x1 - x0) * .55, dW = (x1 - x0) * .2;
    const door = [iso(dX, y1, 0), iso(dX + dW, y1, 0), iso(dX + dW, y1, 22), iso(dX + dW / 2, y1, 27), iso(dX, y1, 22)];
    const win = (gx, w = .34) => poly([iso(gx, y1, 12), iso(gx + w, y1, 12), iso(gx + w, y1, 26), iso(gx, y1, 26)], '#8FD3EE', st(2));
    const gy = ym; const gwin = poly([iso(x1, gy - .2, 14), iso(x1, gy + .2, 14), iso(x1, gy + .2, 28), iso(x1, gy - .2, 28)], '#8FD3EE', st(2));
    const beams = [[x0, 0], [x1, 0]].map(([gx]) => `<path d="M${iso(gx, y1, 0)[0].toFixed(1)} ${iso(gx, y1, 0)[1].toFixed(1)} L${iso(gx, y1, h)[0].toFixed(1)} ${iso(gx, y1, h)[1].toFixed(1)}" stroke="#8A5A33" stroke-width="3.4" stroke-linecap="round"/>`).join('');
    const c0 = iso(x0 + .5, ym + .1, h + rh - 4);
    return `<g>
      <ellipse cx="${iso((x0 + x1) / 2, y1 + .35, 0)[0]}" cy="${iso((x0 + x1) / 2, y1 + .35, 0)[1] + 2}" rx="70" ry="14" fill="rgba(20,50,20,.25)"/>
      ${poly(wallR, 'url(#gWallR)', st(2.6))}
      ${gwin}
      ${poly(wallL, 'url(#gWallL)', st(2.6))}
      ${beams}
      <path d="M${iso(x0, y1, 8)[0]} ${iso(x0, y1, 8)[1]} L${iso(x1, y1, 8)[0]} ${iso(x1, y1, 8)[1]}" stroke="#8A5A33" stroke-width="2.6" opacity=".7"/>
      ${poly(door, 'url(#gWood)', st(2.4))}
      ${win(x0 + (x1 - x0) * .12)}${win(x0 + (x1 - x0) * .8, .26)}
      ${poly(roof, 'url(#gRoof)', st(2.8))}${rows}${cols.join('')}
      <path d="M${r0[0].toFixed(1)} ${r0[1].toFixed(1)} L${r1[0].toFixed(1)} ${r1[1].toFixed(1)}" stroke="#F0A57F" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <path d="M${e0[0].toFixed(1)} ${(e0[1] + 2).toFixed(1)} L${e1[0].toFixed(1)} ${(e1[1] + 2).toFixed(1)}" stroke="#7A2C1A" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    </g>`;
  }

    /* ---------- 임시 신도 그림 (이미지로 교체될 자리) ---------- */
  const pawn = (c, c2, label) => `<ellipse cx="0" cy="-1" rx="22" ry="5.5" fill="rgba(20,40,20,.3)"/>
    <g class="bobber"><path d="M-14 -4 C-16 -26 -12 -44 0 -44 C12 -44 16 -26 14 -4Z" fill="${c}" ${st(2.6)}/>
    <circle cx="0" cy="-60" r="15" fill="#F6D9B8" ${st(2.6)}/>
    <path d="M-15.5 -62 C-15.5 -79 15.5 -79 15.5 -62 C8 -68 -8 -68 -15.5 -62Z" fill="${c2}" ${st(2.4)}/>
    <circle cx="-5.4" cy="-58" r="1.9" fill="#2A1A16"/><circle cx="5.4" cy="-58" r="1.9" fill="#2A1A16"/>
    <text x="0" y="-18" text-anchor="middle" font-size="15" fill="#fff" stroke="${OUT}" stroke-width="3" paint-order="stroke" style="font-family:var(--f)">${label || ''}</text></g>`;

  /* ---------- 추가 아이콘 ---------- */
  const iconBerry = (s = 32) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><path d="M16 29 C6 24 4 13 8.5 10 C12 8 14 9 16 10 C18 9 20 8 23.5 10 C28 13 26 24 16 29Z" fill="#E8453C" ${st(2.2)}/><path d="M9 10 L16 4 L23 10 L16 12.5Z" fill="#58B84A" ${st(1.8)}/><g fill="#FFE9A8"><circle cx="12" cy="16" r="1.1"/><circle cx="19" cy="16" r="1.1"/><circle cx="16" cy="20" r="1.1"/><circle cx="12.5" cy="22" r="1"/><circle cx="19.5" cy="22" r="1"/></g><path d="M10.5 13 Q10 16 11.5 18" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
  const iconMilk = (s = 32) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><path d="M11 8 H21 L23 12 V27 Q23 29 21 29 H11 Q9 29 9 27 V12Z" fill="#FFFFFF" ${st(2.2)}/><path d="M9 16 H23 V23 H9Z" fill="#6FB6E8"/><path d="M11 3 H21 V8 H11Z" fill="#E5A12A" ${st(2)}/><path d="M9 16 H23 V23 H9Z" fill="none" ${st(1.4)}/><path d="M12 11 V14" stroke="#BFE0FF" stroke-width="2" stroke-linecap="round"/></svg>`;
  const iconDish = (s = 32) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><ellipse cx="16" cy="22" rx="14" ry="6" fill="#F4F1E6" ${st(2.2)}/><path d="M6 20 C6 10 26 10 26 20 C22 23 10 23 6 20Z" fill="#E2A957" ${st(2.2)}/><path d="M10 15 q2 -3 5 -3 M17 13 q3 0 5 2" fill="none" stroke="#FFE3A8" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const iconUsers = (s = 40) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><circle cx="17" cy="16" r="7" fill="#F6D9B8" ${st(2.4)}/><path d="M5 40 C5 28 29 28 29 40Z" fill="#5BC3D4" ${st(2.4)}/><circle cx="33" cy="18" r="6" fill="#F6D9B8" ${st(2.4)}/><path d="M24 40 C24 30 42 30 42 40Z" fill="#E5A12A" ${st(2.4)}/></svg>`;
  const iconBook = (s = 40) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M6 10 Q16 6 24 12 Q32 6 42 10 V38 Q32 34 24 40 Q16 34 6 38Z" fill="#F3DDB0" ${st(2.4)}/><path d="M24 12 V40" stroke="${OUT}" stroke-width="2"/><path d="M11 17 Q17 15 21 18 M11 24 Q17 22 21 25 M27 18 Q31 15 37 17 M27 25 Q31 22 37 24" fill="none" stroke="#B98A52" stroke-width="2" stroke-linecap="round"/></svg>`;
  const iconGear = (s = 26) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><circle cx="16" cy="16" r="9" fill="#fff" ${st(2.2)}/><circle cx="16" cy="16" r="3.4" fill="#5C86D6" ${st(1.8)}/><g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M16 3 V6 M16 26 V29 M3 16 H6 M26 16 H29 M7 7 L9 9 M23 23 L25 25 M25 7 L23 9 M9 23 L7 25"/></g></svg>`;
  const iconLock = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.4" fill="#8F9BB8" ${st(2)}/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11" fill="none" ${st(2.2)}/></svg>`;
  const iconClose = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;

  /* ---------- 작물/울타리 ---------- */
  const plant = (x, y, i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.7)"><g class="wp-in" data-i="${i}">
      <g class="stem" fill="none" stroke="#6FC95F" stroke-width="3.2" stroke-linecap="round"><path d="M0 0 C-1 -10 1 -18 0 -28"/><path d="M0 -4 C-8 -6 -12 -11 -13 -18"/><path d="M0 -8 C8 -10 12 -15 13 -22"/></g>
      <g class="grain" fill="#9BDB6A" stroke="${OUT}" stroke-width="1.6"><ellipse cx="-4.4" cy="-25" rx="3.3" ry="5" transform="rotate(-22 -4.4 -25)"/><ellipse cx="4.4" cy="-25" rx="3.3" ry="5" transform="rotate(22 4.4 -25)"/><ellipse cx="-4" cy="-32" rx="3.2" ry="4.9" transform="rotate(-18 -4 -32)"/><ellipse cx="4" cy="-32" rx="3.2" ry="4.9" transform="rotate(18 4 -32)"/><ellipse cx="0" cy="-38" rx="3.5" ry="5.4"/></g></g></g>`;
  const bplant = (x, y, i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.78)"><g class="wp-in" data-i="${i}">
      <g fill="#58B84A" ${st(1.8)}><path d="M0 0 C-14 -1 -19 -11 -14 -18 C-7 -17 -2 -9 0 0Z"/><path d="M0 0 C14 -1 19 -11 14 -18 C7 -17 2 -9 0 0Z"/><path d="M0 -2 C-6 -12 -4 -22 0 -26 C4 -22 6 -12 0 -2Z"/></g>
      <g class="fruit" fill="#9BC85A" ${st(1.6)}><path d="M-6 -4 C-11 -4 -12 2 -6 7 C0 2 -1 -4 -6 -4Z"/><path d="M7 -6 C2 -6 1 0 7 5 C13 0 12 -6 7 -6Z"/></g></g></g>`;
  const fencePost = (p) => `<g><rect x="${(p[0] - 3.2).toFixed(1)}" y="${(p[1] - 15).toFixed(1)}" width="6.4" height="17" rx="2.4" fill="url(#gWood)" ${st(1.8)}/><ellipse cx="${p[0].toFixed(1)}" cy="${(p[1] - 15).toFixed(1)}" rx="3.2" ry="2" fill="#E3B374" ${st(1.4)}/></g>`;
  function fenceEdge(a, b, n) {
    let rails = '', posts = '';
    [11, 5].forEach(z => { const p = [a[0], a[1] - z], q = [b[0], b[1] - z]; rails += `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/><path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="#D9A261" stroke-width="2.6" stroke-linecap="round"/>`; });
    for (let k = 0; k <= n; k++) posts += fencePost(lerp2(a, b, k / n));
    return rails + posts;
  }
  const corners = (x0, y0) => { const A = x0 + .1, B = x0 + 2.9, C = y0 + .1, D = y0 + 2.9; return {T: iso(A, C), R: iso(B, C), B: iso(B, D), L: iso(A, D), A, Bx: B, C, D}; };

  function pen(x0, y0, kind) {
    const k = corners(x0, y0), ins = .22, rowsN = 5, h = (k.D - k.C - ins * 2) / rowsN;
    let soil = '', crops = '', idx = 0;
    for (let r = 0; r < rowsN; r++) {
      const ya = k.C + ins + r * h, yb = ya + h;
      soil += poly(quadP(k.A + ins, ya, k.Bx - ins, yb), r % 2 ? '#A06A3C' : '#8A5731');
      const a = iso(k.A + ins + .1, ya + h * .3), b = iso(k.Bx - ins - .1, ya + h * .3);
      soil += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="#C48B57" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`;
    }
    const order = [];
    for (let r = 0; r < rowsN; r++) for (let j = 0; j < 4; j++) order.push([k.A + ins + .35 + j * .72, k.C + ins + r * h + h * .55]);
    order.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    order.forEach(([gx, gy]) => { const p = iso(gx, gy); crops += (kind === 'berry' ? bplant : plant)(p[0], p[1], idx++); });
    return `${poly([k.T, k.R, k.B, k.L], '#7A4E2B', st(2.6))}${soil}${fenceEdge(k.T, k.R, 5)}${fenceEdge(k.T, k.L, 5)}<g class="crops">${crops}</g>${fenceEdge(k.L, k.B, 5)}${fenceEdge(k.B, k.R, 5)}`;
  }

  const cow = (x, y, f = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${f} 1)"><ellipse cx="0" cy="2" rx="15" ry="4" fill="rgba(60,40,20,.3)"/>
    <g fill="#fff" ${st(2)}><rect x="-12" y="-17" width="24" height="13" rx="6"/><circle cx="13" cy="-13" r="6.4"/><rect x="-9" y="-6" width="4" height="8" rx="1.8"/><rect x="5" y="-6" width="4" height="8" rx="1.8"/></g>
    <g fill="#4A3028"><ellipse cx="-4" cy="-12" rx="4.4" ry="3.4"/><ellipse cx="5" cy="-9" rx="3.4" ry="2.6"/></g><ellipse cx="16" cy="-11" rx="3.2" ry="2.4" fill="#F2B6A0"/><circle cx="12" cy="-15" r="1.2" fill="#2A1A16"/><path d="M10 -19 l-2 -3 M15 -19 l2 -3" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/></g>`;

  function ranchArt(x0, y0) {
    const k = corners(x0, y0);
    const cs = [[1.0, 1.3], [1.9, 2.0], [1.4, 2.4]].map(([a, b]) => { const p = iso(x0 + a, y0 + b); return cow(p[0], p[1] + 4, a > 1.5 ? -1 : 1); }).join('');
    const tr = iso(x0 + 2.3, y0 + .8), hb = iso(x0 + .6, y0 + 2.2);
    return `${poly([k.T, k.R, k.B, k.L], '#B9A15E', st(2.6))}${poly(quadP(x0 + .3, y0 + .3, x0 + 2.7, y0 + 2.7), '#7DBB4A', 'opacity=".9"')}${fenceEdge(k.T, k.R, 5)}${fenceEdge(k.T, k.L, 5)}
      <g transform="translate(${tr[0].toFixed(1)} ${tr[1].toFixed(1)})"><path d="M-14 -8 L0 -14 L14 -8 L14 0 L0 6 L-14 0Z" fill="url(#gWood)" ${st(2)}/><path d="M-12 -8 L0 -13 L12 -8 L0 -3Z" fill="#6FB6E8"/></g>
      <g transform="translate(${hb[0].toFixed(1)} ${hb[1].toFixed(1)})"><ellipse cx="0" cy="3" rx="13" ry="4" fill="rgba(60,40,20,.25)"/><path d="M-12 -14 Q-12 -22 0 -22 Q12 -22 12 -14 V0 Q0 5 -12 0Z" fill="#E8C766" ${st(2.2)}/><path d="M-12 -9 Q0 -5 12 -9 M-12 -3 Q0 1 12 -3" fill="none" stroke="#B9902F" stroke-width="1.6"/></g>
      ${cs}${fenceEdge(k.L, k.B, 5)}${fenceEdge(k.B, k.R, 5)}`;
  }

  function kitchenArt(x0, y0) {
    const k = corners(x0, y0), hz = 36, rh = 20, ym = y0 + .45 + (1.7) / 2;
    const ch = iso(x0 + 1.9, ym, hz + rh - 3);
    const t = iso(x0 + 1.9, y0 + 2.7), b1 = iso(x0 + 2.6, y0 + 2.55), b2 = iso(x0 + .8, y0 + 2.75);
    return `${poly([k.T, k.R, k.B, k.L], '#B7A878', 'opacity=".55"')}${house(x0 + .25, x0 + 2.45, y0 + .45, y0 + 2.15, hz, rh)}
      <g transform="translate(${ch[0].toFixed(1)} ${ch[1].toFixed(1)})"><rect x="-6" y="-20" width="12" height="20" rx="2" fill="#A86A4A" ${st(2.2)}/><rect x="-7.5" y="-23" width="15" height="5" rx="1.6" fill="#7E4A32" ${st(2)}/>
        <g class="smoke"><circle cx="0" cy="-30" r="5" fill="#fff" opacity=".85"/><circle cx="5" cy="-40" r="6.5" fill="#fff" opacity=".7"/><circle cx="-1" cy="-52" r="8" fill="#fff" opacity=".5"/></g></g>
      ${barrel(t[0], t[1])}${crate(b1[0], b1[1])}${barrel(b2[0], b2[1])}`;
  }

  function templeArt(x0, y0) {
    const f = (a, b, z) => iso(x0 + a, y0 + b, z);
    const faceL = P([f(.2, 2.8, 0), f(2.8, 2.8, 0), f(2.8, 2.8, 10), f(.2, 2.8, 10)]);
    const faceR = P([f(2.8, .2, 0), f(2.8, 2.8, 0), f(2.8, 2.8, 10), f(2.8, .2, 10)]);
    const col = (a, b) => { const p = f(a, b, 10), q = f(a, b, 54); return `<g><ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="8" ry="4" fill="#CFC8BA" ${st(1.8)}/><rect x="${(p[0] - 6).toFixed(1)}" y="${q[1].toFixed(1)}" width="12" height="${(p[1] - q[1]).toFixed(1)}" fill="url(#gWallL)" ${st(2.2)}/><path d="M${(p[0] + 2).toFixed(1)} ${(q[1] + 2).toFixed(1)} V${(p[1] - 2).toFixed(1)}" stroke="#C39C68" stroke-width="2.4" opacity=".6"/><ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="8.4" ry="3.8" fill="#EFE4C9" ${st(1.8)}/></g>`; };
    const apex = f(1.5, 1.5, 92), c1 = f(.35, .35, 56), c2 = f(2.65, .35, 56), c3 = f(2.65, 2.65, 56), c4 = f(.35, 2.65, 56);
    const gem = f(1.5, 1.5, 38);
    return `<ellipse cx="${f(1.5, 1.5, 0)[0]}" cy="${f(1.5, 1.5, 0)[1] + 6}" rx="104" ry="36" fill="rgba(20,50,20,.25)"/>
      ${poly([f(.0, .0, 0), f(3, .0, 0), f(3, 3, 0), f(0, 3, 0)].map(p => p), '#D8D2C6', st(2.2) + ' opacity=".9"')}
      <polygon points="${faceL}" fill="#C9C2B4" ${st(2.4)}/><polygon points="${faceR}" fill="#A9A294" ${st(2.4)}/>
      ${poly([f(.2, .2, 10), f(2.8, .2, 10), f(2.8, 2.8, 10), f(.2, 2.8, 10)], '#E9E3D6', st(2.4))}
      ${poly(quadP(x0 + .9, y0 + .9, x0 + 2.1, y0 + 2.1, 10), '#F7F2E6', st(1.8))}
      ${col(.7, .7)}${col(2.3, .7)}
      <g class="tw"><circle cx="${gem[0].toFixed(1)}" cy="${gem[1].toFixed(1)}" r="22" fill="#9DEBFF" opacity=".28"/></g>
      <g transform="translate(${gem[0].toFixed(1)} ${gem[1].toFixed(1)})"><path d="M-9 -4 L-5 -12 H5 L9 -4 L0 12Z" fill="url(#gGem)" ${st(2.2)}/><path d="M-5 -9 L-2 -5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>
      ${col(.7, 2.3)}${col(2.3, 2.3)}
      ${poly([c4, c3, apex], 'url(#gRoof)', st(2.6))}${poly([c3, c2, apex], '#9C3E28', st(2.6))}
      <path d="M${c4[0].toFixed(1)} ${(c4[1] + 3).toFixed(1)} L${c3[0].toFixed(1)} ${(c3[1] + 3).toFixed(1)} L${c2[0].toFixed(1)} ${(c2[1] + 3).toFixed(1)}" fill="none" stroke="#FFD04F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${apex[0].toFixed(1)}" cy="${(apex[1] - 4).toFixed(1)}" r="5" fill="url(#gGold)" ${st(2)}/>`;
  }

  function emptyArt(x0, y0) {
    const k = corners(x0, y0), c = iso(x0 + 1.5, y0 + 1.5);
    return `${poly([k.T, k.R, k.B, k.L], 'rgba(255,255,255,.16)', 'stroke="#FFF3B0" stroke-width="3" stroke-dasharray="9 7" stroke-linejoin="round"')}
      <circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="15" fill="rgba(18,30,58,.7)" stroke="#FFE27A" stroke-width="2.4"/><path d="M${c[0] - 7} ${c[1]} H${c[0] + 7} M${c[0]} ${c[1] - 7} V${c[1] + 7}" stroke="#FFE27A" stroke-width="3.4" stroke-linecap="round"/>
      <text x="${c[0].toFixed(1)}" y="${(c[1] + 34).toFixed(1)}" text-anchor="middle" font-size="15" fill="#fff" stroke="#0E1A33" stroke-width="3.4" paint-order="stroke" style="font-family:var(--f)">건설 가능</text>`;
  }

  const BUBBLE_Y = {empty: 20, wheat: 22, berry: 22, ranch: 24, kitchen: 66, temple: 96};
  function building(type, i, j) {
    const x0 = 4 * i, y0 = 4 * j;
    const img = window.ASSETS && ASSETS.buildings && ASSETS.buildings[type];
    if (img && type !== 'empty') { const c = iso(x0 + 1.5, y0 + 1.5); return `<image href="${img}" x="${c[0] - 100}" y="${c[1] - 130}" width="200" height="200" preserveAspectRatio="xMidYMax meet"/>`; }
    if (type === 'wheat') return pen(x0, y0, 'wheat');
    if (type === 'berry') return pen(x0, y0, 'berry');
    if (type === 'ranch') return ranchArt(x0, y0);
    if (type === 'kitchen') return kitchenArt(x0, y0);
    if (type === 'temple') return templeArt(x0, y0);
    return emptyArt(x0, y0);
  }

  function overlay(n, i, j) {
    const x0 = 4 * i, y0 = 4 * j, c = iso(x0 + 1.5, y0 + 1.5), p = iso(x0 + .9, y0 + 3.5);
    const slot = P(quadP(x0 + .4, y0 + 3, x0 + 1.4, y0 + 4));
    return `<g id="ov_${n}">
      <g id="sl_${n}" class="hide" tabindex="0" role="button" aria-label="신도 배치" style="cursor:pointer"><polygon points="${slot}" fill="rgba(255,255,255,.35)" stroke="#FFE27A" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/><path d="M${p[0].toFixed(1)} ${(p[1] - 8).toFixed(1)} V${(p[1] + 8).toFixed(1)} M${(p[0] - 8).toFixed(1)} ${p[1].toFixed(1)} H${(p[0] + 8).toFixed(1)}" stroke="#FFE27A" stroke-width="4.4" stroke-linecap="round"/></g>
      <g id="w_${n}" transform="translate(${p[0].toFixed(1)} ${(p[1] + 8).toFixed(1)}) scale(.8)"></g>
      <g id="tm_${n}" class="hide" transform="translate(${c[0].toFixed(1)} ${c[1] - 24})"><rect x="-47" y="-14" width="94" height="25" rx="12.5" fill="rgba(18,30,58,.92)" stroke="#0E1A33" stroke-width="2.4"/><text id="tmT_${n}" x="0" y="4" text-anchor="middle" font-size="15.5" fill="#fff" style="font-family:var(--f)">00:00:00</text></g>
      <g id="nd_${n}" class="hide" transform="translate(${c[0].toFixed(1)} ${c[1] - 24})"><g class="nb"><path d="${bubbleShape(150)}" fill="url(#gBubble)" ${st(3)}/><text x="0" y="-20" text-anchor="middle" font-size="16" fill="${OUT}" style="font-family:var(--f)">신도가 필요해요</text></g></g>
      <g id="rd_${n}" class="hide" tabindex="0" role="button" aria-label="수확하기" transform="translate(${c[0].toFixed(1)} ${c[1] - 24})" style="cursor:pointer"><g class="pp"><g class="bb"><path d="${bubbleShape(90)}" fill="url(#gBubble)" ${st(3)}/><g id="ri_${n}" transform="translate(-21 -48) scale(1.3)"></g><circle cx="37" cy="-50" r="15" fill="url(#gGold)" ${st(2.8)}/><text id="rn_${n}" x="37" y="-44.4" text-anchor="middle" font-size="16" fill="#fff" stroke="${OUT}" stroke-width="3" paint-order="stroke" style="font-family:var(--f)">+3</text></g></g></g>
    </g>`;
  }
  const bubbleShape = (w) => { const h = w / 2; return `M${-h + 15} -54 H${h - 15} Q${h} -54 ${h} -39 V-15 Q${h} 0 ${h - 15} 0 H11 L0 15 L-11 0 H${-h + 15} Q${-h} 0 ${-h} -15 V-39 Q${-h} -54 ${-h + 15} -54Z`; };

  /* ---------- 땅/마을 ---------- */
  function ground() {
    seed = 7;
    let g = `<rect x="-1500" y="-1200" width="4000" height="3400" fill="#5CBB3F"/><ellipse cx="200" cy="330" rx="560" ry="330" fill="#6CC84C" opacity=".55"/>`;
    const road = (gx, gy) => (gx % 4 === 3 || gy % 4 === 3 || gx === -1 || gy === -1);
    for (let gx = -1; gx <= 12; gx++) for (let gy = -1; gy <= 12; gy++) {
      if (!road(gx, gy) && !(gx < 0 || gy < 0)) continue;
      if (gx < 0 && gy < 0) continue;
      g += poly(quadP(gx, gy, gx + 1, gy + 1), (gx + gy) % 2 ? '#D3D9DD' : '#DCE1E4', 'stroke="#F7F9FA" stroke-width="1.6" stroke-linejoin="round"');
    }
    for (let gx = 14; gx <= 15; gx++) for (let gy = -3; gy <= 15; gy++) g += poly(quadP(gx, gy, gx + 1, gy + 1), 'url(#gWater)', 'stroke="#44B0EE" stroke-width=".9"');
    g += poly(quadP(13.82, -3, 14.06, 16), '#CFC9BA', 'stroke="#8F8878" stroke-width="1.4"') + poly(quadP(15.94, -3, 16.18, 16), '#CFC9BA', 'stroke="#8F8878" stroke-width="1.4"');
    for (let k = 0; k < 24; k++) { const p = iso(14.2 + rnd() * 1.6, -2 + rnd() * 16); g += `<path d="M${(p[0] - 8).toFixed(1)} ${p[1].toFixed(1)} q4 -3 8 0 t8 0" fill="none" stroke="#C9F0FF" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`; }
    for (let k = 0; k < 90; k++) {
      const gx = rnd() * 17 - 3, gy = rnd() * 17 - 3, p = iso(gx, gy);
      if (gx > -.2 && gx < 11.2 && gy > -.2 && gy < 11.2) continue;
      if (gx > 13.5) continue;
      const r = rnd();
      g += r < .55 ? tuft(p[0], p[1]) : r < .8 ? flower(p[0], p[1], rnd() < .5 ? '#fff' : '#FFE27A') : `<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="10" ry="4.4" fill="#7ED35C" opacity=".4"/>`;
    }
    return g;
  }
  function decorBack() {
    const T = [[-2.4, -1.6], [-2.2, 1.4], [-2.6, 4.8], [-2.2, 8.2], [-2.4, 11.4], [1, -2.4], [4.6, -2.2], [8.4, -2.8], [12.9, 9]];
    return T.map(([a, b], k) => { const p = iso(a, b); return k % 5 === 4 ? bush(p[0], p[1], 1) : tree(p[0], p[1], .95 + (k % 3) * .06); }).join('');
  }
  function decorFront() {
    const p1 = iso(11.8, 12.2), p2 = iso(-1.8, 12.4), p3 = iso(5.6, 12.6);
    return `${tree(p1[0], p1[1], 1)}${tree(p2[0], p2[1], 1.05)}${bush(p3[0], p3[1], 1)}`;
  }
  function lamps() { return [[3.5, 3.5], [7.5, 3.5], [3.5, 7.5], [7.5, 7.5]].map(([a, b]) => { const p = iso(a, b); return lamp(p[0], p[1]); }).join(''); }

  /* plots: [[i,j],...] 순서대로 */
  function scene(plots) {
    const order = plots.map((p, n) => [p, n]).sort((a, b) => (a[0][0] + a[0][1]) - (b[0][0] + b[0][1]));
    return `<g id="world">${ground()}${decorBack()}${lamps()}${order.map(([p, n]) => `<g id="pl_${n}" data-n="${n}" tabindex="0" role="button" style="cursor:pointer"></g>`).join('')}${decorFront()}${plots.map((p, n) => overlay(n, p[0], p[1])).join('')}</g>`;
  }
  const portraitSvg = (c, c2) => `<svg viewBox="-34 -88 68 94" width="100%" height="100%" aria-hidden="true">${pawn(c, c2, '')}</svg>`;

  return { iso, defs, scene, building, overlay, pawn, portraitSvg, BUBBLE_Y, iconWheat, iconGem, iconBerry, iconMilk, iconDish, iconStar, iconSound, iconPlus, iconBack, iconBuild, iconDraw, iconLevel, iconUsers, iconBook, iconGear, iconLock, iconClose };
})();
