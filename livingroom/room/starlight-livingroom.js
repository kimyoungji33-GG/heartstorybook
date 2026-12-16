'use strict';

// 거실에 「별빛에 실어 보내기」를 붙여요 (Claude, 2026-11-26)
// - 불멍 방석에 앉아 있을 때만(body.is-firewatching) 아래쪽에 "✦ 별빛에 실어 보내기" 단추가 나와요.
// - 적은 마음(글)은 이 컴퓨터의 브라우저에만 남아요. 글은 서버로 보내지 않아요.
// - 12-03: '별하늘 보기'에서 내 별(금빛)과 모두의 별빛(흰 별, 자리만 — starlight-share.js)을 봐요.
// - 단추·쪽지는 방 그림(#stage) 밖에 있어서, 눌러도 불멍에서 일어나지 않아요.
(() => {
  const stage = document.getElementById('stage');
  if (!stage || !window.Starlight) return;
  const muted = () => document.getElementById('room-sound')?.getAttribute('aria-pressed') === 'true';
  const api = window.Starlight.mount({
    mode: 'public',
    stage,
    fire: { x: 10, y: 41 },     // 거실 그림 속 벽난로 불
    chimney: { x: 10, y: 4 },   // 벽난로 위 굴뚝 쪽
    muted,
    backLabel: '거실로 돌아가기',
    showOpen: () => document.body.classList.contains('is-firewatching'),
    // 단추는 방 그림 아래쪽 안에 놓아요(아래 아바타 고르기 줄을 가리지 않게)
    placeOpen: button => {
      const r = stage.getBoundingClientRect();
      button.style.bottom = Math.max(8, innerHeight - r.bottom + 18) + 'px';
    },
    // 12-16: 쪽지도 방 그림 안쪽 아래에 놓아요. 아래 아바타 고르기 줄과 일어나기 단추를 덮지 않게요.
    placePanel: panel => {
      const r = stage.getBoundingClientRect();
      panel.style.bottom = Math.max(8, innerHeight - r.bottom + 14) + 'px';
    },
  });
  new MutationObserver(() => {
    // 불멍에서 일어나면 쓰던 쪽지도 닫아요(날아가는 중에는 그대로)
    if (!document.body.classList.contains('is-firewatching') && !api.busy) api.closePanel();
    api.refresh();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => {
    const panel = document.querySelector('.sl-panel');
    if (panel && !panel.hidden) {
      const r = stage.getBoundingClientRect();
      panel.style.bottom = Math.max(8, innerHeight - r.bottom + 14) + 'px';
    }
  });
  window.roomStarlight = api;
})();
