'use strict';

// 벽난로 위 작은 등불 = 두 분만 들어가는 입구 (Claude, 11-27 인터넷에서도 보이게)
// - 누르면 구글 로그인. 허락된 두 계정(영지님, 현주언니)만 통과해요.
// - 통과하면 거실에 두 분 아바타가 생기고(그림은 잠긴 데이터베이스에서), 서로 보여요 → livingroom-pair.js
// - 다른 방문자에게는 등불이 그냥 등불이에요. 두 분 아바타·말풍선은 다른 사람 화면에 나오지 않아요.
// - 비공개 코드와 그림은 이 공개 저장소(GitHub)에 없어요. 찜질방 홈페이지(Firebase)에서 불러와요.
(() => {
  const localNames = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
  const isLocal = location.protocol === 'file:' || localNames.has(location.hostname);

  const stage = document.getElementById('stage');
  if (!stage) return;

  // 내 컴퓨터(Live Server를 ai-work 폴더에서 켬)에서는 옆 폴더, 인터넷에서는 찜질방 홈페이지
  const BASE = isLocal
    ? new URL('../../jjimjilbang-private/', location.href).href
    : 'https://heart-storybook-jjimjilbang.web.app/';
  const AUTH_URL = BASE + 'firebase-auth.js?v=google-3';
  const PAIR_URL = BASE + 'livingroom-pair.js?v=pair-2';
  const ROOM_URL = BASE + 'index.html';
  const PAIR_KEY = 'jjim-pair-on';   // 이 창에서 로그인했으면 새로고침해도 다시 켜요(창을 닫으면 사라져요)

  const style = document.createElement('style');
  style.textContent = `
    .jjim-secret-door { position:absolute; z-index:5; left:13.6%; top:5.4%; width:4.4%; height:12.2%;
      padding:0; border:0; border-radius:45%; background:transparent; cursor:pointer; }
    .jjim-secret-door:hover { background:radial-gradient(ellipse, #ffe9a52e, transparent 72%); }
    .jjim-secret-door:focus-visible { outline:2px solid #ffe6a8; outline-offset:3px; }
    .jjim-password-dialog { width:min(90vw, 420px); border:1px solid #c99d62; border-radius:16px;
      padding:22px; background:#fff5df; color:#4b3021; box-shadow:0 16px 50px #1d100b88; }
    .jjim-password-dialog::backdrop { background:#1d120ba8; }
    .jjim-password-dialog h2 { margin:0 0 16px; font-size:21px; }
    .jjim-password-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:9px; margin-top:16px; }
    .jjim-password-actions [hidden] { display:none; }
    .jjim-password-dialog button { min-height:40px; padding:7px 16px; border:1px solid #b88750;
      border-radius:999px; background:#f2d49e; color:#4b3021; font:inherit; cursor:pointer; }
    .jjim-password-dialog button[value="close"] { background:#f7ead3; }
    .jjim-password-message { min-height:24px; margin:10px 0 0; color:#8b3f2b; }
  `;
  document.head.append(style);

  const door = document.createElement('button');
  door.type = 'button';
  door.className = 'jjim-secret-door';
  // 12-02 번역(Claude)
  const dt = text => window.homeText ? window.homeText.t(text) : text;
  door.dataset.homeAria = '벽난로 위 작은 등불';
  door.setAttribute('aria-label', dt('벽난로 위 작은 등불'));
  door.title = dt('작은 등불');
  document.addEventListener('hometextchange', () => { door.title = dt('작은 등불'); });
  stage.append(door);

  const dialog = document.createElement('dialog');
  dialog.className = 'jjim-password-dialog';
  dialog.innerHTML = `
    <form method="dialog">
      <h2 data-home-text="들어갈 수 있는 분만 들어올 수 있어요">들어갈 수 있는 분만 들어올 수 있어요</h2>
      <p class="jjim-door-text">허용된 구글 계정으로 확인해 주세요.</p>
      <p class="jjim-password-message" role="alert" aria-live="polite"></p>
      <div class="jjim-password-actions">
        <button type="button" data-enter data-home-text="Google로 들어가기">Google로 들어가기</button>
        <button type="button" data-room hidden data-home-text="찜질방으로 가기">찜질방으로 가기</button>
        <button type="submit" value="close" data-home-text="닫기">닫기</button>
      </div>
    </form>`;
  document.body.append(dialog);
  window.homeText?.apply(dialog);

  const message = dialog.querySelector('.jjim-password-message');
  const text = dialog.querySelector('.jjim-door-text');
  const enter = dialog.querySelector('[data-enter]');
  const toRoom = dialog.querySelector('[data-room]');
  let pair = null;

  function showSignedIn(on) {
    enter.hidden = on;
    toRoom.hidden = !on;
    text.textContent = dt(on ? '거실에서 두 분이 함께 있어요. 찜질방으로 갈 수도 있어요.' : '허용된 구글 계정으로 확인해 주세요.');
  }

  async function startPair(user) {
    try {
      pair = await import(PAIR_URL);
      const result = await pair.startPair(user);
      if (!result.ok) { message.textContent = result.message || ''; return false; }
      try { sessionStorage.setItem(PAIR_KEY, '1'); } catch {}
      showSignedIn(true);
      return true;
    } catch (error) {
      message.textContent = dt('거실 함께 있기를 열지 못했어요.');
      return false;
    }
  }

  async function tryEnter() {
    enter.disabled = true;
    message.textContent = dt('구글 로그인 창을 열고 있어요.');
    try {
      const { signInFromDoor } = await import(AUTH_URL);
      const result = await signInFromDoor();
      if (!result.ok) { message.textContent = result.message; return; }
      message.textContent = '';
      if (await startPair(result.user)) dialog.close();
    } catch (error) {
      message.textContent = dt('구글 로그인에 실패했어요.');
    } finally {
      enter.disabled = false;
    }
  }

  // 12-16: 다른 방문자에게는 그냥 등불. 빠르게 세 번 눌러야 로그인 창이 떠요(이미 들어와 있으면 한 번에).
  let doorTaps = 0, doorTapTimer = 0;
  door.addEventListener('click', () => {
    const signedIn = Boolean(pair && pair.isOn && pair.isOn());
    if (!signedIn) {
      doorTaps += 1;
      clearTimeout(doorTapTimer);
      if (doorTaps < 3) { doorTapTimer = setTimeout(() => { doorTaps = 0; }, 1500); return; }
      doorTaps = 0;
    }
    message.textContent = '';
    showSignedIn(Boolean(pair && pair.isOn && pair.isOn()));
    dialog.showModal();
    (enter.hidden ? toRoom : enter).focus();
  });
  enter.addEventListener('click', tryEnter);
  toRoom.addEventListener('click', () => { location.href = ROOM_URL; });

  // 이 창에서 이미 로그인했으면(새로고침) 조용히 다시 켜요. 로그인이 풀렸으면 아무것도 안 해요.
  let again = false;
  try { again = sessionStorage.getItem(PAIR_KEY) === '1'; } catch {}
  if (again) {
    import(AUTH_URL).then(async auth => {
      const user = auth.currentAllowedUser ? await auth.currentAllowedUser() : null;
      if (user) await startPair(user);
      else { try { sessionStorage.removeItem(PAIR_KEY); } catch {} }
    }).catch(() => {});
  }
})();
