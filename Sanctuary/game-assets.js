/* ==========================================================
 * 이미지 교체 지점. 경로를 적으면 임시 그림 대신 그 이미지를 씁니다.
 *  - portrait : 신도 카드용 상반신/전신 (투명 PNG/WebP 권장, 세로 3:4 정도)
 *  - sprite   : 마을에 서 있는 작은 전신 (투명 PNG/WebP, 발 밑 중앙이 기준점, 권장 높이 약 160px)
 *  - buildings: 건물 한 장 그림 (투명 PNG, 터 하나를 덮는 아이소메트릭, 권장 가로 400px)
 *  - items    : 스킨/히든 아이템 아이콘 (정사각 권장 128px)
 * 예) believers: { laon: {portrait: 'img/laon.png', sprite: 'img/laon_s.png'} }
 * ========================================================== */
window.ASSETS = {
  /* 3D 캐릭터: models/<id>.glb 를 올리고 그 줄에 model을 추가하세요.
   *   c1313: {portrait: 'img/c1313_restored.jpg', model: 'models/c1313.glb'},
   * yaw: 정면이 안 맞을 때 돌릴 각도(도) · scale: 마을 크기 보정 (기본 1) */
  believers: {
    c122: {portrait: 'img/m/c122_front.png', sprite: 'img/m/c122_sprite.png', model: 'models/c122.glb'},
    c1313: {portrait: 'img/c1313_restored.jpg', sprite: 'img/m/c1313_sprite.png', model: 'models/c1313.glb'},
    cosmos_astralium_infinitas: {portrait: 'img/m/cosmos_astralium_infinitas_front.png', sprite: 'img/m/cosmos_astralium_infinitas_sprite.png', model: 'models/cosmos_astralium_infinitas.glb'},
    empirione_sovorine_oureolla: {portrait: 'img/m/empirione_sovorine_oureolla_front.png', sprite: 'img/m/empirione_sovorine_oureolla_sprite.png', model: 'models/empirione_sovorine_oureolla.glb'},
    erin: {portrait: 'img/m/erin_front.png', sprite: 'img/m/erin_sprite.png', model: 'models/erin.glb'},
    florea: {portrait: 'img/m/florea_front.png', sprite: 'img/m/florea_sprite.png', model: 'models/florea.glb'},
    ico: {portrait: 'img/ico_restored.jpg', sprite: 'img/m/ico_sprite.png', model: 'models/ico.glb'},
    jer: {portrait: 'img/jer_restored.jpg', sprite: 'img/m/jer_sprite.png', model: 'models/jer.glb'},
    kai: {portrait: 'img/kai_restored.jpg', sprite: 'img/m/kai_sprite.png', model: 'models/kai.glb'},
    mella: {portrait: 'img/m/mella_front.png', sprite: 'img/m/mella_sprite.png', model: 'models/mella.glb'},
    moropo_netar_empora: {portrait: 'img/m/moropo_netar_empora_front.png', sprite: 'img/m/moropo_netar_empora_sprite.png', model: 'models/moropo_netar_empora.glb'},
    oreoll_linnen: {portrait: 'img/m/oreoll_linnen_front.png', sprite: 'img/m/oreoll_linnen_sprite.png', model: 'models/oreoll_linnen.glb'},
    recuem_petal: {portrait: 'img/m/recuem_petal_front.png', sprite: 'img/m/recuem_petal_sprite.png', model: 'models/recuem_petal.glb'},
    ricoris_recuim_vine: {portrait: 'img/m/ricoris_recuim_vine_front.png', sprite: 'img/m/ricoris_recuim_vine_sprite.png', model: 'models/ricoris_recuim_vine.glb'},
    serena: {portrait: 'img/m/serena_front.png', sprite: 'img/m/serena_sprite.png', model: 'models/serena.glb'},
    seventh_prank: {portrait: 'img/seventh_prank.png', sprite: 'img/m/seventh_prank_sprite.png', model: 'models/seventh_prank.glb', yaw: 180},
    tera: {portrait: 'img/tera_restored.jpg', sprite: 'img/m/tera_sprite.png', model: 'models/tera.glb'},
    terra_moss_eco: {portrait: 'img/m/terra_moss_eco_front.png', sprite: 'img/m/terra_moss_eco_sprite.png', model: 'models/terra_moss_eco.glb'},
    uvet: {portrait: 'img/m/uvet_front.png', sprite: 'img/m/uvet_sprite.png', model: 'models/uvet.glb'},
    vine: {portrait: 'img/m/vine_front.png', sprite: 'img/m/vine_sprite.png', model: 'models/vine.glb'},
    violet: {portrait: 'img/violet_restored.jpg', sprite: 'img/m/violet_sprite.png', model: 'models/violet.glb'},
    yura: {portrait: 'img/m/yura_front.png', sprite: 'img/m/yura_sprite.png', model: 'models/yura.glb'},
    rubiel: {portrait: 'img/rubiel_restored.jpg'}
  },

  buildings: {
    // wheat: 'img/b_wheat.png', berry: 'img/b_berry.png', ranch: 'img/b_ranch.png', kitchen: 'img/b_kitchen.png', temple: 'img/b_temple.png'
  },
  items: {
    // s_gold: 'img/s_gold.png', h_snow: 'img/h_snow.png'
  }
};

/* 마을에서 걷는 그림 (루비엘은 모델이 없어서 제외) */
Object.values(ASSETS.believers).forEach(a => { if (a.sprite) a.walk = a.sprite.replace('_sprite.png', '_walk.png'); });

/* 2D 원화. 여기에 줄을 추가하면 2D 보기에 나옵니다 */
const ART2D = {c1313: 'img/c1313_restored.jpg', tera: 'img/tera_restored.jpg', kai: 'img/kai_restored.jpg', violet: 'img/violet_restored.jpg',
  jer: 'img/jer_restored.jpg', ico: 'img/ico_restored.jpg', seventh_prank: 'img/seventh_prank.png', rubiel: 'img/rubiel_restored.jpg',
  yura: 'img/art_yura.jpg', erin: 'img/art_erin.jpg'};
Object.keys(ART2D).forEach(id => { if (ASSETS.believers[id]) ASSETS.believers[id].art = ART2D[id]; });
/* 3D가 원화와 많이 달라 로비·도감에서 2D를 먼저 보여 줄 캐릭터 (빼려면 지우세요) */
['c1313', 'ico', 'yura'].forEach(id => { ASSETS.believers[id].prefer2d = true; });
