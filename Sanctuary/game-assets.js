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
    // 마을에 서 있는 작은 전신(sprite)은 3D 변환 뒤에 추가 예정
    c1313:         {portrait: 'img/c1313_restored.jpg'},
    rubiel:        {portrait: 'img/rubiel_restored.jpg'},
    tera:          {portrait: 'img/tera_restored.jpg'},
    kai:           {portrait: 'img/kai_restored.jpg'},
    violet:        {portrait: 'img/violet_restored.jpg'},
    jer:           {portrait: 'img/jer_restored.jpg'},
    seventh_prank: {portrait: 'img/seventh_prank.png'},   // 원본: img/hires 쪽이 아니라 img/seventh_prank_restored.png
    ico:           {portrait: 'img/ico_restored.jpg'},
    yura_erin:     {portrait: 'img/yura_erin_restored.jpg'}
  },

  buildings: {
    // wheat: 'img/b_wheat.png', berry: 'img/b_berry.png', ranch: 'img/b_ranch.png', kitchen: 'img/b_kitchen.png', temple: 'img/b_temple.png'
  },
  items: {
    // s_gold: 'img/s_gold.png', h_snow: 'img/h_snow.png'
  }
};
