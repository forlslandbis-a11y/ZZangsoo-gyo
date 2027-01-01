/* 3D 캐릭터(GLB): 마을용 sprite를 자동으로 찍고, 소개 화면에서는 돌려볼 수 있게 합니다.
 * ASSETS.believers[id].model 이 하나도 없으면 아무것도 내려받지 않습니다. */
(() => {
  'use strict';
  const list = Object.values((window.ASSETS && ASSETS.believers) || {}).filter(a => a.model);
  if (!list.length) return;
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
  const lib = Promise.all([import(CDN + '/+esm'), import(CDN + '/examples/jsm/loaders/GLTFLoader.js/+esm')]);
  const cache = {};
  const load = url => cache[url] || (cache[url] = lib.then(([, L]) => new L.GLTFLoader().loadAsync(url + '?v=' + ('20270101c'))));

  /* 모델을 발밑 (0,0,0), 키 1로 맞춰 장면에 올림 */
  function stage(T, gltf, cfg) {
    const scene = new T.Scene(), m = gltf.scene, pivot = new T.Group();
    m.position.set(0, 0, 0); m.scale.setScalar(1); m.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(m), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
    const k = 1 / (size.y || 1);
    m.scale.setScalar(k); m.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    /* 재질에 metallic 값이 없으면 금속(1)으로 읽혀 검게 나와서 0으로 */
    m.traverse(o => { if (o.material) o.material.metalness = 0; });
    pivot.add(m); pivot.rotation.y = (cfg.yaw || 0) * Math.PI / 180;
    const sun = new T.DirectionalLight(0xffffff, 2); sun.position.set(2, 3, 2);
    scene.add(pivot, new T.HemisphereLight(0xffffff, 0x445066, 2), sun);
    return {scene, pivot, m, wide: Math.max(size.x, size.z) * k};
  }
  const renderer = (T, w, h) => { const r = new T.WebGLRenderer({alpha: true, antialias: true}); r.setSize(w, h, false); return r; };

  /* 마을 sprite: 아이소메트릭 각도로 한 장씩 찍기 (90×150 비율) */
  async function shoot() {
    if (list.every(a => a.sprite)) return;   // 미리 찍어 둔 그림이 있으면 모델을 안 받음
    const [T] = await lib, r = renderer(T, 270, 450);
    for (const a of list) {
      if (a.sprite) continue;
      try {
        const s = stage(T, await load(a.model), a), sc = a.scale || 1;
        const half = Math.max(0.8, s.wide * 1.3) / sc;
        const cam = new T.OrthographicCamera(-half * 0.6, half * 0.6, half, -half, 0.1, 20);
        const el = Math.PI / 7, az = Math.PI / 4, mid = half - 0.08;
        cam.position.set(Math.sin(az) * Math.cos(el) * 5, Math.sin(el) * 5 + mid, Math.cos(az) * Math.cos(el) * 5);
        cam.lookAt(0, mid, 0);
        r.render(s.scene, cam);
        const png = await new Promise(ok => r.domElement.toBlob(ok, 'image/png'));
        a.sprite = URL.createObjectURL(png);
      } catch (e) { console.warn('3D 모델을 못 불러왔어요:', a.model, e); }
    }
    r.dispose(); r.forceContextLoss();
  }

  /* 소개 화면: 드래그로 회전, 애니메이션이 있으면 첫 번째를 재생 */
  async function view(host, url, opt) {
    try {
      const [T] = await lib, gltf = await load(url);
      if (!host.isConnected) return;
      const cfg = list.find(a => a.model === url) || {}, s = stage(T, gltf, cfg), r = renderer(T, 600, 800);
      const cv = r.domElement; cv.className = 'bigpt'; cv.style.cssText = 'width:100%;aspect-ratio:3/4;touch-action:none;cursor:grab';
      const cam = new T.PerspectiveCamera(30, 3 / 4, 0.1, 50); cam.position.set(0, 0.6, Math.max(2.3, s.wide * 2.8)); cam.lookAt(0, 0.5, 0);
      const mix = gltf.animations[0] ? new T.AnimationMixer(s.m) : null; if (mix) mix.clipAction(gltf.animations[0]).play();
      let x = null, moved = 0, n = 0, last = performance.now();
      // 로비에서는 서 있는 동작부터
      const idle = opt && opt.idle ? gltf.animations.findIndex(c => c.name === 'idle') : -1;
      if (mix && idle > 0) { mix.stopAllAction(); n = idle; mix.clipAction(gltf.animations[n]).play(); }
      // 짧게 누르면 다음 동작 (걷기 ↔ 대기)
      const next = () => { if (!mix || gltf.animations.length < 2) return; mix.stopAllAction(); n = (n + 1) % gltf.animations.length; mix.clipAction(gltf.animations[n]).play(); };
      cv.onpointerdown = e => { x = e.clientX; moved = 0; cv.setPointerCapture(e.pointerId); };
      cv.onpointermove = e => { if (x != null) { moved += Math.abs(e.clientX - x); s.pivot.rotation.y += (e.clientX - x) * 0.01; x = e.clientX; } };
      cv.onpointerup = () => { if (x != null && moved < 6) next(); x = null; };
      cv.onpointercancel = () => { x = null; };
      host.replaceChildren(cv);
      const loop = t => {
        if (!cv.isConnected) { if (mix) mix.stopAllAction(); r.dispose(); r.forceContextLoss(); return; }
        if (mix) mix.update(Math.max(0, t - last) / 1000); last = t;
        if (!mix) { const k = Math.sin(t / 420); s.pivot.scale.set(1 - k * 0.008, 1 + k * 0.016, 1 - k * 0.008); }   // 뼈대 없는 모델: 숨쉬기
        r.render(s.scene, cam); requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch (e) { console.warn('3D 보기 실패, 그림을 대신 씁니다:', url, e); }
  }
  window.SANC3D = {view};
  shoot();
})();
