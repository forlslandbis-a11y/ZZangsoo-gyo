/* ==========================================================
 * 짱수교: 생츄어리 — 게임 데이터 (여기만 고치면 밸런스/내용이 바뀝니다)
 * 시간 단위: ms (1시간 = 3600000)
 * ========================================================== */
window.DATA = {
  tune: {
    saveKey: 'jjangsugyo_sanctuary_v2',
    gachaCost: 50,            // 1회 뽑기 보석
    gachaCost10: 450,         // 10회 뽑기 보석
    pityHero: 40,             // 이 횟수 동안 영웅 이상이 안 나오면 다음 뽑기는 영웅 이상 확정
    prayCapHours: 12,         // 패시브 기도 보석이 쌓이는 최대 시간
    festivalMult: 1,          // 축일 이벤트 배율 (나중에 날짜별로 바꾸세요)
    qualityMult: {1: 1, 2: 1.25, 3: 1.6, 4: 2.1, 5: 3},   // 요리 품질별 봉헌 보석 배율
    maxLv: 5,
    lvBonus: 0.08,            // 레벨당 +8% (생산/기도)
    specBonus: 1.25,          // 신도 특기와 건물이 맞을 때 배율
    dupRefund: {common: 5, rare: 12, hero: 30, legend: 80}   // 최대 레벨 중복 시 환급 보석
  },
  res: {wheat: '밀', berry: '딸기', milk: '우유', gem: '짱수의 보석'},
  rarity: {
    common: {name: '일반', stars: 1, mult: 1,   pray: 1.5, color: '#6FBF5E', color2: '#C3F0A4'},
    rare:   {name: '희귀', stars: 2, mult: 1.6, pray: 3,   color: '#4FA3E8', color2: '#BFE0FF'},
    hero:   {name: '영웅', stars: 3, mult: 2.7, pray: 6,   color: '#E5A12A', color2: '#FFE9A0'},
    legend: {name: '전설', stars: 4, mult: 4.5, pray: 12,  color: '#B65BE8', color2: '#E9C8FF'}
  },
  /* spec: 이 건물에서 일하면 특기 배율. wheat/berry/milk/kitchen/temple */
  believers: {
    laon:   {name: 'test1', title: '밀밭 순례자',   rarity: 'common', spec: 'wheat'},
    doha:   {name: 'test2', title: '견습 제빵사',   rarity: 'common', spec: 'kitchen'},
    ian:    {name: 'test3', title: '목동 지망생',   rarity: 'common', spec: 'milk'},
    seojin: {name: '서진', title: '곡식 운반꾼',   rarity: 'common', spec: 'wheat'},
    haram:  {name: '하람', title: '딸기 재배사',   rarity: 'rare',   spec: 'berry'},
    yugeon: {name: '유건', title: '우유 장인',     rarity: 'rare',   spec: 'milk'},
    siyun:  {name: '시윤', title: '딸기 수호기사', rarity: 'hero',   spec: 'berry'},
    jian:   {name: '지안', title: '면술사',        rarity: 'hero',   spec: 'kitchen'},
    isol:   {name: '이솔', title: '봉인의 파수꾼', rarity: 'legend', spec: 'temple'}
  },
  starters: ['laon', 'doha'],     // 시작 신도는 일반 등급만
  startRes: {wheat: 150, berry: 0, milk: 0, gem: 0},
  /* 건물: type = farm(생산) / kitchen / temple. 비용은 자원 */
  buildings: {
    wheat:   {name: '밀밭',      type: 'farm', res: 'wheat', cycle: 30000,           base: 4,  cost: {},                          desc: '짧게 자라는 밀밭. 신도가 있어야 자랍니다.'},
    berry:   {name: '딸기 농원', type: 'farm', res: 'berry', cycle: 3 * 3600000,     base: 30, cost: {wheat: 60},                 desc: '3시간마다 수확하는 방치형 농원.'},
    ranch:   {name: '목장',      type: 'farm', res: 'milk',  cycle: 2 * 3600000,     base: 24, cost: {wheat: 80, berry: 20},      desc: '2시간마다 우유를 짜는 방치형 목장.'},
    kitchen: {name: '공동주방',  type: 'kitchen', cost: {wheat: 100, berry: 30}, unique: true, desc: '수확한 작물로 요리를 만듭니다. 요리사 신도가 필요해요.'},
    temple:  {name: '신전',      type: 'temple',  cost: {wheat: 150, berry: 50, milk: 30}, unique: true, desc: '요리를 봉헌하고, 쉬는 신도가 기도해 보석을 모읍니다.'}
  },
  recipes: {
    bread: {name: '구운 빵',       cost: {wheat: 6},             time: 30000,  gem: 4},
    toast: {name: '딸기잼 토스트', cost: {wheat: 4, berry: 3},   time: 60000,  gem: 8},
    smilk: {name: '딸기우유',      cost: {berry: 4, milk: 4},    time: 120000, gem: 14},
    pasta: {name: '스파게티',      cost: {wheat: 10, milk: 2},   time: 240000, gem: 22}
  },
  /* 요리사 등급별 품질(★1~★5) 확률 */
  quality: {
    common: [0.30, 0.40, 0.22, 0.07, 0.01],
    rare:   [0.12, 0.30, 0.36, 0.17, 0.05],
    hero:   [0.02, 0.10, 0.28, 0.38, 0.22],
    legend: [0.00, 0.03, 0.15, 0.37, 0.45]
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
    bel: {common: 0.58, rare: 0.30, hero: 0.10, legend: 0.02}
  },
  /* 터 6칸 (칸 번호 = [열, 행]). 0번 터에 시작 밀밭 */
  plots: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [0, 2]],
  startBuild: {0: 'wheat'}
};
