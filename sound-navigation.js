/* Two sound collections remain distinct in the shared menu, as on the entrance.
   12-23: 소리로 헤아리는 마음에도 영어·스페인어판이 생겨서 "(in Korean)" 표시를 뺐어요. */
(()=>{
 function add(){const lang=window.heartLanguage?.()||'ko';document.querySelectorAll('.menu-before-reading').forEach(section=>{const parent=section.querySelector('a[href*="perspective-games.html"]');if(!parent)return;let sub=section.querySelector('[data-sound-collections]');if(!sub){sub=document.createElement('div');sub.dataset.soundCollections='';sub.className='sound-menu-collections';parent.after(sub);}if(sub.dataset.lang===lang)return;sub.dataset.lang=lang;const t=x=>window.storySoundTranslate(x,lang);sub.innerHTML=`<a href="./perspective-games.html?lang=${lang}#landscapes">${t('소리로 떠올리는 풍경')}</a><a href="./listening-hearts.html?v=20261223-trb${lang==='ko'?'':'&lang='+lang}">${({en:'Listening Hearts',es:'Corazones que escuchan'})[lang]||'소리로 헤아리는 마음'}</a>`;});}
 add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true});
})();
