'use strict';

// 벽난로 앞 불멍 (Claude, 2026-11-21)
// - 벽난로 앞(담요 바구니가 있던 자리)에 방석 세 개를 놓아요. 창가 둥근 방석과 같은 색.
// - 방석을 누르면 아바타가 걸어가 앉아 벽난로 불을 바라봐요(images/firewatch/firewatch-{아바타}[-right].webp).
// - 앉아 있는 동안은 타닥타닥 불 소리만(말 없음). 방석을 다시 누르거나 다른 곳을 누르면 일어나요.
// - 개인 그림을 못 찾으면 공용 기본 불멍 그림으로 대신 앉아요.
(() => {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const t = text => window.homeText ? window.homeText.t(text) : text;
  const layout = window.roomFloorCushions;
  if (!layout) return;
  const CUSHION = layout.image;
  const PUBLIC_IDS = new Set(['man', 'woman', 'girl', 'boy']);
  const pct = (v, total) => (v / total * 100) + '%';
  const SPOTS = layout.spots;
  const CUSHION_NAMES = ['벽난로 앞 방석, 왼쪽', '벽난로 앞 방석, 오른쪽', '벽난로 앞 방석, 앞쪽'];

  const css = document.createElement('style');
  css.textContent = `
    .firewatch-cushion { position: absolute; padding: 0; border: 0; background: none; cursor: pointer; isolation: isolate; }
    .firewatch-cushion img { display: block; width: 100%; height: auto; pointer-events: none; }
    /* 11-21: 바닥에 닿는 그림자(없으면 떠 보임) cushion-shadow */
    .firewatch-cushion::before { content: ""; position: absolute; left: 3%; right: 3%; bottom: -2%; height: 16%; border-radius: 50%;
      background: #2a1406b3; filter: blur(3px); pointer-events: none; z-index: -1; }
    .firewatch-cushion img { filter: drop-shadow(0 3px 2px #3a1f0d88); }
    .firewatch-cushion.is-taken::before { opacity: 1; }
    .firewatch-cushion.is-flipped img { transform: scaleX(-1); }
    .firewatch-cushion:hover img, .firewatch-cushion:focus-visible img { filter: brightness(1.06) drop-shadow(0 3px 2px #3a1f0d88); }
    .firewatch-cushion:focus-visible { outline: 2px solid #795222; outline-offset: 2px; border-radius: 6px; }
    .firewatch-cushion.is-taken img { opacity: 0; }
    .firewatch-sitter { position: absolute; pointer-events: none; transform: translateY(-100%); opacity: 0; transition: opacity .45s ease; }
    .firewatch-sitter.is-shown { opacity: 1; }
    .firewatch-sitter img { display: block; width: 100%; height: auto; }
    body.is-firewatching #avatar { visibility: hidden; }
  `;
  document.head.append(css);
  layout.installStyles();

  const cushions = [];
  const probe = new Image();
  probe.onload = () => SPOTS.forEach(build);
  probe.src = CUSHION;

  function build(spot, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'firewatch-cushion' + (spot.flip ? ' is-flipped' : '');
    // 12-13: 방석 세 개를 화면 낭독기에서도 구분할 수 있게 자리 이름을 붙여요.
    button.dataset.homeAria = CUSHION_NAMES[index] || '벽난로 앞 방석';
    button.setAttribute('aria-label', t(button.dataset.homeAria));
    layout.place(button, spot, index);
    const image = document.createElement('img');
    image.src = CUSHION;
    image.alt = '';
    image.draggable = false;
    button.append(image);
    button.addEventListener('click', event => {
      event.stopPropagation();
      if (sitting && sitting.index === index) stand();
      else sitDown(spot, index);
    });
    stage.append(button);
    cushions[index] = button;
  }

  let sitting = null, walking = false, crackleTimer = 0;
  function publicArt(id, look) {
    const safeId = PUBLIC_IDS.has(id) ? id : 'woman';
    return 'images/firewatch/firewatch-' + safeId + (look === 'right' ? '-right' : '') + '.webp';
  }
  function loadFirst(paths, done) {
    const [path, ...rest] = paths;
    if (!path) { done(null); return; }
    const pic = new Image();
    pic.onload = () => done(path);
    pic.onerror = () => loadFirst(rest, done);
    pic.src = path;
  }
  function sitDown(spot, index) {
    const avatar = window.roomAvatar;
    if (!avatar) return;
    if (walking) { avatar.cancelApproach?.(); if (walking) return; }   // 12-11: 걷는 중에 다른 방석을 눌러도 한 번에 가요
    if (sitting) stand();
    const id = avatar.visitorId?.() || 'woman';
    const privateArt = window.roomExtraFirewatch?.[id];
    const preferred = privateArt
      ? (spot.look === 'right' ? privateArt.right : privateArt.left)
      : publicArt(id, spot.look);
    const fallback = publicArt(privateArt?.fallbackId || id, spot.look);
    const choices = [...new Set([preferred, fallback].filter(Boolean))];
    const box = layout.geometry(spot);
    const centerX = box.centerX / 1920 * 100;
    const bottomY = box.floorY / 1080 * 100;
    const target = { x: centerX, y: bottomY, offsetX: spot.look === 'left' ? 3 : -3, offsetY: 2 };
    walking = true;
    layout.allow(index);
    const started = avatar.approach(target, () => {
      walking = false;
      layout.allow();
      // 개인 그림이 없어도 여기서 멈추지 않고 공용 기본 앉은 그림을 써요.
      loadFirst(choices, art => show(spot, index, art));
    }, () => { walking = false; layout.allow(); });
    if (!started) { walking = false; layout.allow(); }
  }

  function show(spot, index, art) {
    const sitter = document.createElement('div');
    sitter.className = 'firewatch-sitter';
    const box = layout.geometry(spot);
    sitter.style.left = pct(box.left, 1920);
    sitter.style.top = pct(box.floorY + 2, 1080);
    sitter.style.width = pct(box.width, 1920);
    sitter.style.zIndex = String(box.zIndex + 1);
    if (art) {
      const image = document.createElement('img');
      image.src = art;
      image.alt = '';
      sitter.append(image);
    }
    stage.append(sitter);
    document.body.classList.add('is-firewatching');
    cushions[index]?.classList.add('is-taken');
    requestAnimationFrame(() => sitter.classList.add('is-shown'));
    sitting = { index, sitter };
    window.roomYuzuTea?.startCollecting?.();
    const crackle = () => { window.roomFire?.crackle?.(8, .45); crackleTimer = setTimeout(crackle, 7600); };
    crackle();
  }

  function stand() {
    if (!sitting) return;
    clearTimeout(crackleTimer);
    window.roomFire?.quiet?.();
    const { index, sitter } = sitting;
    sitting = null;
    window.roomYuzuTea?.stopCollecting?.();
    document.body.classList.remove('is-firewatching');
    cushions[index]?.classList.remove('is-taken');
    sitter.remove();
  }

  // 다른 곳을 누르면 일어나서 그쪽으로 가요.
  stage.addEventListener('click', event => {
    // 음소거 버튼은 소리만 끄고, 앉아 있는 아바타는 그대로 둬요.
    if (sitting && !event.target.closest('.firewatch-cushion, #room-sound')) stand();
  }, true);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stand(); });
  document.addEventListener('hometextchange', () => {
    cushions.forEach(button => button?.setAttribute('aria-label', t(button.dataset.homeAria || '벽난로 앞 방석')));
  });
  window.roomFirewatch = { stand, get sitting() { return Boolean(sitting); } };
})();
