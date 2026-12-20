/* ==========================================================
 * 짱수교: 생츄어리 — 게임 데이터 (여기만 고치면 밸런스/내용이 바뀝니다)
 * 시간 단위: ms (1시간 = 3600000)
 * ========================================================== */
window.DATA = {
  tune: {
    saveKey: 'jjangsugyo_sanctuary_v3',   // 등급 체계가 바뀌어서 v3 (예전 저장은 쓰지 않음)
    gachaCost: 50,            // 1회 뽑기 결정
    gachaCost10: 450,         // 10회 뽑기 결정
    pityHero: 40,             // 이 횟수 동안 '할로우드' 이상이 안 나오면 다음 뽑기는 할로우드 이상 확정
    prayCapHours: 12,         // 패시브 기도 결정이 쌓이는 최대 시간
    festivalMult: 1,          // 축일 이벤트 배율 (나중에 날짜별로 바꾸세요)
    qualityMult: {1: 1, 2: 1.25, 3: 1.6, 4: 2.1, 5: 3},   // 요리 품질별 봉헌 결정 · 도시락 효과 배율
    maxLv: 5,
    lvBonus: 0.08,            // 레벨당 +8% (생산/기도/전투)
    specBonus: 1.25,          // 신도 특기와 건물이 맞을 때 배율
    dupRefund: {ashen: 5, relic: 12, hollowed: 30, paragon: 80, ascendant: 200, sovereign: 500, eldritch: 1200}   // 최대 레벨 중복 시 환급 결정
  },
  res: {wheat: '밀', berry: '딸기', milk: '우유', gem: '짱수의 결정'},

  /* 등급: 왼쪽일수록 약하고 오른쪽일수록 강함
   * mult = 생산 배율 · pray = 시간당 기도 결정 · power = 전투 능력치 배율 */
  rarityOrder: ['ashen', 'relic', 'hollowed', 'paragon', 'ascendant', 'sovereign', 'eldritch'],
  rarity: {
    ashen:     {name: '애셴',     stars: 1, mult: 1,    pray: 1.5, power: 1,    color: '#9AA3A8', color2: '#DDE2E5'},
    relic:     {name: '렐릭',     stars: 2, mult: 1.6,  pray: 3,   power: 1.7,  color: '#6FBF5E', color2: '#C3F0A4'},
    hollowed:  {name: '할로우드', stars: 3, mult: 2.6,  pray: 6,   power: 3,    color: '#4FA3E8', color2: '#BFE0FF'},
    paragon:   {name: '패러곤',   stars: 4, mult: 4,    pray: 12,  power: 5.5,  color: '#B65BE8', color2: '#E9C8FF'},
    ascendant: {name: '어센던트', stars: 5, mult: 6.5,  pray: 24,  power: 10,   color: '#E5A12A', color2: '#FFE9A0'},
    sovereign: {name: '소버린',   stars: 6, mult: 10,   pray: 48,  power: 18,   color: '#E8503A', color2: '#FFC2B5'},
    eldritch:  {name: '엘드리치', stars: 7, mult: 16,   pray: 96,  power: 32,   color: '#4B2A9A', color2: '#8CFFE0'}
  },

  /* spec: 이 건물에서 일하면 특기 배율. wheat/berry/milk/kitchen/temple
   * 지금은 등급별 테스트 캐릭터 7명만 있습니다. 진짜 캐릭터는 여기에 추가하세요. */
  believers: {
    test_ashen:     {name: 'test_애셴',     title: '테스트 캐릭터', rarity: 'ashen',     spec: 'wheat'},
    test_relic:     {name: 'test_렐릭',     title: '테스트 캐릭터', rarity: 'relic',     spec: 'berry'},
    test_hollowed:  {name: 'test_할로우드', title: '테스트 캐릭터', rarity: 'hollowed',  spec: 'milk'},
    test_paragon:   {name: 'test_패러곤',   title: '테스트 캐릭터', rarity: 'paragon',   spec: 'kitchen'},
    test_ascendant: {name: 'test_어센던트', title: '테스트 캐릭터', rarity: 'ascendant', spec: 'temple'},
    test_sovereign: {name: 'test_소버린',   title: '테스트 캐릭터', rarity: 'sovereign', spec: 'wheat'},
    test_eldritch:  {name: '일곱번째 장난', title: '칠고리의 변신자', rarity: 'eldritch',  spec: 'kitchen'}   /* 저장 호환 때문에 id는 test_eldritch 그대로 */
  },
  starters: ['test_ashen'],       // 시작 신도는 애셴 등급만
  startRes: {wheat: 150, berry: 0, milk: 0, gem: 150},

  /* 건물: type = farm(생산) / kitchen / temple. 비용은 자원 */
  buildings: {
    wheat:   {name: '밀밭',      type: 'farm', res: 'wheat', cycle: 30000,           base: 4,  cost: {},                          desc: '짧게 자라는 밀밭. 신도가 있어야 자랍니다.'},
    berry:   {name: '딸기 농원', type: 'farm', res: 'berry', cycle: 3 * 3600000,     base: 30, cost: {wheat: 60},                 desc: '3시간마다 수확하는 방치형 농원.'},
    ranch:   {name: '목장',      type: 'farm', res: 'milk',  cycle: 2 * 3600000,     base: 24, cost: {wheat: 80, berry: 20},      desc: '2시간마다 우유를 짜는 방치형 목장.'},
    kitchen: {name: '공동주방',  type: 'kitchen', cost: {wheat: 100, berry: 30}, unique: true, desc: '밀·딸기·우유로 요리를 만듭니다. 요리는 신전에 바치거나 전투 도시락으로 먹어요.'},
    temple:  {name: '신전',      type: 'temple',  cost: {wheat: 150, berry: 50, milk: 30}, unique: true, desc: '요리를 봉헌하고, 쉬는 신도가 기도해 결정을 모읍니다.'}
  },

  /* 요리: 재료(cost)를 쓰고 time 뒤에 완성. gem = 봉헌 시 기본 결정.
   * buff = 도시락으로 먹었을 때 전투 능력치 증가율 (요리 품질 배율이 곱해짐) */
  recipes: {
    bread:   {name: '구운 빵',           cost: {wheat: 6},                       time: 30000,  gem: 4,  buff: {hp: .10}},
    toast:   {name: '딸기잼 토스트',     cost: {wheat: 4, berry: 3},             time: 60000,  gem: 8,  buff: {atk: .10}},
    pancake: {name: '우유 팬케이크',     cost: {wheat: 8, milk: 4},              time: 90000,  gem: 12, buff: {hp: .14}},
    smilk:   {name: '딸기우유',          cost: {berry: 4, milk: 4},              time: 120000, gem: 14, buff: {atk: .08, hp: .08}},
    pudding: {name: '우유 푸딩',         cost: {milk: 10, berry: 2},             time: 180000, gem: 20, buff: {hp: .18}},
    pasta:   {name: '스파게티',          cost: {wheat: 10, milk: 2},             time: 240000, gem: 22, buff: {atk: .12, hp: .12}},
    tart:    {name: '딸기 타르트',       cost: {wheat: 8, berry: 8},             time: 300000, gem: 30, buff: {atk: .18}},
    cake:    {name: '딸기 생크림 케이크', cost: {wheat: 15, berry: 12, milk: 12}, time: 600000, gem: 60, buff: {atk: .16, hp: .16}}
  },
  /* 요리사 등급별 품질(★1~★5) 확률 (각 줄의 합 = 1) */
  quality: {
    ashen:     [0.30, 0.40, 0.22, 0.07, 0.01],
    relic:     [0.15, 0.33, 0.34, 0.14, 0.04],
    hollowed:  [0.06, 0.18, 0.36, 0.30, 0.10],
    paragon:   [0.02, 0.08, 0.28, 0.38, 0.24],
    ascendant: [0.00, 0.04, 0.18, 0.38, 0.40],
    sovereign: [0.00, 0.01, 0.09, 0.30, 0.60],
    eldritch:  [0.00, 0.00, 0.03, 0.17, 0.80]
  },

  skins: {
    s_gold:  {name: '황금 곡창 스킨',   desc: '밀밭 장식'},
    s_noodle:{name: '면발 지붕 스킨',   desc: '주방 지붕 장식'},
    s_fest:  {name: '축제 깃발 스킨',   desc: '마을 장식'},
    s_stone: {name: '대리석 신전 스킨', desc: '신전 장식'},
    s_snow:  {name: '눈 내린 마을 스킨',desc: '마을 장식'},
    s_lamp:  {name: '별빛 가로등 스킨', desc: '마을 장식'}
  },
  hidden: {
    h_snow:  {name: '짱수의 스노우볼',   desc: '태초의 폭발이 시작된 눈덩이'},
    h_seal:  {name: '봉인의 파편',       desc: '오래된 봉인의 조각'},
    h_noodle:{name: '스파게티 괴물의 면발', desc: '끝이 없는 면발 한 가닥'},
    h_milk:  {name: '딸기우유병',        desc: '비지 않는 딸기우유'},
    h_fossil:{name: '공룡 화석',         desc: '고대의 흔적'},
    h_shell: {name: '고대 생물의 조개',  desc: '바위틈에서 발견된 조개'}
  },
  gacha: {
    cat: {believer: 0.62, skin: 0.26, hidden: 0.12},
    bel: {ashen: 0.50, relic: 0.28, hollowed: 0.13, paragon: 0.06, ascendant: 0.022, sovereign: 0.007, eldritch: 0.001}   // 합 = 1
  },

  /* ---------- 짱수의 조각 · 봉인 해제 (전투) ----------
   * 1단계부터 maxStage단계까지. 단계가 오를 때마다 적이 growth(=10%)씩 강해집니다.
   * 적 강도 = 1 + growth × (단계 − 1)  → 1단계 ×1, 11단계 ×2, 10,000단계 ×1000.9
   * (※ 복리(1.1배씩)로 하면 10,000단계에선 숫자가 계산 불가능해져서 '기본값의 +10%씩'으로 했습니다.) */
  seal: {
    maxStage: 10000,
    growth: 0.10,
    partySize: 3,
    maxRounds: 60,                 // 이 라운드 안에 못 잡으면 패배
    unit: {hp: 100, atk: 10},      // 애셴 Lv.1 기준 능력치 (등급 power · 레벨 · 가호가 곱해짐)
    enemy: {hp: 60, atk: 6},       // 1단계 적
    boss: {every: 10, hp: 2, atk: 1.3},   // 10단계마다 봉인수호자(체력 ×2, 공격 ×1.3)
    review: 0.25,                  // 이미 깬 단계를 복습할 때 보상 비율
    buffStages: 10,                // 도시락 효과가 유지되는 승리 횟수
    reward: {gemBase: 3, gemPer: 0.5, bossMult: 5, resBase: 2, resPer: 0.2,
             big1000: {paragon: .70, ascendant: .24, sovereign: .055, eldritch: .005}},   // 1000단계마다 확정 신도 (등급 확률)
    /* 가호: 결정으로 올리는 영구 강화. 레벨당 효과는 eff배(복리), 비용은 costGrow배(복리)로 늘어납니다. */
    bless: {
      atk: {name: '공격의 가호', base: 30, costGrow: 1.03, eff: 1.025},
      hp:  {name: '체력의 가호', base: 30, costGrow: 1.03, eff: 1.025}
    }
  },

  /* 터 6칸 (칸 번호 = [열, 행]). 0번 터에 시작 밀밭 */
  plots: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [0, 2]],
  startBuild: {0: 'wheat'}
};
