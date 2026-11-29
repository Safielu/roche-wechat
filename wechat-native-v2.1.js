/* WeChat Native interaction enhancement — V2.1, DOM only. */
(() => {
  'use strict';
  const id = 'wx-native-v21-style';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    .wx-native-voice {order:0!important;flex:0 0 26px!important;width:26px!important;height:26px!important;display:flex!important;align-items:center;justify-content:center;border:1.5px solid #111;border-radius:50%;background:transparent;color:#111;padding:0;}
    .wx-native-voice svg {width:20px;height:20px;}
    .wx-native-header-voice {display:none!important;}
  `;
  document.head.append(style);
  const visible = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const panel = () => [...document.querySelectorAll('.chat-plus-panel')].find(visible);
  const bar = () => [...document.querySelectorAll('.chat-input-bar')].find(visible);
  const plus = () => bar()?.querySelector('.chat-input-plus');
  const voiceAction = () => [...(panel()?.querySelectorAll('.chat-plus-action') || [])].find(e => /^(语音|语音消息|voice)$/i.test((e.querySelector('.chat-plus-action__label')?.textContent || e.textContent).trim()));
  const headerVoice = () => [...document.querySelectorAll('header:has(.chat-header-profile) button')].find(e => /^(voice|voice_message|audio_message|语音|语音消息|录音)$/i.test(e.getAttribute('data-chat-header-button') || e.getAttribute('aria-label') || e.title || ''));
  let pending = false, frame = 0;
  function sync() {
    const b = bar(); if (!b) return;
    const h = headerVoice();
    let button = b.querySelector('.wx-native-voice');
    if (!button) {
      button = document.createElement('button'); button.type = 'button'; button.className = 'wx-native-voice'; button.setAttribute('aria-label','语音消息');
      button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h3l4-4v12l-4-4H4zM15 9q4 3 0 6M18 6q7 6 0 12"/></svg>';
      button.addEventListener('click', () => {
        const original = headerVoice();
        if (original && !original.disabled) { original.click(); return; }
        const action = voiceAction(); if (action) {action.click(); return;}
        if (!panel() && visible(plus())) {pending = true; plus().click(); setTimeout(() => {pending = false;}, 1200);}
      });
      b.prepend(button);
    }
    // Keep the original header shortcut available until its identity is confirmed.
    if (h && !h.disabled) h.classList.add('wx-native-header-voice');
    if (pending && panel()) {const a = voiceAction(); if (a) {pending = false; a.click();}}
  }
  function schedule() {if (!frame) frame = requestAnimationFrame(() => {frame = 0; sync();});}
  let follow = true, scroller, footer, observedBar, raf = 0, settle = 0, internal = false;
  const getScroll = () => [...document.querySelectorAll('.chat-scroll-area')].find(visible);
  const nearBottom = e => e.scrollHeight - e.clientHeight - e.scrollTop < 80;
  function align() {
    if (!follow || !scroller) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const messages = scroller.querySelectorAll('.chat-message');
      const last = messages[messages.length - 1];
      if (!last || !footer) return;
      const viewport = window.visualViewport;
      const bottom = Math.min(scroller.getBoundingClientRect().bottom,
        footer.getBoundingClientRect().top,
        viewport ? viewport.offsetTop + viewport.height : window.innerHeight);
      const delta = last.getBoundingClientRect().bottom - bottom + 12;
      if (Math.abs(delta) < 2) return;
      internal = true;
      scroller.scrollTop += delta;
      requestAnimationFrame(() => { internal = false; });
    });
  }
  const resize = new ResizeObserver(() => { align(); });
  function onScroll() { if (!internal && performance.now() > settle && scroller) { const m = scroller.querySelectorAll('.chat-message'); const last = m[m.length-1]; follow = nearBottom(scroller) || (!!last && Math.abs(last.getBoundingClientRect().bottom - Math.min(scroller.getBoundingClientRect().bottom, footer?.getBoundingClientRect().top ?? Infinity)) < 80); } }
  function bind() {
    const s = getScroll(), b = bar();
    const f = b?.closest('.chat-glass-surface') || b?.parentElement;
    if (s === scroller && f === footer && b === observedBar) return;
    scroller?.removeEventListener('scroll', onScroll);
    resize.disconnect(); scroller = s; footer = f; observedBar = b;
    if (s) { follow = nearBottom(s); s.addEventListener('scroll', onScroll, {passive:true}); resize.observe(s); }
    if (f) resize.observe(f);
    if (b && b !== f) resize.observe(b);
  }
  function begin() { bind(); if (scroller) onScroll(); settle = performance.now() + 900; }
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('.chat-input-plus,.chat-input-textarea')) begin();
    else if (e.target.closest('.chat-scroll-area')) settle = 0;
  }, true);
  document.addEventListener('focusin', e => {
    if (!e.target.matches('.chat-input-textarea')) return;
    if (panel() && visible(plus())) plus().click();
    align();
  }, true);
  document.addEventListener('click', e => {
    if (!e.target.closest('.chat-input-plus')) return;
    if (document.activeElement?.matches('.chat-input-textarea')) document.activeElement.blur();
    align();
  }, true);
  window.visualViewport?.addEventListener('resize', align);
  window.visualViewport?.addEventListener('scroll', align);
  document.addEventListener('focusout', e => {
    if (e.target.matches('.chat-input-textarea')) align();
  }, true);
  window.addEventListener('resize', align);
  new MutationObserver(records => {
    schedule(); bind();
    if (records.some(r => scroller?.contains(r.target) || footer?.contains(r.target))) align();
  }).observe(document.body,{childList:true,subtree:true});
  sync(); bind();
})();
