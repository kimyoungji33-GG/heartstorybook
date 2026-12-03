'use strict';

// 거실의 동물 식구와 놀이.
// - 모모·세미: 평소엔 할아버지·할머니 옆 원래 자리에 있어요. 캣타워를 누르면 와서 자요(세미 1층, 모모는 껑충 뛰어 2층).
// - 보리(골든리트리버): 책장 옆 햇살 자리에서 쉬다가, 공이나 인형을 던지면 주워 와요.
// - 장난감 바구니(캣타워 옆): 낚싯대로 고양이랑 놀기, 보리에게 공·인형 던지기.
// - 군고구마 찜기: 감 먹기처럼 할머니 → 할아버지께 드리고, 마지막에 대사 없이 호호 불어 먹어요.
// 그림은 images/pets/ 에 넣으면 바뀌어요(파일 이름은 아래 ART 참고). 없으면 거실 고양이 그림과 임시 그림을 써요.
(() => {
  const stage = document.getElementById('stage');
  if (!stage || !window.roomFamily) return;
  const $ = id => document.getElementById(id);
  const t = (text, values) => window.homeText ? window.homeText.t(text, values) : text;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || document.getElementById('experience')?.classList.contains('motion-still');
  const isPublic = /github\.io$/.test(location.hostname);

  // ---------- 켜고 끄기 ----------
  // 11-17 밤: 고양이는 할아버지·할머니처럼 원래 자리에 가만히 있어요. 보리만 더해서 같이 책 읽기.
  // 캣타워, 고양이 돌아다니기, 장난감 바구니(낚싯대·공·인형)는 코드만 남겨 두고 꺼 뒀어요. 다시 쓰려면 true.
  const FEATURES = { catNap: true };
  // 11-21: 모모·세미는 보리 곁 햇살 자리에서 낮잠. 누르면 일어나 앉았다가 12초 뒤 다시 자요(걷기는 나중에).
  const NAP_SPOT = { momo: { x: 86.8, y: 70.6, facing: 1, width: 12 }, semi: { x: 77.4, y: 70.9, facing: 1, width: 7.2 } }; // 보리 아래쪽(앞). width: 새 자는 그림(11-21) 너비 %

  // ---------- 자리(거실 그림 기준 %) ----------
  const BORI_HOME = { x: 82, y: 66 };          // 책장 옆 햇살 드는 자리
  const POT = { x: 17, y: 44 };                 // 군고구마 찜기
  const POT_APPROACH = { x: 21, y: 63 };

  // 새 고양이 그림: 지금은 sleep(웅크려 자기)만 있어요. 없는 그림(앉기·옆모습·뛰기·걷기)은 부르지 않아요(12-03 영지님: 안 열리는 그림 지우기).
  // 고양이 걷기·앉기 그림은 찜질방에서 쓸 거예요(12-03).
  function newCatArt(id) {
    return { newSleep: 'images/pets/' + id + '-sleep.png' };
  }
  const ART = {
    // 지금 쓰는 고양이 그림(side, sleep)과, 새로 그리면 바꿔 쓸 그림(images/pets/모모·세미-…png).
    momo: { side: 'images/momo_right.webp', sleep: 'images/pets/momo-sleep.png', ...newCatArt('momo') },
    semi: { side: 'images/semi_right.webp', sleep: 'images/semi_sleep.webp', ...newCatArt('semi') },
    bori: {
      lie: 'images/pets/bori-lie.webp', sit: 'images/pets/bori-sit.webp',
      run: 'images/pets/bori-run.webp',
      // 11-20 저녁: 있으면 씀(ChatGPT 그림 → Claude가 webp로 바꿔 넣음)
      walk1: 'images/pets/bori-walk-1.webp', walk2: 'images/pets/bori-walk-2.webp',
      walk3: 'images/pets/bori-walk-3.webp', walk4: 'images/pets/bori-walk-4.webp',
      wake: 'images/pets/bori-wake.webp',
      // bori-lean(턱 괴고 쉬기) 그림은 폴더에 보관. 나중에 이야기 나누기 낮은 방석에 둘러앉을 때 쓸 예정.
    },
    sweetPotato: 'images/pets/sweet-potato.webp',   // 11-20: ChatGPT 그림(원본 png 도 폴더에)
    elderEat: { grandma: 'images/pets/grandma-sweet-potato.webp', grandpa: 'images/pets/grandpa-sweet-potato.webp' },
  };
  const found = {};
  // 그림을 불러오는 중에 다시 물어보면, 다 불러온 뒤에 알려 줘요(11-20 고침: 공개판에서 찜기가 계속 숨어 있던 문제).
  const waiting = {};
  function probe(path, done) {
    if (!path) return;   // 없는 그림은 부르지 않아요
    if (found[path]) { done?.(path); return; }
    if (found[path] === false) return;
    if (done) (waiting[path] ||= []).push(done);
    if (found[path] === null) return;
    found[path] = null;
    const image = new Image();
    image.onload = () => { found[path] = path; (waiting[path] || []).forEach(f => f(path)); delete waiting[path]; };
    image.onerror = () => { found[path] = false; delete waiting[path]; };
    image.src = path;
  }
  Object.values(ART).forEach(value => {
    if (typeof value === 'string') probe(value);
    else Object.values(value).forEach(path => typeof path === 'string' ? probe(path) : Object.values(path).forEach(p => probe(p)));
  });

  // ---------- 작은 소리 ----------
  let audioCtx = null;
  const muted = () => document.getElementById('room-sound')?.getAttribute('aria-pressed') === 'true';
  function tone(freq, length = .15, type = 'sine', volume = .12, slide = 1) {
    if (muted()) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slide !== 1) osc.frequency.exponentialRampToValueAtTime(freq * slide, now + length);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + length + .02);
    } catch {}
  }
  const woof = () => { tone(260, .12, 'square', .06, .7); setTimeout(() => tone(240, .14, 'square', .06, .65), 170); };
  const ting = () => { tone(1500, .2, 'triangle', .08); setTimeout(() => tone(1900, .2, 'triangle', .06), 90); };
  const whoosh = () => tone(500, .35, 'sine', .05, 2.2);

  // ---------- 움직이기 ----------
  function moveTo(item, target, speed, onStep, done, steady = false) {
    cancelAnimationFrame(item.frame || 0);
    const start = { x: item.x, y: item.y };
    const length = Math.hypot((target.x - start.x) * 1.78, target.y - start.y);
    const duration = still() ? 0 : Math.max(300, length / speed * 1000);
    const began = performance.now();
    const step = now => {
      const p = duration ? Math.min(1, (now - began) / duration) : 1;
      // steady: 걷기 그림과 맞게 같은 빠르기로(처음과 끝에 미끄러지지 않게)
      const e = steady ? p : (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
      item.x = start.x + (target.x - start.x) * e;
      item.y = start.y + (target.y - start.y) * e;
      onStep?.();
      if (p < 1) item.frame = requestAnimationFrame(step);
      else { item.frame = 0; done?.(); }
    };
    item.frame = requestAnimationFrame(step);
  }

  // 캣타워·장난감·고양이 걸어 다니기·보리 공 물어 오기는 찜질방으로 옮겼어요(12-03 영지님). 원래 코드: jjimjilbang-private/_보관_거실고양이놀이_2026-12-03/
  // ---------- 고양이 ----------
  const cats = [];
  function setupCats() {
    const entries = window.roomFamily.pets?.() || [];
    for (const entry of entries) {
      if (!entry?.el || cats.some(cat => cat.id === entry.c.id)) continue;
      const img = entry.el.querySelector('img');
      cats.push({
        id: entry.c.id, c: entry.c, el: entry.el, img,
        sitSrc: entry.c.img, baseWidth: parseFloat(entry.c.w) || 6,
        x: entry.c.x, y: entry.c.y, home: { x: entry.c.x, y: entry.c.y }, state: 'sit', facing: 1, timer: 0, frame: 0,
      });
    }
    if (FEATURES.catNap) cats.forEach(napWithBori);
  }

  // 보리 곁에서 낮잠, 누르면 일어나 앉기
  function napWithBori(cat) {
    const spot = NAP_SPOT[cat.id];
    if (!spot || cat.napSetup) return;
    cat.napSetup = true;
    cat.x = spot.x; cat.y = spot.y; cat.home = { x: spot.x, y: spot.y };
    placeCat(cat);
    showCat(cat, 'sleep', spot.facing);
    // 새 자는 그림이 늦게 불러와져도 다시 그려요.
    probe(ART[cat.id]?.newSleep, () => { if (cat.state === 'sleep') showCat(cat, 'sleep', spot.facing); });
    cat.el.addEventListener('click', () => {
      clearTimeout(cat.napTimer);
      if (cat.state === 'sleep') showCat(cat, 'sit', spot.facing);
      cat.napTimer = setTimeout(() => {
        if (document.querySelector('.fam-bubble') && cat.id === 'semi') { cat.napTimer = setTimeout(() => showCat(cat, 'sleep', spot.facing), 8000); return; }
        showCat(cat, 'sleep', spot.facing);
      }, still() ? 4000 : 12000);
    });
  }

  function placeCat(cat) {
    cat.c.x = cat.x;
    cat.c.y = cat.y;
    cat.el.style.left = cat.x + '%';
    cat.el.style.top = cat.y + '%';
    cat.el.style.zIndex = String(Math.round(cat.y * 10));
  }

  function showCat(cat, state, facing = cat.facing) {
    cat.state = state;
    cat.facing = facing;
    const art = ART[cat.id] || {};
    let src = cat.sitSrc;
    let width = cat.baseWidth;
    if (state === 'sleep') { src = found[art.newSleep] || art.sleep; width = found[art.newSleep] && NAP_SPOT[cat.id]?.width || cat.baseWidth * 1.5; }
    if (cat.img.getAttribute('src') !== src) cat.img.src = src;
    const front = state === 'sit';
    cat.img.style.aspectRatio = front ? '' : 'auto';
    cat.img.style.scale = front ? '' : (facing < 0 ? '-1 1' : '1 1');
    cat.el.style.width = width + '%';
    cat.el.classList.toggle('pet-side', !front);
    cat.el.classList.toggle('pet-sleeping', state === 'sleep');
  }

  // ---------- 보리 ----------
  // 11-20 저녁: 자연스럽게 다듬기
  // - 그림을 바꿀 때 툭 바뀌지 않고 0.5초 동안 스르르 겹쳐 바뀌어요(두 장을 겹쳐 두고 번갈아 씀).
  // - 걸을 때: 걷기 그림 4장(bori-walk-1~4)이 있으면 번갈아 보여 진짜 걷는 것처럼, 없으면 걸음 그림 한 장이 살짝만 흔들려요.
  // - 자다가 누르면: 고개 드는 그림(bori-wake)이 있으면 먼저 고개를 들고, 그다음 천천히 일어나 앉아요. 잠시 뒤 다시 엎드려요.
  // - 책 읽기: 누군가 책을 읽으면 노란 방석 오른쪽으로 와서 몸을 붙이고 엎드려요.
  const bori = { x: BORI_HOME.x, y: BORI_HOME.y, state: 'lie', facing: -1, frame: 0, el: null, img: null, imgs: null, cur: 0, icon: null, walkTimer: 0, fadeTimer: 0, napTimer: 0 };
  // 그림 크기(보리 상자 너비 13% 기준, 같은 강아지 크기로 보이게)
  const BORI_SIZE = { lie: 100, wake: 100, sit: 57.7, run: 92.3, walk: 96.5, carry: 92.3 };
  const BORI_WALK = [ART.bori.walk1, ART.bori.walk2, ART.bori.walk3, ART.bori.walk4];
  const hasWalkFrames = () => BORI_WALK.every(path => found[path]);
  // 걸음 빠르기(어슬렁어슬렁): 다리 한 동작 0.38초, 몸은 그 걸음만큼만 나아가게(다리만 파다닥 빨리 움직이지 않게)
  const BORI_STEP_MS = 380;
  const BORI_WALK_SPEED = 6.5;
  function boriAvailable() {
    return Boolean(found[ART.bori.lie] || found[ART.bori.sit]) || !isPublic;
  }
  function setupBori() {
    if (bori.el || !boriAvailable()) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'pet-bori';
    el.dataset.homeAria = '보리';
    el.setAttribute('aria-label', t('보리'));
    const imgs = [0, 1].map(() => {
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.hidden = true;
      return img;
    });
    const icon = document.createElement('span');
    icon.className = 'pet-bori-icon';
    icon.textContent = '🐕';
    el.append(...imgs, icon);
    el.addEventListener('click', event => {
      event.stopPropagation();
      // 소리·하트 없이: 자고 있었으면 천천히 깨서 일어나 앉아요.
      if (bori.state !== 'lie' || readingWithBori || bori.frame) return;
      clearTimeout(bori.napTimer);
      const sitUp = () => {
        if (bori.state !== 'wake' && bori.state !== 'lie') return;
        showBori('sit');
        bori.napTimer = setTimeout(() => {
          if (bori.state === 'sit' && !readingWithBori && !bori.frame) showBori('lie');
        }, still() ? 0 : 12000);
      };
      if (found[ART.bori.wake]) { showBori('wake'); bori.napTimer = setTimeout(sitUp, still() ? 0 : 1100); }
      else sitUp();
    });
    stage.append(el);
    Object.assign(bori, { el, imgs, img: imgs[0], icon });
    blockAvatarAtBori();
    placeBori();
    showBori('lie', bori.facing, false);
  }
  // 11-20: 아바타가 보리를 통과하지 않고 비켜 가게, 가만히 있는 보리 자리를 길막이(고양이처럼)로 더해요.
  // room.js 는 그대로 두고, family.js 의 blockers 목록에 보리 하나만 덧붙여요.
  function boriShape() {
    if (!bori.el || bori.state === 'run' || bori.state === 'carry' || bori.frame) return null;
    const lying = bori.state === 'lie' || bori.state === 'wake';
    const shape = { x: bori.x, y: bori.y - (lying ? 1.2 : 1), rx: lying ? 5.2 : 2.4, ry: lying ? 1.7 : 1.4, sortKey: bori.y };
    // 아바타가 이미 보리 자리에 서 있으면(보리가 그 옆으로 온 경우) 갇히지 않게 이번엔 빼요.
    const a = avatarSpot();
    const dx = (a.x - shape.x) / (shape.rx + 2.5);
    const dy = (a.y - shape.y) / (shape.ry + 3);
    return dx * dx + dy * dy < 1 ? null : shape;
  }
  function blockAvatarAtBori() {
    const family = window.roomFamily;
    if (!family || family.withBori) return;
    const base = family.blockers;
    family.blockers = () => {
      const list = base();
      const shape = boriShape();
      return shape ? list.concat(shape) : list;
    };
    family.withBori = true;
  }
  function placeBori() {
    if (!bori.el) return;
    bori.el.style.left = bori.x + '%';
    bori.el.style.top = bori.y + '%';
    bori.el.style.zIndex = String(Math.round(bori.y * 10));
  }
  // 그림 바꾸기: fade 이면 새 그림이 스르르 나타나고 예전 그림이 스르르 사라져요.
  function setBoriArt(path, size, fade) {
    const [a, b] = [bori.imgs[bori.cur], bori.imgs[1 - bori.cur]];
    clearTimeout(bori.fadeTimer);
    b.classList.remove('is-in', 'is-out');
    a.classList.remove('is-in', 'is-out');
    if (a.dataset.path === path && !a.hidden) { a.style.width = size + '%'; b.hidden = true; return; }
    if (!fade || still() || a.hidden) {
      a.src = path; a.dataset.path = path; a.style.width = size + '%'; a.hidden = false; b.hidden = true;
      return;
    }
    b.src = path; b.dataset.path = path; b.style.width = size + '%'; b.hidden = false;
    b.classList.add('is-in');
    a.classList.add('is-out');
    bori.cur = 1 - bori.cur;
    bori.img = b;
    bori.fadeTimer = setTimeout(() => { a.hidden = true; a.classList.remove('is-out'); b.classList.remove('is-in'); }, 520);
  }
  function stopWalking() {
    clearInterval(bori.walkTimer);
    bori.walkTimer = 0;
    bori.el?.classList.remove('has-walk');
  }
  function showBori(state, facing = bori.facing, fade = true) {
    if (!bori.el) return;
    stopWalking();
    bori.state = state;
    bori.facing = facing;
    bori.el.style.setProperty('--facing', facing < 0 ? -1 : 1);
    bori.el.dataset.state = state;
    if ((state === 'run' || state === 'carry') && hasWalkFrames()) {
      let i = 0;
      bori.el.classList.add('has-art', 'has-walk');
      bori.icon.hidden = true;
      setBoriArt(found[BORI_WALK[0]], BORI_SIZE.walk, false);
      if (!still()) bori.walkTimer = setInterval(() => { i = (i + 1) % 4; setBoriArt(found[BORI_WALK[i]], BORI_SIZE.walk, false); }, BORI_STEP_MS);
      return;
    }
    const order = { lie: ['lie', 'sit'], sit: ['sit', 'lie'], wake: ['wake', 'sit', 'lie'], run: ['run', 'sit'], carry: ['carry', 'run', 'sit'] }[state];
    const key = order.find(k => found[ART.bori[k]]);
    bori.icon.hidden = Boolean(key);
    bori.el.classList.toggle('has-art', Boolean(key));
    if (!key) { bori.imgs.forEach(img => { img.hidden = true; }); return; }
    // 걷기 시작과 멈춤은 바로, 나머지(깨기, 일어나기, 엎드리기, 기대기)는 스르르
    const quick = state === 'run' || state === 'carry' || bori.imgs[bori.cur].dataset.path?.includes('-walk-');
    setBoriArt(found[ART.bori[key]], BORI_SIZE[key], fade && !quick);
  }

  // ---------- 보리와 같이 책 읽기 ----------
  // 방석에 앉아 책을 펴면 보리가 와서 옆에 기대거나 엎드려요. 책을 덮거나 일어나면 원래 자리로 돌아가요.
  // 11-20: 누군가 책을 읽으면 햇살 자리에서 쉬던 보리가 노란 방석 오른쪽으로 와서 몸을 붙이고 엎드려요(턱은 앞발에, 세미와 안 겹치게).
  const READ_SPOT = { x: 77, y: 61.5 };
  let readingWithBori = false;
  function isReading() {
    const open = $('home-story-open');
    return stage.classList.contains('is-resting') && open && !open.hidden;
  }
  function watchReading() {
    if (!bori.el) return;
    const reading = isReading();
    if (reading === readingWithBori) return;
    readingWithBori = reading;
    clearTimeout(bori.napTimer);
    const target = reading ? READ_SPOT : BORI_HOME;
    cancelAnimationFrame(bori.frame || 0);
    showBori('run', target.x < bori.x ? -1 : 1);
    moveTo(bori, target, BORI_WALK_SPEED, placeBori, () => {
      showBori('lie', -1);
    }, hasWalkFrames());
  }
  setInterval(watchReading, 700);

  function avatarSpot() {
    const avatar = $('avatar');
    const x = parseFloat(avatar?.style.left) || 50;
    const y = parseFloat(avatar?.style.top) || 80;
    return { x, y };
  }

  function heart(x, y) {
    const h = document.createElement('span');
    h.className = 'pet-heart';
    h.textContent = '♥';
    h.style.left = x + '%';
    h.style.top = y + '%';
    stage.append(h);
    setTimeout(() => h.remove(), 1200);
  }

  // ---------- 군고구마 ----------
  const pot = document.createElement('button');
  pot.type = 'button';
  pot.className = 'furniture-target pet-pot-target';
  pot.dataset.homeAria = '군고구마 먹기';
  pot.setAttribute('aria-label', t('군고구마 먹기'));
  const potLabel = document.createElement('span');
  potLabel.dataset.homeText = '군고구마 먹기';
  potLabel.textContent = t('군고구마 먹기');
  pot.append(potLabel);
  stage.append(pot);
  pot.hidden = isPublic;      // 공개판: 군고구마 그림이 오기 전엔 숨김(임시 그림 대신)
  probe(ART.sweetPotato, () => { pot.hidden = false; });
  let eating = false;
  // 감 먹기처럼: 찜기에서 고구마를 집어 → 할머니 → 할아버지께 드리고 → 마지막에 나도 호호 불어 먹어요.
  function snackIcon(path) {
    const piece = document.createElement('span');
    piece.className = 'pet-sweet-potato';
    if (path) {
      const image = document.createElement('img');
      image.src = path;
      image.alt = '';
      piece.append(image);
    } else piece.textContent = '🍠';
    return piece;
  }
  function pct(px, total) { return (px / total * 100) + '%'; }
  // 걸어가는 동안 손에 든 고구마(아바타 들고 가는 그림이 생기기 전 임시)
  let carried = null, carryRaf = 0;
  function startCarry() {
    carried = snackIcon(found[ART.sweetPotato]);
    carried.classList.add('is-carried');
    stage.append(carried);
    const follow = () => {
      const frame = $('frame')?.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      if (carried && frame && box.width) {
        carried.style.left = pct(frame.left + frame.width * .5 - box.left, box.width);
        carried.style.top = pct(frame.top + frame.height * .56 - box.top, box.height);
      }
      carryRaf = requestAnimationFrame(follow);
    };
    follow();
  }
  function stopCarry() {
    cancelAnimationFrame(carryRaf);
    carried?.remove();
    carried = null;
  }
  // 할머니·할아버지가 고구마를 받아 드세요. 전용 그림(images/pets/grandma-sweet-potato.png 등)이 있으면 그걸 써요.
  function feedElder(id, el, next) {
    const img = el.querySelector('img');
    const own = found[ART.elderEat[id]];
    const before = img?.src;
    let piece = null;
    if (own && img) img.src = own;
    else {
      const rect = el.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      piece = snackIcon(found[ART.sweetPotato]);
      piece.style.left = pct(rect.left + rect.width * (id === 'grandma' ? .36 : .64) - box.left, box.width);
      piece.style.top = pct(rect.top + rect.height * .43 - box.top, box.height);
      piece.append(steamPuff());
      stage.append(piece);
    }
    setTimeout(() => {
      piece?.remove();
      if (own && img && before) img.src = before;
      next();
    }, still() ? 600 : 1800);
  }
  function steamPuff() {
    // 군고구마 그림에 김이 그려져 있으면 글자 김(〰)은 넣지 않아요.
    if (found[ART.sweetPotato]) return document.createTextNode('');
    const steam = document.createElement('span');
    steam.className = 'pet-steam';
    steam.textContent = '〰';
    return steam;
  }
  pot.addEventListener('click', event => {
    event.stopPropagation();
    if (eating || !window.roomAvatar) return;
    eating = true;
    pot.classList.add('is-open');
    // 감처럼 쟁반에 담아 나르기: 아바타의 군고구마 쟁반 그림이 있으면 그걸, 없으면 예전처럼 손 앞에 고구마.
    const tray = Boolean(window.roomAvatar.hasPersimmonArt?.());
    const done = () => { stopCarry(); if (tray) window.roomAvatar.setCarrying(null); pot.classList.remove('is-open'); eating = false; };
    const serve = window.roomFamily?.serveSnack;
    const started = serve ? serve({
      pickup: POT_APPROACH,
      onPickup: () => {
        window.roomAvatar.faceToward(POT.x);
        if (tray) window.roomAvatar.setCarrying('carry', 'sweetPotato');
        else startCarry();
      },
      feed: feedElder,
      eat: finish => { stopCarry(); eatSweetPotato(finish); },
      end: done,
    }) : window.roomAvatar.approach({ ...POT_APPROACH, offsetX: 0, offsetY: 0 }, () => {
      window.roomAvatar.faceToward(POT.x);
      eatSweetPotato(done);
    }, done);
    if (!started) done();
  });
  // 대사 없이, 호호 불어서 먹어요(김이 훅 날아가요).
  function eatSweetPotato(done) {
    if (window.roomAvatar.hasPersimmonArt?.()) {
      // 포크로 한 조각 들고 호호 불어 먹는 그림 + 입김
      const frame = $('frame')?.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      const facing = window.roomAvatar.facing?.() ?? 1;
      const spot = document.createElement('span');
      spot.className = 'pet-sweet-potato pet-blow-spot';
      if (frame) {
        spot.style.left = pct(frame.left + frame.width * (facing > 0 ? .64 : .36) - box.left, box.width);
        spot.style.top = pct(frame.top + frame.height * .2 - box.top, box.height);
      }
      if (facing < 0) spot.style.scale = '-1 1';
      stage.append(spot);
      const blow = () => { const puff = document.createElement('span'); puff.className = 'pet-blow'; spot.append(puff); setTimeout(() => puff.remove(), 900); };
      blow(); const second = setTimeout(blow, 800); const third = setTimeout(blow, 1700);
      window.roomAvatar.eatPersimmon(() => { clearTimeout(second); clearTimeout(third); spot.remove(); done(); }, 'sweetPotato', 3000);
      return;
    }
    const frame = $('frame')?.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const piece = snackIcon(found[ART.sweetPotato]);
    piece.classList.add('is-blowing');
    piece.append(steamPuff());
    if (frame) {
      piece.style.left = pct(frame.left + frame.width * .3 - box.left, box.width);
      piece.style.top = pct(frame.top + frame.height * .34 - box.top, box.height);
    }
    stage.append(piece);
    const blow = () => { const puff = document.createElement('span'); puff.className = 'pet-blow'; piece.append(puff); setTimeout(() => puff.remove(), 900); };
    blow(); const second = setTimeout(blow, 700);
    setTimeout(() => { clearTimeout(second); piece.remove(); done(); }, still() ? 1500 : 3400);
  }

  // ---------- 시작 ----------
  function start() {
    setupCats();
    setTimeout(setupBori, 300);
  }
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
  document.addEventListener('hometextchange', () => {
    pot.setAttribute('aria-label', t('군고구마 먹기'));
    bori.el?.setAttribute('aria-label', t('보리'));
  });

  window.roomPets = { cats, bori };
})();
