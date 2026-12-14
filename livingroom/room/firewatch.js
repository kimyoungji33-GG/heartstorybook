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
    /* 12-14: 불멍 중에는 유자가 얼마나 모였는지와 일어나기 단추를 보여 줘요. */
    /* 아래 안내줄(바닥을 누르면 걸어요…) 자리에 넣어서, 휴대폰에서 거실을 옆으로 밀어도 늘 보여요. */
    body.is-firewatching #hint { display: none; }
    .firewatch-panel { display: flex; align-items: center; gap: 10px;
      max-width: 94vw; padding: 7px 8px 7px 14px; border: 1.5px solid #c89650a8; border-radius: 999px; background: #fff8e8f2; color: #4a3322;
      box-shadow: 0 4px 14px #3c230f33; font: 15px/1.35 "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; word-break: keep-all; }
    .firewatch-panel .fw-meter { flex: none; width: 64px; height: 7px; border-radius: 9px; background: #ead8b6; overflow: hidden; }
    .firewatch-panel .fw-meter i { display: block; height: 100%; width: 0; background: #d99a2b; transition: width .5s linear; }
    .firewatch-panel button { flex: none; min-height: 34px; padding: 4px 13px; border: 1px solid #b89461; border-radius: 999px; background: #fff2d6; color: #483225; font: inherit; cursor: pointer; }
    .firewatch-panel button:focus-visible { outline: 2px solid #795222; outline-offset: 2px; }
    @media (max-width: 650px) { .firewatch-panel { font-size: 13px; gap: 7px; } .firewatch-panel .fw-meter { width: 40px; } }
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
    showPanel();
    const crackle = () => { window.roomFire?.crackle?.(8, .45); crackleTimer = setTimeout(crackle, 7600); };
    crackle();
  }

  function stand() {
    if (!sitting) return;
    clearTimeout(crackleTimer);
    window.roomFire?.quiet?.();
    const { index, sitter } = sitting;
    sitting = null;
    hidePanel();
    window.roomYuzuTea?.stopCollecting?.();
    document.body.classList.remove('is-firewatching');
    cushions[index]?.classList.remove('is-taken');
    sitter.remove();
  }

  // 12-14: 앉아 있는 동안 위쪽에 작은 안내를 띄워요. 유자가 얼마나 모였는지 막대로 보이고, 일어나기 단추가 있어요.
  let panel = null, panelTimer = 0, panelText = '';
  function panelMessage() {
    const count = window.roomYuzuTea?.count ?? 0;
    return count >= 3
      ? t('유자 단지가 가득 찼어요. 단지를 누르면 차를 드릴 수 있어요.')
      : (window.homeText ? window.homeText.t('불을 바라보며 유자를 모으는 중이에요 · 유자 {count}/3', { count }) : '불을 바라보며 유자를 모으는 중이에요 · 유자 ' + count + '/3');
  }
  function updatePanel() {
    if (!panel) return;
    const message = panelMessage();
    if (message !== panelText) { panelText = message; panel.querySelector('.fw-text').textContent = message; }
    const meter = panel.querySelector('.fw-meter i');
    const yuzu = window.roomYuzuTea;
    meter.style.width = Math.round((yuzu ? yuzu.progress() : 0) * 100) + '%';
    panel.querySelector('button').textContent = t('일어나기');
  }
  function showPanel() {
    hidePanel();
    panel = document.createElement('div');
    panel.className = 'firewatch-panel';
    panel.innerHTML = '<span class="fw-text" role="status"></span><span class="fw-meter" aria-hidden="true"><i></i></span><button type="button"></button>';
    panel.addEventListener('click', event => event.stopPropagation());
    panel.querySelector('button').addEventListener('click', () => stand());
    const hint = document.getElementById('hint');
    if (hint) hint.after(panel); else stage.append(panel);
    panelText = '';
    updatePanel();
    panelTimer = setInterval(updatePanel, 500);
  }
  function hidePanel() {
    clearInterval(panelTimer);
    panel?.remove();
    panel = null;
  }

  // 다른 곳을 누르면 일어나서 그쪽으로 가요.
  stage.addEventListener('click', event => {
    // 음소거 버튼은 소리만 끄고, 앉아 있는 아바타는 그대로 둬요.
    if (sitting && !event.target.closest('.firewatch-cushion, #room-sound, .firewatch-panel')) stand();
  }, true);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stand(); });
  document.addEventListener('hometextchange', () => {
    cushions.forEach(button => button?.setAttribute('aria-label', t(button.dataset.homeAria || '벽난로 앞 방석')));
    panelText = '';
    updatePanel();
  });
  window.roomFirewatch = { stand, get sitting() { return Boolean(sitting); } };
})();
