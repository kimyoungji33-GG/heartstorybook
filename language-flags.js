/* 언어 단추 (Claude, 2026-12-14)
   영지님 결정: 모든 페이지의 언어 단추를 첫 화면과 같은 모양으로 맞춰요.
   갈색 둥근 띠 안에 "언어" 글자와 크림색 펼침 목록이 들어가요.
   예전에는 국기 그림 목록을 만들었어요. 원본은 고친 파일 묶음의 원본백업에 있어요.
   언어를 고르면 예전 국기 목록처럼 주소에 언어를 담아 페이지를 다시 열어요.
   거실은 페이지를 다시 열지 않고 그 자리에서 바뀌어요. */
(() => {
  'use strict';
  const WORD = { ko: '언어', en: 'Language', es: 'Idioma' };
  const SELECTOR = '.language, .reader-language-choice, .room-language';

  const css = document.createElement('style');
  css.textContent = `
label.language-pill { display: inline-flex !important; height: auto !important; min-height: 0 !important; align-items: center; gap: 8px; width: auto; margin: 0; padding: 6px 9px 6px 13px; border: 1px solid rgba(255,246,230,.7); border-radius: 24px; background: #4a3322; color: #fff6e6; font: 15px/1.3 "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif; box-shadow: none; white-space: nowrap; }
label.language-pill > .language-pill-word { position: static; width: auto; height: auto; margin: 0; padding: 0; overflow: visible; clip: auto; clip-path: none; white-space: nowrap; color: #fff6e6; font: inherit; }
label.language-pill > select { display: inline-block !important; width: auto !important; min-width: 0 !important; height: auto !important; min-height: 32px !important; margin: 0 !important; padding: 4px 7px !important; border: 0 !important; border-radius: 14px !important; background: #fff6e6 !important; color: #4a3322 !important; font: 15px/1.3 "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif !important; box-shadow: none !important; cursor: pointer; }
label.language-pill > select:focus-visible { outline: 2px solid #ffe6ad; outline-offset: 2px; }
label.language-pill > .language-current, label.language-pill > .language-options { display: none !important; }
@media (max-width: 520px) { label.language-pill { gap: 6px; padding: 4px 6px 4px 10px; font-size: 14px; } }
`;
  document.head.append(css);

  const currentLang = () => (['ko', 'en', 'es'].includes(document.documentElement.lang) ? document.documentElement.lang : 'ko');

  function setWord(label) {
    const word = label.querySelector(':scope > .language-pill-word');
    if (word) word.textContent = WORD[currentLang()];
  }

  function setup() {
    for (const label of document.querySelectorAll(SELECTOR)) {
      const select = label.querySelector('select');
      if (!select || label.dataset.pillReady) continue;
      label.dataset.pillReady = 'true';
      label.classList.add('language-pill');
      label.classList.remove('language-enhanced');
      const word = label.querySelector(':scope > span') || label.insertBefore(document.createElement('span'), select);
      word.classList.remove('sr-only');
      word.classList.add('language-pill-word');
      word.setAttribute('aria-hidden', 'true');
      setWord(label);
      if (label.classList.contains('room-language')) continue;
      select.addEventListener('change', () => {
        const wanted = select.value;
        if (!['ko', 'en', 'es'].includes(wanted)) return;
        try { localStorage.setItem('heart-language', wanted); } catch {}
        setTimeout(() => {
          const url = new URL(location.href);
          url.searchParams.set('lang', wanted);
          location.assign(url.href);
        }, 120);
      });
    }
  }

  new MutationObserver(setup).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(() => document.querySelectorAll('label.language-pill').forEach(setWord))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
