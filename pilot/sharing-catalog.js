import {metadata} from './sharing-meta.js';
import {drafts} from './sharing-drafts.js';
const t=(ko,en,es)=>({ko,en,es});
const pause=t('“지금은 마음을 정리할 시간이 필요해요. 조금 뒤에 이야기해도 될까요?”','“I need a little time to gather my thoughts. Could we talk a little later?”','«Necesito un poco de tiempo para ordenar lo que pienso. ¿Podemos hablar un poco más tarde?»');
const later=t('“이야기는 들었어요. 내 마음은 조금 더 살펴보고, 다음에 다시 말하고 싶어요.”','“I heard what you said. I want to look at my own feelings a little more, and talk again next time.”','«Escuché lo que dijiste. Quiero mirar un poco más lo que siento y volver a hablar la próxima vez».');
/* 12-16: 반말 대화에서는 쉬어가는 선택지도 반말로. 존댓말로 대화하는 수선집(sleeve)만 존댓말 그대로. */
const casual={pause:t('“지금은 마음을 정리할 시간이 필요해. 조금 뒤에 이야기해도 될까?”',pause.en,pause.es),later:t('“이야기는 들었어. 내 마음은 조금 더 살펴보고, 다음에 다시 말하고 싶어.”',later.en,later.es)};
const politeBooks=['sleeve'];
const reactions=[t('내가 어떻게 느꼈는지 말했어요. 상대의 이야기도 들어볼 시간을 두었어요.','I said how I felt, and I left time to hear the other person, too.','Dije cómo me sentía y dejé tiempo para escuchar también a la otra persona.'),t('궁금했던 것을 묻고 대답을 기다렸어요.','I asked what I was wondering about and waited for an answer.','Pregunté lo que quería saber y esperé la respuesta.'),t('바로 대답하지 않고 잠시 말을 멈췄어요. 이야기를 이어갈 시간은 남겨두었어요.','I didn’t answer right away. I paused for a moment and left time to keep talking later.','No respondí enseguida. Hice una pausa y dejé tiempo para seguir hablando después.')];
const paused=t('잠시 생각할 시간을 두었어요. 지금 마음을 하나로 정하지 않고, 다음에 다시 꺼낼 수 있는 이야기로 남겨두었어요.','I took a little time to think. I didn’t have to decide how I feel right now, and we left the talk open for another time.','Me tomé un tiempo para pensar. No tuve que decidir ahora lo que siento, y dejamos la conversación abierta para otro momento.');
const combine=(a,b)=>Object.fromEntries(['ko','en','es'].map(l=>[l,a[l]&&b[l]?a[l]+'\n'+b[l]:null]));
export const sharingBooks=Object.values(metadata).map(meta=>{
 const manuscript=drafts[meta.id];if(!manuscript||manuscript.length!==meta.roles.length)throw new Error('Missing viewpoint manuscript: '+meta.id);
 const roles=meta.roles.map((person,index)=>{
  const d=manuscript[index],polite=politeBooks.includes(meta.id),first=[d.honest,d.ask,polite?pause:casual.pause],second=[d.reply,d.offer,polite?later:casual.later],results=[d.result,d.continuation,paused],nodes={};
  nodes.start={id:'start',type:'decision',text:d.opening,clue:{id:person.id+'-look',text:person.clue},choices:['a','b','c'].map((id,i)=>({id,label:first[i],reaction:reactions[i],next:'follow-'+id}))};
  for(const [i,a] of ['a','b','c'].entries()){
   nodes['follow-'+a]={id:'follow-'+a,type:'decision',text:d.heart,choices:['a','b','c'].map((id,j)=>({id,label:second[j],reaction:results[j],next:'end-'+a+id}))};
   for(const [j,b] of ['a','b','c'].entries())nodes['end-'+a+b]={id:'end-'+a+b,type:'ending',route:[a,b],text:combine(reactions[i],results[j])};
  }
  const heartIndex=index===0?1:index===2&&['cups','stars'].includes(meta.id)?1:0;
  return {...person,start:'start',nodes,heart:{name:meta.roles[heartIndex].name,text:d.heart}};
 });
 return {...meta,roles,original:'../book-reader.html?book='+meta.id+'&mode=read'};
});
export const getShareBook=id=>sharingBooks.find(b=>b.id===id)||sharingBooks[0];
