'use strict';
// 12-11: 세로 휴대폰에서 크게 보이는 거실을 옆으로 밀어 볼 수 있게 하고, 아바타가 걸어가면 화면이 따라가요.
(() => {
  const pan = document.getElementById('room-pan');
  const stage = document.getElementById('stage');
  if (!pan || !stage) return;
  const narrow = matchMedia('(orientation: portrait) and (max-width: 650px)');
  let touchedAt = 0, first = true;
  const mark = () => { touchedAt = performance.now(); };
  pan.addEventListener('touchstart', mark, { passive: true });
  pan.addEventListener('wheel', mark, { passive: true });
  pan.addEventListener('pointerdown', mark, { passive: true });

  // 처음 한 번 "옆으로 밀어 보세요" 안내
  const hint = document.createElement('p');
  hint.className = 'room-pan-hint';
  const hintText = () => ({ en: '← Swipe sideways to see the whole room →', es: '← Desliza a los lados para ver toda la sala →' }[document.documentElement.lang] || '← 거실을 옆으로 밀어서 볼 수 있어요 →');
  hint.textContent = hintText();
  pan.after(hint);
  pan.addEventListener('touchstart', () => hint.remove(), { passive: true });
  document.addEventListener('hometextchange', () => { if (hint.isConnected) hint.textContent = hintText(); });
  setTimeout(() => hint.remove(), 9000);

  function avatarX() {
    const fw = document.querySelector('.firewatch-sitter');
    const seat = document.getElementById('seat-sprite'), walk = document.getElementById('sprite');
    const el = [fw, seat, walk].find(e => e && e.getBoundingClientRect().width > 0);
    if (!el) return null;
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return r.left + r.width / 2 - s.left;   // 거실 안에서의 위치(px)
  }
  function follow() {
    if (!narrow.matches || stage.offsetParent === null) return;
    const x = avatarX();
    if (x == null) return;
    const w = pan.clientWidth, left = pan.scrollLeft;
    if (first) { first = false; pan.scrollLeft = x - w / 2; return; }
    if (performance.now() - touchedAt < 2500) return;     // 손으로 밀고 있으면 기다려요
    if (x < left + w * .22 || x > left + w * .78) pan.scrollTo({ left: x - w / 2, behavior: 'smooth' });
  }
  setInterval(follow, 400);
  narrow.addEventListener?.('change', () => { first = true; });
})();
