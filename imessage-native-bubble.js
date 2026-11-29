/* iMessage Native Bubble 2.0 — visual only */
(()=>{
'use strict';
const id='im-native-bubble-v2';if(document.getElementById(id))return;
const style=document.createElement('style');style.id=id;style.textContent=`
.chat-scroll-area .chat-message-row .bubble-received.imnb-v2-tail{background:transparent!important;border-color:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;isolation:isolate!important;position:relative!important;overflow:visible!important;}
.chat-scroll-area .chat-message-row .bubble-received.imnb-v2-tail::before,.chat-scroll-area .chat-message-row .bubble-received.imnb-v2-tail::after{content:none!important;display:none!important;}
.chat-scroll-area .bubble-received:not(.imnb-v2-tail){background:var(--im-received)!important;border-color:rgba(255,255,255,.28)!important;backdrop-filter:var(--im-blur)!important;-webkit-backdrop-filter:var(--im-blur)!important;}
.chat-scroll-area .imnb-v2-shape{position:absolute!important;left:0!important;top:0!important;max-width:none!important;overflow:visible!important;pointer-events:none!important;z-index:-1!important;}
.chat-scroll-area .bubble-sent.imnb-v2-last::after{display:block!important;}
`;document.head.append(style);
const ns='http://www.w3.org/2000/svg',tracked=new Set();let frame=0;
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});}
const ro=new ResizeObserver(schedule);
function draw(b){let svg=b.querySelector(':scope > .imnb-v2-shape');if(!svg){svg=document.createElementNS(ns,'svg');svg.classList.add('imnb-v2-shape');svg.setAttribute('aria-hidden','true');svg.append(document.createElementNS(ns,'path'));b.prepend(svg);}if(!tracked.has(b)){tracked.add(b);ro.observe(b);}const w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;const x=.375,y=.375,R=w-.375,B=h-.375,r=Math.min(18,(R-x)/2,(B-y)/2),k=.55228475;
const d=`M ${x+r} ${y} H ${R-r} C ${R-r+k*r} ${y} ${R} ${y+r-k*r} ${R} ${y+r} V ${B-r} C ${R} ${B-r+k*r} ${R-r+k*r} ${B} ${R-r} ${B} H ${x+r} C ${x+9} ${B} ${x+5} ${B+4} ${x-4} ${B+4} Q ${x-5} ${B+4} ${x-3} ${B+2} C ${x+1} ${B-1} ${x} ${B-7} ${x} ${B-r} V ${y+r} C ${x} ${y+r-k*r} ${x+r-k*r} ${y} ${x+r} ${y} Z`;
for(const [key,val] of Object.entries({d,fill:'rgba(0,0,0,.28)',stroke:'rgba(255,255,255,.28)','stroke-width':'.75','stroke-linejoin':'round'}))if(svg.firstElementChild.getAttribute(key)!==val)svg.firstElementChild.setAttribute(key,val);
for(const [key,val] of Object.entries({width:String(w),height:String(h),viewBox:`0 0 ${w} ${h}`}))if(svg.getAttribute(key)!==val)svg.setAttribute(key,val);}
function sync(){for(const b of tracked)if(!b.isConnected){ro.unobserve(b);tracked.delete(b);}for(const area of document.querySelectorAll('.chat-scroll-area')){const rows=[...area.querySelectorAll('.chat-message-row')];for(let i=0;i<rows.length;i++){const row=rows[i],b=row.querySelector('.bubble-sent,.bubble-received');if(!b)continue;const next=rows[i+1],n=next?.querySelector('.bubble-sent,.bubble-received'),sent=b.classList.contains('bubble-sent');const same=n&&sent===n.classList.contains('bubble-sent');const gap=next?next.getBoundingClientRect().top-row.getBoundingClientRect().bottom:Infinity;const last=!same||gap>22;b.classList.toggle('imnb-v2-last',sent&&last);b.classList.toggle('imnb-v2-tail',!sent&&last);if(!sent&&last)draw(b);else{b.querySelector(':scope > .imnb-v2-shape')?.remove();if(tracked.delete(b))ro.unobserve(b);}}}}
new MutationObserver(rs=>{if(rs.some(r=>!r.target.closest?.('.imnb-v2-shape')&&[...r.addedNodes,...r.removedNodes].some(n=>!(n.nodeType===1&&n.classList.contains('imnb-v2-shape')))))schedule();}).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',schedule);schedule();
})();
