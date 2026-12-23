'use strict';

// 「별빛에 실어 보내기」 — 거실과 찜질방이 같이 쓰는 장면 (Claude, 2026-11-26)
// - 시험판(starlight-test.html)에서 정한 장면을 진짜 거실·찜질방에 붙이려고 옮긴 파일이에요.
// - 거실(mode: 'public'): 적은 사람만 봐요. 글은 이 컴퓨터의 브라우저(localStorage)에만 남고 서버로 보내지 않아요.
//   불멍 방석에 앉아 있을 때만 "별빛에 실어 보내기" 단추가 나와요.
//   12-03(Claude): 내 별은 하늘의 한 자리에 남아 '별하늘 보기'에서 다시 읽어요.
//   sharedSky(거실 starlight-share.js)가 붙으면 별의 자리(x, y)만 모두의 하늘에 올라가요. 글은 절대 안 보내요.
// - 찜질방(mode: 'private'): 별 저장·함께 보기는 찜질방 폴더의 jjim-starlight-sync.js 가 맡아요(이 파일엔 서버 코드 없음).
// - 그림: images/starlight/starlight-roof.webp, starlight-highsky.webp, starlight-space.webp 가 있으면 저절로 그 그림을 쓰고,
//   없으면 코드로 그린 임시 하늘을 써요.
// - 글자체: Hi Melody 전체 글꼴을 구글 글꼴에서 불러와요(적는 글에도 쓰려고). 못 불러오면 맑은 고딕.
// - 모든 이름 앞에 sl- 를 붙여 거실·찜질방 스타일과 부딪치지 않게 했어요.
(() => {
  if (window.Starlight) return;
  const SCRIPT = document.currentScript;
  const BASE = SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : '';
  const ART_DIR = BASE + 'images/starlight/';
  const MAX_LEN = 300;
  const MINE_KEY = 'heartstory-starlight';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = text => (window.homeText && window.homeText.t ? window.homeText.t(text) : text);

  // ---------- 거실 소원 저장소 ----------
  // 지금은 이 컴퓨터의 브라우저에만 저장해요. 나중에 공개 소원으로 바꿀 때는
  // 아래와 같은 list/add/remove/clear 모양의 저장소를 livingroomStore로 건네면 돼요.
  function createLocalWishStore() {
    function read() {
      try {
        const value = JSON.parse(localStorage.getItem(MINE_KEY) || '[]');
        return Array.isArray(value) ? value : [];
      } catch { return []; }
    }
    function write(list) {
      try { localStorage.setItem(MINE_KEY, JSON.stringify(list)); return true; }
      catch { return false; }
    }
    return {
      privacy: 'this-browser-only',
      async list() { return read(); },
      async add(text, extra = {}) {
        const list = read();
        const item = { ...extra, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, at: Date.now() };
        list.unshift(item);
        return write(list.slice(0, 500)) ? item : false;
      },
      async patch(id, fields) { return write(read().map(item => item.id === id ? { ...item, ...fields } : item)); },
      async remove(id) { return write(read().filter(item => item.id !== id)); },
      async clear() {
        try { localStorage.removeItem(MINE_KEY); return true; }
        catch { return false; }
      },
    };
  }

  // ---------- 글꼴 ----------
  if (!document.querySelector('link[href*="family=Hi+Melody"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Hi+Melody&display=swap';
    document.head.append(link);
  }

  // ---------- 모양 ----------
  const css = document.createElement('style');
  css.textContent = `
  .sl-root{--sl-hm:"Hi Melody","Malgun Gothic","Apple SD Gothic Neo",sans-serif;--sl-paper:#fff6e2;--sl-paper2:#efdcb8;--sl-pen:#4a3322;--sl-soft:#a88760;
    --sl-tape:#f3dc9b;--sl-wood:#6b4b30;--sl-pink:#ffb6c9;--sl-pink-deep:#e98aa5;--sl-mint:#a6ead6;--sl-mint-deep:#5fc3a6}
  .sl-root *, .sl-root *::before, .sl-root *::after{box-sizing:border-box}
  .sl-root button{font:inherit;cursor:pointer}
  .sl-root [hidden]{display:none !important}
  .sl-world{position:fixed;inset:0;overflow:hidden;opacity:0;visibility:hidden;transition:opacity .6s,visibility 0s .6s;z-index:3000;background:#1d2a5c}
  .sl-world.on{opacity:1;visibility:visible;transition:opacity .6s}
  .sl-sky{position:absolute;inset:0}
  .sl-layer{position:absolute;inset:0;overflow:hidden;background-size:cover;background-position:center;will-change:transform,opacity}
  .sl-layer.has-art .sl-draw{display:none}
  .sl-high{opacity:0}
  .sl-high:not(.has-art){display:none}
  .sl-draw{position:absolute;inset:0}
  .sl-ceiling{opacity:0;transform-origin:36% 48%;pointer-events:none}
  .sl-fly{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .sl-roof{-webkit-mask-image:linear-gradient(transparent 0,#000 28%);mask-image:linear-gradient(transparent 0,#000 28%)}
  .sl-cloud{position:absolute;border-radius:50%;background:#fff;filter:blur(6px);opacity:.92}
  .sl-cloud::before,.sl-cloud::after{content:"";position:absolute;border-radius:50%;background:inherit}
  .sl-cloud::before{width:60%;height:120%;left:12%;top:-55%}
  .sl-cloud::after{width:50%;height:100%;left:45%;top:-35%}
  .sl-roof svg{position:absolute;left:0;bottom:0;width:100%;height:32%}
  .sl-chimney{position:absolute;left:44%;top:58%;width:7vmin;height:15%;transform:translateX(-50%);
    background:repeating-linear-gradient(0deg,#a46b4b 0 2.2vmin,#8f5b3e 2.2vmin 2.4vmin);border-radius:.4vmin}
  .sl-chimney::before{content:"";position:absolute;left:-.8vmin;right:-.8vmin;top:-1.2vmin;height:1.6vmin;background:#6e432a;border-radius:.4vmin}
  .sl-smoke{position:absolute;left:44%;top:40%;width:3vmin;height:18%;transform:translateX(-50%);
    background:radial-gradient(ellipse at 50% 100%,rgba(255,255,255,.55),transparent 70%);filter:blur(5px);animation:sl-smoke 4s ease-in-out infinite}
  @keyframes sl-smoke{50%{transform:translateX(-30%) scaleX(1.4);opacity:.6}}
  .sl-space .sl-draw{background:linear-gradient(#2a1d4f,#24225a 55%,#1d2a5c)}
  .sl-milky{position:absolute;left:-20%;top:20%;width:140%;height:34%;transform:rotate(-18deg);filter:blur(22px);opacity:.6;
    background:radial-gradient(ellipse at 20% 50%,rgba(255,190,220,.55),transparent 40%),radial-gradient(ellipse at 45% 45%,rgba(200,170,255,.6),transparent 45%),
      radial-gradient(ellipse at 70% 55%,rgba(255,220,150,.45),transparent 40%),radial-gradient(ellipse at 90% 50%,rgba(190,160,255,.45),transparent 40%)}
  .sl-dot{position:absolute;border-radius:50%;background:#fff;animation:sl-tw 3s ease-in-out infinite}
  @keyframes sl-tw{50%{opacity:.35}}
  .sl-sent{position:absolute;inset:0}
  .sl-star{position:absolute;width:30px;height:30px;transform:translate(-50%,-50%);border:0;padding:0;background:none;pointer-events:none}
  .sl-world.browsing .sl-star.me,.sl-world.browsing .sl-star.friend,.sl-world.browsing .sl-star.mine,.sl-world.browsing .sl-star.guest{pointer-events:auto;cursor:pointer}
  .sl-star.mine i{inset:6px;background:#ffe3a3;box-shadow:0 0 14px 6px rgba(255,205,120,.95),0 0 32px 10px rgba(255,190,90,.35)}
  .sl-star.guest i{inset:11px;background:#f4f1ff;box-shadow:0 0 8px 2px rgba(225,225,255,.65);animation-duration:3.4s}
  .sl-star i{position:absolute;inset:9px;border-radius:50%;background:#fff6c8;box-shadow:0 0 10px 3px rgba(255,240,170,.8);animation:sl-tw 2.6s ease-in-out infinite}
  .sl-star.me i{background:var(--sl-pink);box-shadow:0 0 12px 4px rgba(255,182,201,.85)}
  .sl-star.friend i{background:var(--sl-mint);box-shadow:0 0 12px 4px rgba(166,234,214,.85)}
  .sl-star b{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.85}
  .sl-star.flare i{animation:sl-flare 1.2s ease-out}
  @keyframes sl-flare{30%{transform:scale(2.6);filter:brightness(1.5)}}
  .sl-star.fade{transition:opacity 1.2s;opacity:0}
  .sl-ember{position:fixed;z-index:3010;left:0;top:0;width:22px;height:22px;border-radius:50%;pointer-events:none;opacity:0;
    background:radial-gradient(circle,#fffbe0,#ffd36b 35%,#ff8a3d 60%,transparent 72%);box-shadow:0 0 18px 8px rgba(255,170,70,.55)}
  .sl-ember.show{opacity:1;transition:opacity .4s}
  .sl-ember.me{background:radial-gradient(circle,#fff,#ffd6e1 35%,#ff9dbb 60%,transparent 72%);box-shadow:0 0 18px 8px rgba(255,170,200,.55)}
  .sl-ember.friend{background:radial-gradient(circle,#fff,#d6fff2 35%,#7fdcc0 60%,transparent 72%);box-shadow:0 0 18px 8px rgba(130,220,190,.55)}
  .sl-spark{position:fixed;z-index:3011;width:6px;height:6px;border-radius:50%;background:#fff6c8;pointer-events:none;
    box-shadow:0 0 8px 2px rgba(255,240,170,.9);transform:translate(-50%,-50%)}
  .sl-ring{position:fixed;z-index:3011;width:10px;height:10px;border-radius:50%;border:2px solid rgba(255,245,200,.9);pointer-events:none;
    transform:translate(-50%,-50%) scale(1);animation:sl-ring 1s ease-out forwards}
  @keyframes sl-ring{to{transform:translate(-50%,-50%) scale(9);opacity:0}}
  .sl-toast{position:fixed;left:50%;top:16%;z-index:3020;transform:translate(-50%,-6px);padding:8px 20px 9px;border-radius:999px;
    background:rgba(255,246,226,.94);color:var(--sl-pen);font:400 22px var(--sl-hm);opacity:0;transition:opacity .6s,transform .6s;pointer-events:none;
    white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
  .sl-toast.on{opacity:1;transform:translate(-50%,0)}
  .sl-open{position:fixed;left:50%;bottom:4%;z-index:2900;transform:translateX(-50%);border:1px solid #e2c99a;border-radius:999px;padding:8px 24px 9px;
    background:var(--sl-paper);color:var(--sl-pen);font:400 22px var(--sl-hm);box-shadow:0 6px 20px rgba(0,0,0,.35)}
  .sl-open:hover{background:#fff1d2}
  .sl-open:focus-visible,.sl-panel button:focus-visible,.sl-card button:focus-visible{outline:2px solid #795222;outline-offset:2px}
  .sl-panel{position:fixed;left:50%;bottom:4%;z-index:3030;width:min(92vw,430px);padding:26px 24px 16px;color:var(--sl-pen);font-family:var(--sl-hm);
    transform:translateX(-50%) rotate(-.6deg);transform-origin:50% 100%}
  .sl-panel::before,.sl-panel::after{content:"";position:absolute;z-index:-1;pointer-events:none}
  .sl-panel::before{inset:6px -7px -8px 8px;background:var(--sl-paper2);border-radius:10px 16px 12px 14px;transform:rotate(2.2deg);box-shadow:0 14px 34px rgba(0,0,0,.42)}
  .sl-panel::after{inset:0;background:var(--sl-paper);border:1px solid #e2c99a;border-radius:8px 14px 10px 16px}
  .sl-tape{position:absolute;top:-12px;left:50%;width:96px;height:24px;transform:translateX(-50%) rotate(-3deg);background:var(--sl-tape);opacity:.92;
    display:flex;align-items:center;justify-content:center;color:#c8973e;font-size:12px}
  .sl-x{position:absolute;top:8px;right:10px;border:0;background:none;color:var(--sl-soft);font-size:22px;line-height:1;padding:6px}
  .sl-x:hover{color:var(--sl-pen)}
  .sl-panel h2{margin:0 0 10px;text-align:center;font-weight:400;font-size:31px;color:var(--sl-pen)}
  .sl-lines{position:relative;background:repeating-linear-gradient(to bottom,transparent 0 33px,#e2cba3 33px 34px)}
  .sl-panel textarea{display:block;width:100%;height:136px;padding:0 4px;border:0;border-radius:0;background:transparent;color:var(--sl-pen);resize:none;
    font:400 23px/34px var(--sl-hm);outline:none}
  .sl-panel textarea::placeholder{color:#b69a78}
  .sl-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}
  .sl-count{font-size:16px;color:#b69a78}
  .sl-mine-link{margin:0;border:0;background:none;padding:4px 0;color:#8a6a45;font:400 19px var(--sl-hm);display:flex;align-items:center;gap:5px}
  .sl-mine-link::before{content:"\\2606";color:#c8973e;font-size:15px}
  .sl-mine-link:hover{color:var(--sl-pen)}
  .sl-links{display:flex;gap:14px;flex-wrap:wrap}
  .sl-mine-link.sl-sky-link::before{content:"\\2726"}
  .sl-send-row{display:flex;justify-content:center;margin-top:12px}
  .sl-send{display:flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:7px 24px 8px;background:var(--sl-wood);color:var(--sl-paper);font:400 23px var(--sl-hm)}
  .sl-send:hover{background:#5a3e27}
  .sl-send i{width:12px;height:12px;border-radius:50%;background:#f2994a;border:2px solid #fbd38d}
  .sl-note{text-align:center;margin:10px 0 0;font-size:17px;color:var(--sl-soft)}
  .sl-panel.unfold{animation:sl-unfold .45s ease-out}
  @keyframes sl-unfold{from{opacity:0;transform:translateX(-50%) translateY(14px) rotate(-.6deg) scaleY(.2)}to{opacity:1;transform:translateX(-50%) rotate(-.6deg)}}
  .sl-panel.fold{animation:sl-fold .65s ease-in forwards;transform-origin:50% 50%}
  @keyframes sl-fold{40%{transform:translate(-50%,-30px) rotate(4deg) scale(.55,.3)}100%{opacity:0;transform:translate(-50%,-160px) rotate(14deg) scale(.04)}}
  .sl-card{position:fixed;left:50%;top:50%;z-index:3040;width:min(90vw,380px);transform:translate(-50%,-50%);padding:18px;
    background:var(--sl-paper);color:var(--sl-pen);border:1px solid #e2c99a;border-radius:8px 14px 10px 16px;box-shadow:0 12px 36px rgba(0,0,0,.45);font-family:var(--sl-hm)}
  .sl-who-line{display:flex;align-items:center;gap:8px;font-size:24px}
  .sl-chip{width:12px;height:12px;border-radius:50%}
  .sl-when{font-size:15px;color:var(--sl-soft);margin-left:auto}
  .sl-text{margin:12px 0;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;font-size:21px;line-height:1.5;max-height:40vh;overflow:auto}
  .sl-small{font-size:17px;margin:0 0 10px;color:var(--sl-soft)}
  .sl-ask{font-size:17px;margin:0 0 10px}
  .sl-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
  .sl-btn{border:1px solid #d8c09a;border-radius:999px;padding:5px 16px;background:#efe2cc;color:var(--sl-pen);font:400 19px var(--sl-hm)}
  .sl-btn.main{background:var(--sl-wood);color:var(--sl-paper);border-color:var(--sl-wood)}
  .sl-btn.warn{background:#e9a497;border-color:#e9a497}
  .sl-mine-note{font-size:16px;color:var(--sl-soft);margin:6px 0 4px;line-height:1.4}
  .sl-mine-list{list-style:none;margin:10px 0;padding:4px 6px;max-height:48vh;overflow:auto}
  .sl-mine-list li{border:1px solid #ead6b0;border-radius:6px 10px 8px 12px;background:#fffaf0;padding:10px 12px;margin:0 0 10px;transform:rotate(-.8deg)}
  .sl-mine-list li:nth-child(even){transform:rotate(.9deg);background:#fdf3df}
  .sl-mine-list .sl-when{display:block;margin:0 0 4px;font-size:14px}
  .sl-mine-list .sl-text{margin:0 0 6px;max-height:none}
  .sl-mine-list .sl-btn{font-size:16px;padding:2px 12px}
  .sl-mine-empty{font-size:19px;text-align:center;margin:12px 0}
  .sl-tools{position:fixed;left:50%;bottom:4%;z-index:3025;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:8px}
  .sl-world.browsing ~ .sl-tools{display:flex}
  .sl-hint{font:400 19px var(--sl-hm);color:#fff6e2;background:rgba(26,18,12,.55);padding:3px 14px;border-radius:999px}
  body.sl-busy .sl-open{display:none}
  @media (prefers-reduced-motion:reduce){.sl-dot,.sl-star i,.sl-smoke{animation:none}.sl-panel.unfold,.sl-panel.fold{animation:none}}
  `;
  document.head.append(css);

  // ---------- 움직임 도우미 ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 600) : ms));
  function tween(ms, fn) {
    if (reduce) ms = Math.min(ms, 300);
    return new Promise(done => {
      const start = performance.now();
      const step = now => {
        const p = Math.min(1, (now - start) / ms);
        fn(p);
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  const W = () => innerWidth, H = () => innerHeight;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const fmt = at => {
    const d = new Date(at);
    // 12-23: 영어·스페인어 화면에서는 그 나라 방식으로 날짜를 보여 줘요(예: Dec 23, 2026, 2:05 PM).
    const lang = document.documentElement.lang;
    if (lang === 'en' || lang === 'es') {
      try { return d.toLocaleString(lang === 'en' ? 'en-US' : 'es-419', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch {}
    }
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  function mount(opts) {
    const o = Object.assign({
      mode: 'public',           // 'public' 거실, 'private' 찜질방
      stage: null,              // 다가가는(확대되는) 방 그림
      fire: { x: 10, y: 40 },   // 방 그림 안에서 불씨가 떠오르는 자리(%) — 거실
      chimney: { x: 10, y: 6 }, // 불씨가 빠져나가는 자리(%) — 거실 굴뚝 쪽, 찜질방 하늘창
      muted: () => false,
      showOpen: () => true,     // 여는 단추를 보여 줄 때
      placeOpen: null,          // 여는 단추 자리를 맞출 때 (단추)
      who: () => 'me',          // 찜질방: 지금 이 화면이 누구인지
      store: null,              // 찜질방: 별 저장소 (jjim-starlight-sync.js)
      livingroomStore: null,    // 거실: 기본은 이 컴퓨터만. 나중에 공개 저장소로 이 자리만 바꿔요.
      sharedSky: null,          // 거실: 모두의 하늘(별 자리만, 글 없음) — 나중에 api.setSharedSky()로 붙여도 돼요.
      peopleText: {             // 공개 거실은 누구에게나 맞는 말. 찜질방은 자기 파일에서 두 분 이름을 건네요.
        mine: '나의 별',
        me: '내가 띄운 별빛',
        other: '그분의 별',
        meSent: '내가 별빛을 실어 보냈어요',
        otherSent: '그분이 별빛을 실어 보냈어요',
      },
      onPalms: null,            // 찜질방: 두 손 모으기 보여 주기/거두기 (on, who)
      backLabel: '찜질방으로 돌아가기',
      ceilingArt: null,         // 찜질방: 올려다본 천장 그림(유리 칸은 투명) — 있으면 하늘창으로 날아오를 때 써요
    }, opts || {});
    const isPublic = o.mode === 'public';
    const livingroomStore = o.livingroomStore || createLocalWishStore();
    const root = el('div', 'sl-root');
    root.innerHTML = `
      <div class="sl-world" aria-hidden="true">
        <div class="sl-sky"></div>
        <div class="sl-layer sl-high" data-art="starlight-highsky"></div>
        <div class="sl-layer sl-space" data-art="starlight-space">
          <div class="sl-draw"><div class="sl-milky"></div><div class="sl-dots"></div></div>
          <div class="sl-sent"></div>
        </div>
        <div class="sl-layer sl-roof" data-art="starlight-roof">
          <div class="sl-draw">
            <div class="sl-cloud" style="left:4%;top:16%;width:22vmin;height:9vmin"></div>
            <div class="sl-cloud" style="left:12%;top:38%;width:16vmin;height:6vmin;opacity:.8"></div>
            <div class="sl-cloud" style="right:6%;top:22%;width:26vmin;height:10vmin"></div>
            <div class="sl-smoke"></div>
            <div class="sl-chimney"></div>
            <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
              <path d="M-2 10 Q50 -2 102 10 L102 32 L-2 32 Z" fill="#6a7482"/>
              <path d="M-2 10 Q50 -2 102 10" fill="none" stroke="#2f3742" stroke-width="5" vector-effect="non-scaling-stroke"/>
              <g fill="none" stroke="#5b6675" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".9">
                <path d="M0 15 Q50 5 100 15"/><path d="M0 20 Q50 10 100 20"/><path d="M0 25 Q50 15 100 25"/><path d="M0 30 Q50 20 100 30"/>
              </g>
            </svg>
          </div>
        </div>
        <canvas class="sl-fly"></canvas>
        <div class="sl-layer sl-ceiling"></div>
      </div>
      <div class="sl-tools">
        <span class="sl-hint">${isPublic ? t('금빛 별을 누르면 내 마음을 다시 읽을 수 있어요') : t('별을 누르면 마음을 읽을 수 있어요')}</span>
        <button type="button" class="sl-btn main sl-close-sky">${t(o.backLabel)}</button>
      </div>
      <div class="sl-ember"></div>
      <div class="sl-toast" role="status"></div>
      <button type="button" class="sl-open" hidden>✦ ${t('별빛에 실어 보내기')}</button>
      <form class="sl-panel" hidden>
        <span class="sl-tape" aria-hidden="true">✦ ✦ ✦</span>
        <button type="button" class="sl-x" aria-label="${t('닫기')}">✕</button>
        <h2>${t('별빛에 실어 보내기')}</h2>
        <div class="sl-lines"><textarea maxlength="${MAX_LEN}" placeholder="${t('바라는 마음을 적어 별빛에 실어 보내요')}" aria-label="${t('바라는 마음')}"></textarea></div>
        <div class="sl-row">
          ${isPublic ? `<span class="sl-links"><button type="button" class="sl-mine-link">${t('내가 띄운 별빛')}</button><button type="button" class="sl-mine-link sl-sky-link">${t('별하늘 보기')}</button></span>` : `<span></span>`}
          <span class="sl-count">0 / ${MAX_LEN}</span>
        </div>
        <div class="sl-send-row"><button type="submit" class="sl-send"><i aria-hidden="true"></i>${t('실어 보내기')}</button></div>
        <p class="sl-note"></p>
      </form>
      <div class="sl-card sl-star-card" hidden role="dialog" aria-modal="true">
        <div class="sl-who-line"><span class="sl-chip"></span><span class="sl-card-who"></span><span class="sl-when sl-card-when"></span></div>
        <p class="sl-text sl-card-text"></p>
        <p class="sl-small sl-card-boost"></p>
        <p class="sl-ask" hidden>${t('이 별을 지울까요? 지우면 되돌릴 수 없어요.')}</p>
        <div class="sl-actions"></div>
      </div>
      <div class="sl-card sl-mine" hidden role="dialog" aria-modal="true">
        <div class="sl-who-line"><span class="sl-chip" style="background:#f2b75b"></span><span>${t('내가 띄운 별빛')}</span></div>
        <p class="sl-mine-note">${t('이 컴퓨터에만 남아요. 다른 컴퓨터나 휴대폰에서는 보이지 않고, 브라우저 기록을 지우면 함께 사라져요.')}</p>
        <ul class="sl-mine-list"></ul>
        <p class="sl-mine-empty" hidden>${t('아직 띄운 별빛이 없어요.')}</p>
        <p class="sl-ask" hidden>${t('모두 지울까요? 지우면 되돌릴 수 없어요.')}</p>
        <div class="sl-actions"></div>
      </div>`;
    document.body.append(root);
    const q = s => root.querySelector(s);
    const world = q('.sl-world'), sky = q('.sl-sky'), layerHigh = q('.sl-high'), layerSpace = q('.sl-space'), layerRoof = q('.sl-roof');
    const sent = q('.sl-sent'), canvas = q('.sl-fly'), ember = q('.sl-ember'), toast = q('.sl-toast');
    const openBtn = q('.sl-open'), panel = q('.sl-panel'), line = panel.querySelector('textarea');
    const card = q('.sl-star-card'), mine = q('.sl-mine');
    const ceiling = q('.sl-ceiling');
    let hasCeiling = false;
    if (o.ceilingArt) {
      const img = new Image();
      img.onload = () => { ceiling.style.backgroundImage = `url("${img.src}")`; hasCeiling = true; };
      img.src = o.ceilingArt;
    }
    let busy = false;

    // 그림이 있으면 그림을 써요
    root.querySelectorAll('.sl-layer[data-art]').forEach(layer => {
      // 찜질방에는 거실 지붕 그림이 없고 필요하지도 않아요.
      if (!isPublic && layer.dataset.art === 'starlight-roof') return;
      const img = new Image();
      img.onload = () => { layer.style.backgroundImage = `url("${img.src}")`; layer.classList.add('has-art'); };
      img.src = ART_DIR + layer.dataset.art + '.webp'; // 12-02: png 7MB → webp 0.2MB (Claude)
    });
    // 코드로 그린 임시 우주
    const dots = q('.sl-dots');
    for (let i = 0; i < 110; i++) {
      const x = Math.random() * 100, y = Math.random() * 100;
      if (x > 40 && x < 60 && y > 20 && y < 40) { i--; continue; }
      const d = el('i', 'sl-dot');
      const size = Math.random() < .12 ? 3 : Math.random() < .5 ? 2 : 1.4;
      d.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${(Math.random() * 3).toFixed(2)}s`;
      dots.append(d);
    }

    function say(text, ms = 2600) {
      toast.textContent = text;
      toast.classList.add('on');
      clearTimeout(say.t);
      say.t = setTimeout(() => toast.classList.remove('on'), ms);
    }
    // 방 그림 안의 자리(%)를 화면 픽셀로
    function stagePoint(p) {
      const r = o.stage ? o.stage.getBoundingClientRect() : { left: 0, top: 0, width: W(), height: H() };
      return { x: r.left + p.x / 100 * r.width, y: r.top + p.y / 100 * r.height };
    }
    // 방 그림을 확대하되, 원래 자리 밖으로는 넘치지 않게 잘라요(clip-path)
    function roomZoom(origin, scale) {
      if (!o.stage) return;
      const st = o.stage.style;
      if (scale === 1) { st.transform = ''; st.clipPath = ''; st.transformOrigin = ''; return; }
      const k = 1 - 1 / scale;
      st.transformOrigin = `${origin.x}% ${origin.y}%`;
      st.transform = `scale(${scale})`;
      st.clipPath = `inset(${origin.y * k}% ${(100 - origin.x) * k}% ${(100 - origin.y) * k}% ${origin.x * k}%)`;
    }

    // =========== 가짜 3D 비행 (시험판과 같아요) ===========
    const ctx = canvas.getContext('2d');
    const FAR = 12, NEAR = .35;
    const fly = { on: false, a: 0, v: 0, vp: { x: 0, y: 0 }, parts: [], trail: [], trailOn: false, trailColor: '255,205,120', ember: null, last: 0 };
    let F = 600, dpr = 1;
    function resize() {
      dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W() * dpr);
      canvas.height = Math.round(H() * dpr);
      F = Math.min(W(), H()) * .85;
    }
    addEventListener('resize', resize);
    resize();
    function setEmber(x, y, scale = 1) {
      ember.style.transform = `translate(${x - 11}px,${y - 11}px) scale(${scale})`;
      fly.ember = { x, y };
    }
    const cloudSprites = [0, 1, 2, 3].map(seed => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 180;
      const g = c.getContext('2d');
      g.filter = 'blur(7px)';
      for (let i = 0; i < 6 + seed; i++) {
        const x = 60 + Math.random() * 200, y = 80 + Math.random() * 40 - (i % 2) * 22;
        const r = 32 + Math.random() * 34;
        const grd = g.createRadialGradient(x, y - r * .3, r * .1, x, y, r);
        grd.addColorStop(0, 'rgba(255,255,255,.95)');
        grd.addColorStop(.7, 'rgba(250,250,255,.85)');
        grd.addColorStop(1, 'rgba(235,240,255,0)');
        g.fillStyle = grd;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      return c;
    });
    const cloudAmount = a => a < .08 ? a / .08 * .4 : a < .2 ? .4 + (a - .08) / .12 * .6 : a < .5 ? 1 : clamp((.66 - a) / .16);
    const starAmount = a => clamp((a - .38) / .45);
    function spawn(kind, nearSide) {
      const ang = Math.random() * Math.PI * 2;
      const r = kind === 'cloud' ? 1.1 + Math.random() * 4.2 : .25 + Math.random() * 8.5;
      return {
        kind, x: Math.cos(ang) * r, y: Math.sin(ang) * r,
        z: nearSide ? NEAR + .4 + Math.random() * 1.2 : 2 + Math.random() * (FAR - 2),
        size: kind === 'cloud' ? 1.6 + Math.random() * 1.8 : 0,
        sprite: cloudSprites[Math.floor(Math.random() * cloudSprites.length)],
        tw: Math.random() * 6.28, age: 0, dying: false, life: 1,
      };
    }
    function update(dt) {
      const want = { cloud: Math.round(34 * cloudAmount(fly.a)), star: Math.round(230 * starAmount(fly.a)) };
      const have = { cloud: 0, star: 0 };
      for (const p of fly.parts) if (!p.dying) have[p.kind]++;
      for (const kind of ['cloud', 'star']) {
        for (let n = have[kind]; n < want[kind]; n++) fly.parts.push(spawn(kind, false));
        if (have[kind] > want[kind]) {
          let extra = have[kind] - want[kind];
          for (const p of fly.parts) { if (extra <= 0) break; if (p.kind === kind && !p.dying) { p.dying = true; extra--; } }
        }
      }
      for (const p of fly.parts) {
        p.age += dt;
        p.z -= fly.v * dt;
        if (p.dying) p.life -= dt * 1.6;
        if (p.z < NEAR) Object.assign(p, spawn(p.kind, false), { z: FAR - Math.random() * 1.5, age: 0 });
        else if (p.z > FAR + .5) Object.assign(p, spawn(p.kind, true), { age: 0 });
      }
      fly.parts = fly.parts.filter(p => p.life > 0);
      if (fly.trailOn && fly.ember) {
        for (let i = 0; i < 2; i++) {
          const dx = fly.ember.x - fly.vp.x, dy = fly.ember.y - fly.vp.y;
          const len = Math.hypot(dx, dy) || 1;
          const sp = 40 + Math.random() * 70;
          fly.trail.push({ x: fly.ember.x, y: fly.ember.y, vx: dx / len * sp + (Math.random() - .5) * 40, vy: dy / len * sp + (Math.random() - .3) * 40, life: 1, r: 1.2 + Math.random() * 2 });
        }
      }
      for (const p of fly.trail) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy *= .985; p.life -= dt * 1.25; }
      fly.trail = fly.trail.filter(p => p.life > 0);
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W(), H());
      const parts = fly.parts.slice().sort((p, r) => r.z - p.z);
      const night = clamp((fly.a - .4) / .3);
      for (const p of parts) {
        const k = F / p.z;
        const sx = fly.vp.x + p.x * k, sy = fly.vp.y + p.y * k;
        const fadeIn = clamp(p.age / .7) * clamp((FAR - p.z) / 3);
        if (p.kind === 'cloud') {
          const w = p.size * k, h = w * .56;
          if (sx + w < 0 || sx - w > W() || sy + h < 0 || sy - h > H()) continue;
          ctx.globalAlpha = fadeIn * clamp((p.z - NEAR) / 1.3) * p.life * (.92 - night * .45);
          ctx.drawImage(p.sprite, sx - w / 2, sy - h / 2, w, h);
        } else {
          const r = Math.min(2.6, Math.max(.5, .014 * k));
          const k2 = F / Math.max(NEAR, p.z + fly.v * .06);
          const px = fly.vp.x + p.x * k2, py = fly.vp.y + p.y * k2;
          ctx.globalAlpha = fadeIn * p.life * (.55 + .45 * Math.sin(p.tw += .05));
          ctx.strokeStyle = '#fffbea';
          ctx.lineWidth = r * 2;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx + .01, sy); ctx.stroke();
        }
      }
      for (const p of fly.trail) {
        ctx.globalAlpha = Math.max(0, p.life) * .9;
        ctx.fillStyle = `rgb(${fly.trailColor})`;
        ctx.shadowColor = `rgba(${fly.trailColor},.9)`;
        ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + .3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
    const SKY = [
      [0, [198, 228, 243], [93, 147, 201]],
      [.35, [93, 147, 201], [46, 74, 138]],
      [.62, [46, 74, 138], [29, 42, 92]],
      [1, [29, 42, 92], [42, 29, 79]],
    ];
    function skyAt(a) {
      let i = 0;
      while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++;
      const [a0, b0, t0] = SKY[i], [a1, b1, t1] = SKY[i + 1];
      const k = clamp((a - a0) / (a1 - a0));
      const mix = (c0, c1) => `rgb(${c0.map((c, j) => Math.round(lerp(c, c1[j], k))).join(',')})`;
      return [mix(b0, b1), mix(t0, t1)];
    }
    function layout() {
      const a = fly.a;
      const [bottom, top] = skyAt(a);
      sky.style.background = `linear-gradient(to top, ${bottom}, ${top})`;
      const r = clamp(a / .26);
      layerRoof.style.transform = `translateY(${easeOut(r) * 110}%) scale(${1 + r * .12})`;
      layerRoof.style.opacity = String(1 - clamp((a - .14) / .12));
      layerHigh.style.opacity = String(clamp((a - .12) / .15) * (1 - clamp((a - .55) / .18)));
      layerHigh.style.transform = `scale(${1 + clamp((a - .12) / .6) * .35})`;
      const s = clamp((a - .5) / .5);
      layerSpace.style.opacity = String(clamp((a - .5) / .28));
      layerSpace.style.transform = `scale(${1 + (1 - easeOut(s)) * .45})`;
    }
    function frame(now) {
      if (!fly.on) return;
      const dt = Math.min(.05, (now - fly.last) / 1000);
      fly.last = now;
      update(dt); layout(); draw();
      requestAnimationFrame(frame);
    }
    function startFly(a, target) {
      fly.parts = []; fly.trail = [];
      fly.a = a; fly.v = 0;
      layerSpace.style.transformOrigin = `${target.x}% ${target.y}%`;
      layout();
      if (!fly.on) { fly.on = true; fly.last = performance.now(); requestAnimationFrame(frame); }
    }
    function stopFly() {
      fly.on = false; fly.trailOn = false;
      fly.parts = []; fly.trail = [];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    function emberInFlight(dist, base) {
      const k = F / dist;
      setEmber(fly.vp.x + base.x * k, fly.vp.y + base.y * k, clamp(1.25 / dist * 1.15, .22, 1.1));
    }
    async function ascend({ from, ms, start, target, vPeak }) {
      const tgt = { x: target.x / 100 * W(), y: target.y / 100 * H() };
      const base = { x: 0, y: .32 };
      const d0 = 1.3;
      const vp0 = { x: start.x - base.x * F / d0, y: start.y - base.y * F / d0 };
      fly.vp = { ...vp0 };
      fly.trailOn = true;
      windSound(ms / 1000 + 1);
      await tween(ms, p => {
        fly.a = from + (1 - from) * ease(p);
        fly.v = 1.2 + vPeak * Math.sin(Math.PI * p) - .7 * p;
        const k = ease(clamp(p / .78));
        fly.vp = { x: lerp(vp0.x, tgt.x, k), y: lerp(vp0.y, tgt.y, k) };
        emberInFlight(d0 + 7.7 * ease(p), base);
      });
      fly.trailOn = false;
      await tween(1300, p => { fly.v = .5 * (1 - p); emberInFlight(9 + 30 * easeOut(p), base); });
      fly.v = 0;
      ember.classList.remove('show');
    }
    async function descend({ to, ms, home }) {
      const vp0 = { ...fly.vp };
      windSound(ms / 1000);
      await tween(ms, p => {
        fly.a = 1 - (1 - to) * ease(p);
        fly.v = -3.2 * Math.sin(Math.PI * p);
        fly.vp = { x: lerp(vp0.x, home.x, ease(p)), y: lerp(vp0.y, home.y, ease(p)) };
      });
      fly.v = 0;
    }

    // ---------- 소리 (코드로 만든 반짝 소리, 바람 소리) ----------
    let ac = null;
    function audio() {
      if (o.muted()) return null;
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function twinkleSound(soft) {
      const a = audio(); if (!a) return;
      const out = a.createGain(); out.gain.value = soft ? .12 : .18;
      const echo = a.createDelay(); echo.delayTime.value = .17;
      const fb = a.createGain(); fb.gain.value = .32;
      out.connect(a.destination); out.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(a.destination);
      (soft ? [2093, 2637] : [1760, 2349, 2794, 3520]).forEach((f, i) => {
        const at = a.currentTime + i * .075;
        const osc = a.createOscillator(), g = a.createGain();
        osc.type = i % 2 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(1, at + .006);
        g.gain.exponentialRampToValueAtTime(.001, at + 1.1);
        osc.connect(g); g.connect(out); osc.start(at); osc.stop(at + 1.2);
      });
    }
    function windSound(seconds) {
      const a = audio(); if (!a) return;
      const len = Math.floor(a.sampleRate * seconds);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = 'bandpass'; f.Q.value = .7;
      const at = a.currentTime;
      f.frequency.setValueAtTime(300, at);
      f.frequency.linearRampToValueAtTime(900, at + seconds * .5);
      f.frequency.linearRampToValueAtTime(400, at + seconds);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(.035, at + seconds * .3);
      g.gain.linearRampToValueAtTime(.035, at + seconds * .6);
      g.gain.linearRampToValueAtTime(0, at + seconds);
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    }

    // ---------- 반짝임과 별 ----------
    function burst(x, y, color) {
      const ring = el('div', 'sl-ring');
      ring.style.left = x + 'px'; ring.style.top = y + 'px';
      if (color) ring.style.borderColor = color;
      root.append(ring);
      setTimeout(() => ring.remove(), 1100);
      const n = reduce ? 0 : 12;
      for (let i = 0; i < n; i++) {
        const s = el('div', 'sl-spark');
        if (color) { s.style.background = color; s.style.boxShadow = `0 0 8px 2px ${color}`; }
        root.append(s);
        const ang = i / n * Math.PI * 2 + Math.random() * .3;
        const dist = 40 + Math.random() * 40;
        tween(900, p => {
          const k = easeOut(p);
          s.style.left = (x + Math.cos(ang) * dist * k) + 'px';
          s.style.top = (y + Math.sin(ang) * dist * k) + 'px';
          s.style.opacity = String(1 - p);
        }).then(() => s.remove());
      }
    }
    const starEls = new Map();   // 찜질방 별 id → 화면의 별
    function makeStar(data) {
      const star = el('button', 'sl-star' + (data.who ? ' ' + data.who : ''), '<i></i>');
      star.type = 'button';
      star.style.left = data.x + '%';
      star.style.top = data.y + '%';
      if (data.who === 'mine') {
        star.setAttribute('aria-label', `${t('내가 띄운 별빛')}, ${fmt(data.at)}`);
        star.addEventListener('click', () => openCard(data.id));
      } else if (data.who === 'guest') {
        star.setAttribute('aria-label', t('누군가의 마음'));
        star.addEventListener('click', () => {
          star.classList.remove('flare'); void star.offsetWidth; star.classList.add('flare');
          twinkleSound(true);
          say(t('누군가의 마음이 여기서 반짝이고 있어요'), 2400);
        });
      } else if (data.who) {
        const d = new Date(data.at);
        star.setAttribute('aria-label', `${data.who === 'me' ? '나' : '그분'}의 별, ${d.getMonth() + 1}월 ${d.getDate()}일`);
        star.addEventListener('click', () => openCard(data.id));
        for (let k = 1; k <= Math.min(data.boosts || 0, 24); k++) addBoostDot(star, data.who, k);
      } else star.tabIndex = -1;
      sent.append(star);
      return star;
    }
    function addBoostDot(star, owner, k) {
      const b = el('b');
      const ang = k * 2.4, r = 13 + Math.min(k, 12) * .6;
      b.style.left = (13 + Math.cos(ang) * r) + 'px';
      b.style.top = (13 + Math.sin(ang) * r) + 'px';
      b.style.background = owner === 'me' ? 'var(--sl-mint)' : 'var(--sl-pink)'; // 보탠 사람의 색
      star.append(b);
    }

    // ---------- 글 적는 쪽지 ----------
    const count = q('.sl-count');
    const updateCount = () => { count.textContent = `${line.value.length} / ${MAX_LEN}`; };
    line.addEventListener('input', updateCount);
    function refreshOpen() {
      const show = !busy && panel.hidden && card.hidden && mine.hidden && !world.classList.contains('browsing') && o.showOpen();
      openBtn.hidden = !show;
      if (show && o.placeOpen) o.placeOpen(openBtn);
    }
    function openPanel() {
      if (busy) return;
      audio();
      q('.sl-note').textContent = isPublic
        ? (o.sharedSky ? t('글은 이 컴퓨터에만 · 다른 사람에겐 별빛만 보여요') : t('이 컴퓨터에만 남아요 · 나만 볼 수 있어요'))
        : t('두 분만 서로 읽을 수 있게 남아요');
      panel.hidden = false;
      if (o.placePanel) o.placePanel(panel); // 12-16: 거실은 쪽지를 방 그림 안에 놓아요(아래 단추를 가리지 않게)
      panel.classList.remove('fold', 'unfold'); void panel.offsetWidth; panel.classList.add('unfold');
      refreshOpen();
      line.focus();
    }
    function closePanel() { panel.hidden = true; refreshOpen(); }
    openBtn.addEventListener('click', openPanel);
    q('.sl-x').addEventListener('click', closePanel);
    panel.addEventListener('submit', async e => {
      e.preventDefault();
      const text = line.value.replace(/\s+$/g, '').slice(0, MAX_LEN);
      if (!text.trim()) { line.focus(); line.placeholder = t('마음을 한 줄이라도 적어 주세요'); return; }
      busy = true; document.body.classList.add('sl-busy');
      if (!reduce) { panel.classList.remove('unfold'); panel.classList.add('fold'); await wait(650); }
      panel.hidden = true; panel.classList.remove('fold');
      try {
        if (isPublic) await sendPublic(text); else await sendPrivate(text);
      } catch (err) {
        console.warn('starlight', err);
      } finally {
        busy = false; document.body.classList.remove('sl-busy');
        ember.className = 'sl-ember';
        roomZoom({ x: 50, y: 50 }, 1);
        world.classList.remove('on');
        stopFly();
        refreshOpen();
      }
    });

    function actionButton(box, label, cls, fn) {
      const b = el('button', 'sl-btn ' + cls);
      b.type = 'button'; b.textContent = t(label);
      b.addEventListener('click', fn);
      box.append(b);
      return b;
    }
    async function drawMine() {
      const list = await livingroomStore.list();
      const ul = mine.querySelector('.sl-mine-list');
      ul.replaceChildren();
      for (const item of list) {
        const li = el('li');
        const when = el('span', 'sl-when'); when.textContent = fmt(item.at);
        const p = el('p', 'sl-text'); p.textContent = item.text;
        const del = el('button', 'sl-btn warn'); del.type = 'button'; del.textContent = t('지우기');
        del.addEventListener('click', async () => {
          if (del.dataset.ask) {
            await removeMine(item);
            await drawMine(); say(t('별빛 하나를 지웠어요'), 1800);
          } else { del.dataset.ask = '1'; del.textContent = t('정말 지울까요?'); }
        });
        li.append(when, p, del);
        ul.append(li);
      }
      mine.querySelector('.sl-mine-empty').hidden = list.length > 0;
      const ask = mine.querySelector('.sl-ask');
      ask.hidden = true;
      const box = mine.querySelector('.sl-actions');
      box.replaceChildren();
      if (list.length) actionButton(box, '모두 지우기', 'warn', () => {
        ask.hidden = false;
        box.replaceChildren();
        actionButton(box, '그만두기', '', drawMine);
        actionButton(box, '모두 지우기', 'warn', async () => {
          for (const item of list) if (item.sharedId) unshare(item.sharedId);
          await livingroomStore.clear();
          await drawMine(); say(t('모두 지웠어요'), 1800);
        });
      });
      if (list.length) actionButton(box, '별하늘에서 보기', 'main', () => { closeMine(); void openSky(); });
      actionButton(box, '닫기', '', closeMine);
    }
    function openMine() {
      panel.hidden = true;
      if (isPublic) mine.querySelector('.sl-mine-note').textContent = o.sharedSky
        ? t('글은 이 컴퓨터에만 남아요. 다른 사람에게는 별빛만 보여요. 브라우저 기록을 지우면 글도 사라져요.')
        : t('이 컴퓨터에만 남아요. 다른 컴퓨터나 휴대폰에서는 보이지 않고, 브라우저 기록을 지우면 함께 사라져요.');
      void drawMine(); mine.hidden = false; refreshOpen();
    }
    function closeMine() { mine.hidden = true; refreshOpen(); }
    q('.sl-mine-link:not(.sl-sky-link)')?.addEventListener('click', openMine);
    q('.sl-sky-link')?.addEventListener('click', () => { void openSky(); });

    // ---------- 거실 별하늘 (내 별 + 모두의 별빛) ----------
    let mineCache = [];
    // 예전에 띄운 별(자리 없음)은 id로 늘 같은 자리를 정해 줘요
    function homeSpot(id) {
      let h = 0;
      for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return { x: 14 + (h % 7200) / 100, y: 12 + ((h >>> 13) % 5400) / 100 };
    }
    function publicStars() {
      const mineList = mineCache.map(item => {
        const spot = Number.isFinite(item.x) && Number.isFinite(item.y) ? item : homeSpot(item.id);
        return { id: item.id, x: spot.x, y: spot.y, at: item.at, text: item.text, sharedId: item.sharedId, who: 'mine' };
      });
      const shared = new Set(mineCache.map(item => item.sharedId).filter(Boolean));
      const guests = (o.sharedSky ? o.sharedSky.list() : [])
        .filter(s => !shared.has(s.id) && Number.isFinite(s.x) && Number.isFinite(s.y))
        .slice(-200)
        .map(s => ({ id: 'g-' + s.id, x: s.x, y: s.y, at: s.at, who: 'guest' }));
      return guests.concat(mineList);
    }
    async function refreshPublic() {
      try { mineCache = await livingroomStore.list(); } catch { mineCache = []; }
      drawStars();
      if (!card.hidden) drawCard();
    }
    function unshare(sharedId) {
      if (o.sharedSky && sharedId) Promise.resolve(o.sharedSky.remove(sharedId)).catch(err => console.warn('starlight share', err));
    }
    async function removeMine(item) {
      if (item.sharedId) unshare(item.sharedId);
      await livingroomStore.remove(item.id);
      await refreshPublic();
    }
    function setSharedSky(shared) {
      if (!isPublic || !shared) return;
      o.sharedSky = shared;
      if (shared.subscribe) shared.subscribe(() => drawStars());
    }

    // ---------- 장면: 거실 ----------
    async function sendPublic(text) {
      await refreshPublic();
      const target = freeSpot();
      const kept = await livingroomStore.add(text, { x: target.x, y: target.y });
      line.value = ''; updateCount();
      // 모두의 하늘에는 별의 자리만 보내요(글은 보내지 않아요). 안 되면 이 컴퓨터에만 남아요.
      if (kept && o.sharedSky) {
        Promise.resolve(o.sharedSky.add({ x: target.x, y: target.y }))
          .then(sharedId => sharedId && livingroomStore.patch(kept.id, { sharedId }))
          .then(() => refreshPublic())
          .catch(err => console.warn('starlight share', err));
      }
      const fire = stagePoint(o.fire);
      ember.className = 'sl-ember';
      setEmber(fire.x, fire.y, .9);
      ember.classList.add('show');
      // 1. 벽난로로 스윽 다가가고, 불씨가 굴뚝으로 빨려 들어가요
      await tween(1900, p => {
        roomZoom(o.fire, 1 + .7 * ease(p));
        const f = stagePoint(o.fire), c = stagePoint(o.chimney);
        setEmber(f.x + Math.sin(p * 9) * 6, lerp(f.y, Math.min(c.y, -20), easeOut(p)), .9 + p * .3);
      });
      // 2. 집 밖, 지붕 위
      startFly(0, target);
      layerRoof.style.display = '';
      world.classList.add('on');
      setEmber(.44 * W(), .58 * H(), .9);
      await wait(550);
      roomZoom(o.fire, 1);
      await tween(800, p => setEmber(.44 * W(), lerp(.58, .5, easeOut(p)) * H(), .9 + .15 * Math.sin(Math.PI * p)));
      if (reduce) { fly.a = 1; layout(); ember.classList.remove('show'); }
      else await ascend({ from: 0, ms: 6400, start: { x: .44 * W(), y: .5 * H() }, target, vPeak: 3.4 });
      // 3. 별 사이에 닿아 반짝
      burst(target.x / 100 * W(), target.y / 100 * H());
      twinkleSound();
      let temp = null;
      if (kept) {
        await refreshPublic();
        const newStar = starEls.get(kept.id);
        if (newStar) { newStar.classList.remove('flare'); void newStar.offsetWidth; newStar.classList.add('flare'); }
      } else temp = makeStar(target);
      say(kept ? t('마음이 별 사이에 닿았어요') : t('마음이 별 사이에 닿았어요 (이 브라우저는 남겨 두지 못해요)'));
      await wait(2800);
      if (temp) { temp.classList.add('fade'); setTimeout(() => temp.remove(), 1300); }
      // 4. 스르르 거실로
      if (!reduce) await descend({ to: 0, ms: 3200, home: { x: .44 * W(), y: .3 * H() } });
      roomZoom(o.fire, 1.35);
      world.classList.remove('on');
      await tween(1300, p => roomZoom(o.fire, 1.35 - .35 * ease(p)));
      roomZoom(o.fire, 1);
    }

    // ---------- 장면: 찜질방 ----------
    const stars = () => (isPublic ? publicStars() : (o.store ? o.store.list() : []));
    function freeSpot() {
      let best = null;
      const list = stars();
      for (let i = 0; i < 40; i++) {
        const x = 14 + Math.random() * 72, y = 12 + Math.random() * 54;
        if (list.every(s => Math.hypot((s.x - x) * W() / H(), s.y - y) > 7)) return { x, y };
        best = { x, y };
      }
      return best;
    }
    async function sendPrivate(text) {
      const who = o.who();
      const color = who === 'me' ? '#ffb6c9' : '#a6ead6';
      fly.trailColor = who === 'me' ? '255,182,201' : '166,234,214';
      const spot = freeSpot();
      // 먼저 저장해요(실패하면 장면 없이 알려 줘요)
      let saved;
      try { saved = await o.store.add({ text, x: spot.x, y: spot.y }); }
      catch (err) { say(t('지금은 보낼 수 없어요. 잠시 뒤 다시 해 주세요.'), 3200); console.warn('starlight', err); return; }
      line.value = ''; updateCount();
      const skylight = o.chimney;
      // 1. 두 손 모으기 → 가슴 앞에서 빛 구슬
      const chest = o.onPalms ? (await Promise.resolve(o.onPalms(true, who)) || null) : null;
      await wait(800);
      const start = chest ? stagePoint(chest) : { x: .5 * W(), y: .62 * H() };
      ember.className = 'sl-ember ' + who;
      setEmber(start.x, start.y, .4);
      ember.classList.add('show');
      await tween(700, p => setEmber(start.x, start.y, .4 + p * .6));
      // 2. 하늘창으로
      await tween(2000, p => {
        roomZoom(skylight, 1 + .9 * ease(p));
        const s = stagePoint(skylight);
        setEmber(start.x + (s.x - start.x) * easeOut(p) + Math.sin(p * 8) * 5, lerp(start.y, s.y, easeOut(p)), 1 - p * .15);
      });
      // 3. 고개를 들어 천장을 올려다보고(그림이 있으면), 하늘창 너머 밤하늘로
      layerRoof.style.display = 'none';
      // 하늘창 너머는 이미 밤하늘이라 우주에 가까운 높이(.72)에서 출발해요
      startFly(.72, spot);
      const ceil = hasCeiling && !reduce;
      if (ceil) { ceiling.style.transform = 'scale(1)'; ceiling.style.opacity = '1'; world.style.transition = 'none'; }
      world.classList.add('on');
      setEmber((ceil ? .36 : .5) * W(), .62 * H(), .9);
      await wait(500);
      roomZoom(skylight, 1);
      if (o.onPalms) o.onPalms(false, who);
      if (ceil) {
        // 빛 구슬이 하늘창 유리를 지나가며 천장이 발아래로 멀어져요
        await tween(1500, p => {
          ceiling.style.transform = `scale(${1 + 2.4 * ease(p)})`;
          ceiling.style.opacity = String(1 - clamp((p - .45) / .55));
          setEmber(.36 * W(), lerp(.62, .48, ease(p)) * H(), .9 - .15 * p);
        });
        ceiling.style.opacity = '0';
        world.style.transition = '';
      }
      if (reduce) { fly.a = 1; layout(); ember.classList.remove('show'); }
      else await ascend({ from: .72, ms: 4200, start: { x: (ceil ? .36 : .5) * W(), y: (ceil ? .48 : .62) * H() }, target: spot, vPeak: 2.6 });
      // 4. 별 사이에 닿아 반짝
      burst(spot.x / 100 * W(), spot.y / 100 * H(), color);
      twinkleSound();
      drawStars();
      const mineStar = saved && starEls.get(saved);
      if (mineStar) { mineStar.classList.remove('flare'); void mineStar.offsetWidth; mineStar.classList.add('flare'); }
      say(t('마음이 별 사이에 닿았어요'));
      await wait(2800);
      if (!reduce) await descend({ to: .72, ms: 2400, home: { x: .5 * W(), y: .45 * H() } });
      roomZoom(skylight, 1.5);
      world.classList.remove('on');
      await tween(1300, p => roomZoom(skylight, 1.5 - .5 * ease(p)));
      roomZoom(skylight, 1);
      fly.trailColor = '255,205,120';
    }
    // 저장소의 별을 하늘에 그려요
    function drawStars() {
      const list = stars();
      const ids = new Set(list.map(s => s.id));
      for (const [id, star] of starEls) if (!ids.has(id)) { star.classList.add('fade'); setTimeout(() => star.remove(), 1300); starEls.delete(id); }
      for (const s of list) {
        const old = starEls.get(s.id);
        if (old && old.dataset.boosts === String(s.boosts || 0)) continue;
        if (old) old.remove();
        const star = makeStar(s);
        star.dataset.boosts = String(s.boosts || 0);
        starEls.set(s.id, star);
      }
    }
    // 하늘창: 두 분의 별 둘러보기
    async function openSky() {
      if (busy) return;
      panel.hidden = true;
      if (isPublic) {
        mine.hidden = true;
        await refreshPublic();
        if (o.sharedSky && o.sharedSky.start) Promise.resolve(o.sharedSky.start()).catch(err => console.warn('starlight share', err));
      }
      const who = o.who();
      if (o.onPalms) {
        await Promise.resolve(o.onPalms(true, who));
        await wait(reduce ? 250 : 750);
      }
      layerRoof.style.display = 'none';
      fly.a = 1; layerSpace.style.transformOrigin = '50% 50%';
      layout();
      drawStars();
      world.classList.add('on', 'browsing');
      world.setAttribute('aria-hidden', 'false');
      if (o.onPalms) o.onPalms(false, who);
      if (hasCeiling && !reduce) {
        // 천장을 올려다봤다가 하늘창 너머로 스르르
        ceiling.style.transform = 'scale(1)'; ceiling.style.opacity = '1';
        world.style.transition = 'none';
        requestAnimationFrame(() => { world.style.transition = ''; });
        tween(1100, p => {
          ceiling.style.transform = `scale(${1 + 1.8 * ease(p)})`;
          ceiling.style.opacity = String(1 - clamp((p - .35) / .65));
        });
      }
      refreshOpen();
      if (isPublic ? !mineCache.length : !stars().length) say(isPublic ? t('아직 띄운 별빛이 없어요.') : t('아직 보낸 별이 없어요'), 2200);
    }
    function closeSky() {
      closeCard();
      ceiling.style.opacity = '0';
      world.classList.remove('on', 'browsing');
      world.setAttribute('aria-hidden', 'true');
      refreshOpen();
    }
    q('.sl-close-sky').addEventListener('click', closeSky);
    let cardId = null, asking = false;
    function openCard(id) { cardId = id; asking = false; drawCard(); card.hidden = false; }
    function closeCard() { card.hidden = true; cardId = null; }
    function drawCard() {
      const data = stars().find(s => s.id === cardId);
      if (!data) { closeCard(); return; }
      if (isPublic) { drawMineCard(data); return; }
      const me = o.who();
      card.querySelector('.sl-chip').style.background = data.who === 'me' ? 'var(--sl-pink-deep)' : 'var(--sl-mint-deep)';
      card.querySelector('.sl-card-who').textContent = data.who === me ? t(o.peopleText.mine) : (data.who === 'me' ? t(o.peopleText.me) : t(o.peopleText.other));
      card.querySelector('.sl-card-when').textContent = fmt(data.at);
      card.querySelector('.sl-card-text').textContent = data.text;
      card.querySelector('.sl-card-boost').textContent = data.boosts ? `${t('보탠 마음이')} ${data.boosts}${t('번 반짝였어요')}` : '';
      card.querySelector('.sl-ask').hidden = !asking;
      const box = card.querySelector('.sl-actions');
      box.replaceChildren();
      if (data.who === me) {
        if (asking) {
          actionButton(box, '그만두기', '', () => { asking = false; drawCard(); });
          actionButton(box, '지우기', 'warn', async () => {
            try { await o.store.remove(data.id); closeCard(); say(t('별을 지웠어요'), 1800); }
            catch { say(t('지금은 지울 수 없어요'), 2400); }
          });
        } else actionButton(box, '이 별 지우기', 'warn', () => { asking = true; drawCard(); });
      } else {
        actionButton(box, '마음 보태기', 'main', async () => {
          try { await o.store.boost(data.id); }
          catch { say(t('지금은 보탤 수 없어요'), 2400); return; }
          say(t('두 손 모아 마음을 보탰어요'), 2200);
        });
      }
      actionButton(box, '닫기', '', closeCard);
    }
    function drawMineCard(data) {
      card.querySelector('.sl-chip').style.background = '#f2b75b';
      card.querySelector('.sl-card-who').textContent = t('내가 띄운 별빛');
      card.querySelector('.sl-card-when').textContent = fmt(data.at);
      card.querySelector('.sl-card-text').textContent = data.text;
      card.querySelector('.sl-card-boost').textContent = '';
      card.querySelector('.sl-ask').hidden = !asking;
      const box = card.querySelector('.sl-actions');
      box.replaceChildren();
      if (asking) {
        actionButton(box, '그만두기', '', () => { asking = false; drawCard(); });
        actionButton(box, '지우기', 'warn', async () => {
          closeCard();
          await removeMine(data);
          say(t('별을 지웠어요'), 1800);
        });
      } else actionButton(box, '이 별 지우기', 'warn', () => { asking = true; drawCard(); });
      actionButton(box, '닫기', '', closeCard);
    }
    // 저장소가 바뀌면(내가 또는 상대가) 별을 다시 그리고, 새 별·보탠 마음은 반짝여요
    function onChange(ev) {
      drawStars();
      if (!card.hidden) drawCard();
      if (!ev) return;
      const star = ev.id && starEls.get(ev.id);
      const color = ev.who === 'me' ? '#ffb6c9' : '#a6ead6';
      if (ev.type === 'boost' && star) {
        star.classList.remove('flare'); void star.offsetWidth; star.classList.add('flare');
        if (world.classList.contains('on')) { const r = star.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, color); }
        twinkleSound(true);
        if (ev.fromOther) say(t('마음이 보태졌어요'), 2200);
      }
      if (ev.type === 'add' && ev.fromOther && !busy) {
        twinkleSound(true);
        say(ev.who === 'me' ? t(o.peopleText.meSent) : t(o.peopleText.otherSent), 3000);
        const sp = stagePoint(o.chimney);
        burst(sp.x, sp.y, color);
        if (star && world.classList.contains('on')) { star.classList.remove('flare'); void star.offsetWidth; star.classList.add('flare'); }
      }
    }
    if (o.store && o.store.subscribe) o.store.subscribe(onChange);

    // 열고 닫기, 키보드
    window.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (!card.hidden) closeCard();
      else if (!mine.hidden) closeMine();
      else if (!panel.hidden) closePanel();
      else if (world.classList.contains('browsing')) closeSky();
      else return;
      e.stopPropagation();
    }, true);
    refreshOpen();

    if (isPublic) { if (o.sharedSky) setSharedSky(o.sharedSky); void refreshPublic(); }
    return { openPanel, closePanel, openSky, closeSky, refresh: refreshOpen, drawStars, setSharedSky, get busy() { return busy; } };
  }

  window.Starlight = Object.freeze({ mount });
})();
