/* ==========================================================
 * 짱수교: 생츄어리 — 게임 데이터 (여기만 고치면 밸런스/내용이 바뀝니다)
 * 시간 단위: ms (1시간 = 3600000)
 * ========================================================== */
window.DATA = {
  tune: {
    saveKey: 'jjangsugyo_sanctuary_v3',   // 등급 체계가 바뀌어서 v3 (예전 저장은 쓰지 않음)
    gachaCost: 50,            // 1회 뽑기 결정
    gachaCost10: 450,         // 10회 뽑기 결정
    pityHero: 60,             // 이 횟수 동안 '할로우드' 이상이 안 나오면 다음 뽑기는 할로우드 이상 확정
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
   * intro = 캐릭터 소개 · trait = 일반 특성 · combat = 전투 특성 (지금은 설명용 글, 능력치는 등급·레벨·가호로 정해져요)
   * 신청서로 받은 캐릭터들입니다. 소개 글이 없는 캐릭터는 intro·trait·combat을 채우면 돼요. */
  believers: {
    c1313: {name: '1313', title: '일진 놀이 중인 평범한 중딩', rarity: 'ashen', spec: 'wheat',
      intro: '일진 놀이를 하는 평범한 중딩(?)',
      trait: '그냥 일진 놀이 하고 다니는 놈',
      combat: '협박 아닌 협박'},
    rubiel: {name: '루비엘', title: '전투팀의 대장', rarity: 'relic', spec: 'milk',
      intro: '전장 고아다. 살기 위해 전장에서 싸웠고, 어느 정도 잠잠해졌을 때 도망쳤다. 도망치다 교주를 만나 성당으로 오게 되었다. 전투팀의 대장으로 학생들에게 시범을 보이는 반장 역할을 하고 있다. 친한 친구들(신뢰가 있는 애들)에게는 다정하지만, 신뢰가 별로 없는 애들은 경계하고 의심한다. 무기는 성당에서 받은 마법 지팡이. 마법을 잘 쓸 줄 몰라 지팡이 끝에 달린 보석을 날로 사용해 창처럼 쓴다. 가끔 마법도 쓰지만 1~2서클 정도밖에 안 된다.',
      trait: '물마법 1~2서클 정도',
      combat: '끝에 달린 보석을 날로 이용해 창으로 사용한다. 돌진해서 상대의 급소를 정확히 강타'},
    tera: {name: '테라', title: '주인공 일행의 리더', rarity: 'hollowed', spec: 'temple',
      intro: '짱수교에서 거둬진 아이들 중 하나이자 주인공 일행의 리더. 과거 다른 일행들과 함께 성당을 나와 모험을 떠나게 만든 장본인. 성당에서 짱수에 관한 것과 기본적인 마법들을 배워서 아주 똘똘하다. 다급하게 나오느라 잠옷 차림으로 나왔다. 마법 지팡이는 거둬질 때부터 가지고 있었다. (소문에 따르면 짱수님과 생김새가 비슷하다는 말이 떠돈다)',
      trait: '빛의 마법',
      combat: '빛의 마법을 사용한다. 빛의 마법 중 상위권 마법들은 잘 사용하지 못한다.'},
    kai: {name: '카이', title: '설원의 쌍도끼', rarity: 'hollowed', spec: 'wheat',
      intro: '과거 거의 매일 눈이 내리는 추운 지역에 살았다. 그러나 설원의 괴수가 나타나 마을을 습격했고, 어린 나이에 깊은 충격을 받았다. 누구 하나 신경 쓸 틈 없이 도망만 치다 짱수교 성당 근처까지 왔지만, 추운 지역에서만 살던 사람이라 결국 쓰러졌다. 눈을 떠 보니 성당이었고, 거기서 살게 되었다. 쌍도끼는 훈련 시간에 무기가 없어서 창고에서 가져와 지금까지 잘 쓰고 있다.',
      trait: '평타: 도끼치기',
      combat: '버닝처럼 도끼 딜을 넣다가 도끼로 내려치기'},
    violet: {name: '바이올렛', title: '눈물 많은 크리스탈 엘프', rarity: 'paragon', spec: 'temple',
      intro: '과거 정령 중 엘프였다. 인간들이 엘프의 귀를 벽에 걸어두면 신의 목소리가 들린다는 소문이 돌아 한쪽 귀를 뜯겼다. 길을 방황하다가 짱수교의 교주에게 거둬졌고, 그 뒤 테라를 만나 친해졌다. 테라와 다른 일행들과 함께 탈출해 멋진 모험을 떠났다. 과거의 일 때문에 소심하고 눈물이 많다. 전투 상황이 오면 "아니! 또 전투야?!" 하며 챙겨온 경전을 품에 껴안고 싸운다. 엘프였기에 크리스탈 마법을 다루는 학생들 중 상위권이다.',
      trait: '정령의 마법',
      combat: '정령 중 크리스탈 관련 마법을 사용한다. 크리스탈을 만들어 공중에서 떨어뜨리는 사격형'},
    jer: {name: '제르', title: '먹구름의 악마', rarity: 'sovereign', spec: 'berry',
      intro: '먹구름의 악마',
      trait: '매우 킹받는 성격. 인간 세상에 자주 놀러가 장난을 친다.',
      combat: '권총이 무기이며, 맞춘 대상의 꿈을 마음대로 조종할 수 있다. (에임 야르렁)'},
    seventh_prank: {name: '일곱번째 장난', title: '칠고리의 변신자', rarity: 'eldritch', spec: 'kitchen',
      intro: '한때는 한 시간선의 루시퍼였다. (몇 안 되는 여자) 그러나 천국과의 전쟁을 해야 해서 칠죄종들과 함께 전쟁을 했고, 승리의 깃발은 당연하게도 지옥으로 이끌었다. 여유가 생긴 루시퍼는 다친 병사들을 구조하기 시작했다. 구조를 하다 한쪽 팔이 뜯긴 병사 한 명을 발견해 구하려고 했으나, 그는 변장한 엑소시스트(천사)였다. 기습을 당해 루시퍼는 한쪽 눈을 잃었다. 이 기세를 모아 천국의 병사들이 갑자기 지옥을 압도했고, 지옥이 패배하여 천국의 조건으로 루시퍼는 이 시간선을 떠나 다른 시간선의 지옥으로 몸을 옮겼다. 거기서 노숙자처럼 지내다 우연히 그곳을 놀러온 마녀한테 발견되어 거둬져 지금의 모습이 되었다.',
      trait: '평타) 쌍낫으로 돌격',
      combat: '필살) 꼬리에 있는 7고리는 칠죄종들의 고리이다. 고리를 부숴서 그 안에 있는 힘이 자신의 몸에 깃들게 하여 (레이디버그처럼) 변신한다. 두 가지 이상으로 합성도 가능해서 변신 종류가 매우 많다.'},
    ico: {name: '이코', title: '피에 미친 흑마법사', rarity: 'eldritch', spec: 'kitchen',
      intro: '인간이었다가 영업당해 흑마법사가 되었다. 인간이었을 때도 중범죄를 저지른 적이 있다. 피에 미친 사람.',
      trait: '그냥 피를 좋아하는 사이코패스',
      combat: '부엌칼로 상대를 뽝! 몸 재생 능력이 있으며 눈이 약점'},
    yura: {name: '유라', title: '유령 토끼', rarity: 'eldritch', spec: 'milk',
      intro: '유라는 유령+토끼로 조용하고 까칠하다.',
      trait: '에린과 원수임(?)',
      combat: '정신 파괴, 하얀 악귀 & 몸 소멸 악령 소환 가능'},
    erin: {name: '에린', title: '악마 고양이', rarity: 'eldritch', spec: 'kitchen',
      intro: '에린은 악마+고양이로 시끄럽고 무례하다.',
      trait: '유라와 원수임(?)',
      combat: '무엇이든 조종 가능 (한 번 쓸 때마다 살짝 어지러움)'},
    c122: {name: '122', title: '새로 온 신도', rarity: 'ashen', spec: 'berry'},
    vine: {name: '바인', title: '초록 덩굴의 신도', rarity: 'hollowed', spec: 'berry'},
    serena: {name: '세레나', title: '푸른 물결의 신도', rarity: 'paragon', spec: 'milk'},
    oreoll_linnen: {name: '오레올 린넨', title: '흰 날개의 신도', rarity: 'paragon', spec: 'temple'},
    recuem_petal: {name: '레퀴엠 페탈', title: '진혼의 꽃잎', rarity: 'ascendant', spec: 'temple'},
    uvet: {name: '우벳', title: '붉은 눈의 신도', rarity: 'sovereign', spec: 'kitchen'},
    terra_moss_eco: {name: '테라 모스 에코', title: '이끼 정원의 주인', rarity: 'sovereign', spec: 'wheat'},
    florea: {name: '플로레아', title: '맑은 약병의 신도', rarity: 'sovereign', spec: 'berry'},
    moropo_netar_empora: {name: '모르포 넥타르 앰포라', title: '넥타르를 담은 자', rarity: 'eldritch', spec: 'kitchen'},
    ricoris_recuim_vine: {name: '리코리스 레퀴엠 바인', title: '붉은 꽃의 진혼자', rarity: 'eldritch', spec: 'wheat'},
    empirione_sovorine_oureolla: {name: '엠피리언 소버린 아우레올라', title: '깃털의 군주', rarity: 'eldritch', spec: 'temple'},
    cosmos_astralium_infinitas: {name: '코스모스 아스트랄리움 인피니타스', title: '별바다의 주인', rarity: 'eldritch', spec: 'temple'},
    mella: {name: '멜라', title: '고양이 헤드폰의 신도', rarity: 'eldritch', spec: 'milk'}
  },
  /* 예전 테스트 캐릭터 id → 지금 캐릭터 (이미 저장된 진행을 살리기 위한 이름표 바꾸기) */
  legacyIds: {test_ashen: 'c1313', test_relic: 'rubiel', test_hollowed: 'tera', test_paragon: 'violet', test_sovereign: 'jer', test_eldritch: 'seventh_prank', yura_erin: 'yura'},
  /* 스토리에만 나오는 NPC (뽑기 캐릭터로 출시하지 않음) */
  npcs: {
    gyoju: {name: '교주', note: '짱수교의 교주들 중 한 명. 어려운 자들을 도와주고 아이들을 데려와 (보육원) 보살펴 준다. 주인공 일행은 대부분 이분에게 발견되어 거둬졌다. 스토리에만 등장.'}
  },
  starters: ['c1313'],            // 시작 신도는 애셴 등급만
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
    cat: {believer: 0.70, skin: 0.24, hidden: 0.06},
    bel: {ashen: 0.60, relic: 0.22, hollowed: 0.11, paragon: 0.045, ascendant: 0.018, sovereign: 0.005, eldritch: 0.002}   // 합 = 1
  },

  /* ---------- 짱수의 조각 · 봉인 해제 (전투) ----------
   * 1단계부터 maxStage단계까지. 단계가 오를 때마다 적이 growth(=25%)씩 강해집니다.
   * 적 강도 = 1 + growth × (단계 − 1)  → 1단계 ×1, 5단계 ×2, 10,000단계 ×2500.75
   * (※ 복리(1.1배씩)로 하면 10,000단계에선 숫자가 계산 불가능해져서 '기본값의 +25%씩'으로 했습니다.) */
  seal: {
    maxStage: 10000,
    growth: 0.25,
    partySize: 3,
    maxRounds: 60,                 // 이 라운드 안에 못 잡으면 패배
    unit: {hp: 100, atk: 10},      // 애셴 Lv.1 기준 능력치 (등급 power · 레벨 · 가호가 곱해짐)
    enemy: {hp: 60, atk: 6},       // 1단계 적
    boss: {every: 10, hp: 4, atk: 2},   // 10단계마다 봉인수호자(체력 ×4, 공격 ×2)
    rewardMult: 1 / 20,            // 던전 보상 배율
    dropChance: 0.05,              // 100·1000단계 드롭 확률
    run: {heal: 0.15},             // 승리할 때마다 회복 비율
    /* 디버프: from 단계부터 걸리고, 한 단계마다 per만큼 세져서 max까지 */
    debuff: {
    /* 디버프: from 단계부터 걸리고, 한 단계마다 per만큼 세져서 max까지 */
    debuff: {
      weak:   {name: '쇠약',   from: 500,  per: 0.0001,  max: 0.25},  // 아군 공격력 감소 (최대 25%)
      curse:  {name: '저주',   from: 1000, per: 0.0005,  max: 0.5},   // 승리 후 회복량 감소 (최대 50%)
      poison: {name: '독안개', from: 2000, per: 0.00002, max: 0.04}   // 라운드마다 최대 체력의 일부 피해 (최대 4%)
    },
    buffStages: 25,                // 도시락 효과가 유지되는 승리 횟수
    reward: {gemBase: 3, gemPer: 0.5, bossMult: 5, resBase: 2, resPer: 0.2,
             big1000: {paragon: .85, ascendant: .13, sovereign: .019, eldritch: .001}},   // 1000단계마다 확정 신도 (등급 확률)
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
