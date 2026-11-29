/* iMessage Native Bubble 1.0 – DOM-only */
(()=>{
'use strict';
const id='im-native-bubble-v1'; if(document.getElementById(id))return;
const style=document.createElement('style');style.id=id;style.textContent=`
.chat-scroll-area .chat-message-row .bubble-received.imnb-managed,.chat-scroll-area .chat-message-row .bubble-sent.imnb-managed{background:transparent!important; border-color:transparent!important; isolation:isolate!important;position:relative!important;overflow:visible!important;}
.chat-scroll-area .chat-message-row .bubble-sent.imnb-managed{border:none!important;}
.chat-scroll-area .chat-message-row .imnb-managed::before,.chat-scroll-area .chat-message-row .imnb-managed::after{content:none!important;display:none!important;}
.chat-scroll-area .imnb-shape{position:absolute!important;inset:auto!important;left:0!important;top:0!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;z-index:-1!important;}
`;document.head.append(style);
const ns='http://www.w3.org/2000/svg';const tracked=new Set();let frame=0;
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});}
const resize=new ResizeObserver(schedule);
function draw(b,tail){const sent=b.classList.contains('bubble-sent');let svg=b.querySelector(':scope > .imnb-shape');if(!svg){svg=document.createElementNS(ns,'svg');svg.classList.add('imnb-shape');svg.setAttribute('aria-hidden','true');svg.append(document.createElementNS(ns,'path'));b.prepend(svg);}
if(!tracked.has(b)){tracked.add(b);resize.observe(b);}b.classList.add('imnb-managed');const w=b.offsetWidth,h=b.offsetHeight;if(!w||!h)return;
const s=sent?0:.375,r=Math.min(18,(h-2*s)/2,(w-2*s)/2),x=s,y=s,R=w-s,B=h-s;
let d=`M${x+r} ${y} H${R-r} Q${R} ${y} ${R} ${y+r} V${B-r} `;
if(tail&&sent)d+=`C${R} ${B-5} ${R-4} ${B+1} ${R+2} ${B+4} Q${R+3} ${B+5} ${R} ${B+4} Q${R-7} ${B+3} ${R-12} ${B} `;else d+=`Q${R} ${B} ${R-r} ${B} `;
if(tail&&!sent)d+=`H${x+12} Q${x+7} ${B+3} ${x} ${B+4} Q${x-3} ${B+5} ${x-2} ${B+4} C${x+4} ${B+1} ${x} ${B-5} ${x} ${B-r} `;else d+=`H${x+r} Q${x} ${B} ${x} ${B-r} `;
d+=`V${y+r} Q${x} ${y} ${x+r} ${y} Z`;
const p=svg.firstElementChild;for(const [k,v] of Object.entries({d,fill:sent?'#007AFF':'rgba(0,0,0,.28)',stroke:sent?'none':'rgba(255,255,255,.28)','stroke-width':'.75','stroke-linejoin':'round'}))if(p.getAttribute(k)!==v)p.setAttribute(k,v);
for(const [k,v] of Object.entries({width:String(w),height:String(h),viewBox:`0 0 ${w} ${h}`}))if(svg.getAttribute(k)!==v)svg.setAttribute(k,v);
}
function sync(){for(const b of tracked)if(!b.isConnected){resize.unobserve(b);tracked.delete(b);}for(const area of document.querySelectorAll('.chat-scroll-area')){const rows=[...area.querySelectorAll('.chat-message-row')];for(let i=0;i<rows.length;i++){const row=rows[i],b=row.querySelector('.bubble-sent,.bubble-received');if(!b)continue;const next=rows[i+1],n=next?.querySelector('.bubble-sent,.bubble-received');const same=n&&b.classList.contains('bubble-sent')===n.classList.contains('bubble-sent');const gap=next?next.getBoundingClientRect().top-row.getBoundingClientRect().bottom:Infinity;draw(b,!same||gap>22);}}}
new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.imnb-shape')&&[...r.addedNodes,...r.removedNodes].some(n=>!(n.nodeType===1&&n.classList.contains('imnb-shape')))))schedule();}).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',schedule);schedule();
})();
