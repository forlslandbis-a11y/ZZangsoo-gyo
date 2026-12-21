/* ==========================================================
 * 이미지 교체 지점. 경로를 적으면 임시 그림 대신 그 이미지를 씁니다.
 *  - portrait : 신도 카드용 상반신/전신 (투명 PNG/WebP 권장, 세로 3:4 정도)
 *  - sprite   : 마을에 서 있는 작은 전신 (투명 PNG/WebP, 발 밑 중앙이 기준점, 권장 높이 약 160px)
 *  - buildings: 건물 한 장 그림 (투명 PNG, 터 하나를 덮는 아이소메트릭, 권장 가로 400px)
 *  - items    : 스킨/히든 아이템 아이콘 (정사각 권장 128px)
 * 예) believers: { laon: {portrait: 'img/laon.png', sprite: 'img/laon_s.png'} }
 * ========================================================== */
window.ASSETS = {
  believers: {
    // 마을에 서 있는 작은 전신(sprite)은 3D 변환 뒤에 추가 예정
    c1313:         {portrait: 'img/c1313.jpg'},
    rubiel:        {portrait: 'img/rubiel.jpg'},
    tera:          {portrait: 'img/tera.jpg'},
    kai:           {portrait: 'img/kai.jpg'},
    violet:        {portrait: 'img/violet.jpg'},
    jer:           {portrait: 'img/jer.jpg'},
    seventh_prank: {portrait: 'img/seventh_prank.png'},   // 원본: img/hires 쪽이 아니라 img/seventh_prank_restored.png
    ico:           {portrait: 'img/ico.jpg'},
    yura_erin:     {portrait: 'img/yura_erin.jpg'}
  },

  buildings: {
    // wheat: 'img/b_wheat.png', berry: 'img/b_berry.png', ranch: 'img/b_ranch.png', kitchen: 'img/b_kitchen.png', temple: 'img/b_temple.png'
  },
  items: {
    // s_gold: 'img/s_gold.png', h_snow: 'img/h_snow.png'
  }
};
