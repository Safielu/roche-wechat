/* Roche Read Receipt v1 — DOM-only simulated receipts */
(()=>{ 'use strict';
const id='roche-receipt-v1'; if(document.getElementById(id))return;
const style=document.createElement('style');style.id=id;style.textContent=`
.rr-check{display:inline-flex;vertical-align:baseline;margin-inline-start:6px;align-items:center;color:inherit;opacity:.8;white-space:nowrap;pointer-events:none}
.rr-check svg{width:15px;height:12px;display:block;flex:none}
.rr-meta{font:400 11px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;color:#888;text-align:right;margin:2px 0 4px;pointer-events:none}
`;document.head.append(style);
const svg=read=>`<svg viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8l5 5L17 2"/>${read?'<path d="M10 13L20 3"/>':''}</svg>`;
function sync(){
 for(const area of document.querySelectorAll('.chat-scroll-area')){
 const bubbles=[...area.querySelectorAll('.bubble-sent,.bubble-received')].filter(b=>!b.parentElement.closest('.bubble-sent,.bubble-received'));
 let seen=false;
 for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];if(b.matches('.bubble-received')){if(!b.closest('[class*="typing"]'))seen=true;continue;}
 let check=b.querySelector(':scope > .rr-check');if(!check){check=document.createElement('span');check.className='rr-check';b.append(check);}
 const state=seen?'read':'sent';if(check.dataset.state!==state){check.dataset.state=state;check.innerHTML=svg(seen);check.setAttribute('aria-label',seen?'模拟已读':'已显示');}
 const last=!bubbles[i+1]?.matches('.bubble-sent');
 const row=b.closest('.chat-message-row')||b.closest('.chat-message');if(!row)continue;
 let meta=row.nextElementSibling?.matches('.rr-meta')?row.nextElementSibling:null;
 if(last&&seen){if(!meta){meta=document.createElement('div');meta.className='rr-meta';row.after(meta);}const stamp=row.querySelector('time,.chat-message-time,.chat-message-timestamp,.text-\\[9px\\].text-zinc-400');const t=stamp?.textContent?.match(/\b\d{1,2}:\d{2}\b/)?.[0]||'';const label=(t?t+' ':'')+'已读';if(meta.textContent!==label)meta.textContent=label;meta.title='根据后续角色回复推断，非真实回执';}else meta?.remove();
 }
 for(const m of area.querySelectorAll('.rr-meta'))if(!m.previousElementSibling?.querySelector('.bubble-sent'))m.remove();
 }
}
let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});};
new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.rr-check,.rr-meta')))schedule();}).observe(document.body,{childList:true,subtree:true,characterData:true});schedule();
})();
