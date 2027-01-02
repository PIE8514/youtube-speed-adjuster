// SPDX-License-Identifier: GPL-3.0-only
(() => {
  const ko = chrome.i18n.getUILanguage().split('-')[0] === 'ko';
  const host = document.createElement('div');
  host.dataset.speedControl = 'true';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
  <style>
    :host{all:initial}
    section{font:14px system-ui;color:white;text-align:right}
    button{font:600 14px system-ui;color:white;background:#303139;border:0;border-radius:10px;padding:9px;cursor:pointer}
    button:hover{background:#484953}
    #toggle,article{background:#17181ef5;box-shadow:0 3px 18px #0004;border:1px solid #ffffff30}
    #toggle{border-radius:24px;padding:5px 10px;line-height:18px;font-variant-numeric:tabular-nums}
    #toggle:before{content:'▶▶';font-size:10px;color:#ff5869;margin-right:7px;letter-spacing:-2px}
    article{position:fixed;inset:auto;color:white;max-height:calc(100vh - 48px);overflow:auto;font:14px system-ui;width:min(228px,calc(100vw - 56px));padding:16px;border-radius:16px;margin-top:6px;text-align:left}
    header{display:flex;align-items:center;justify-content:space-between}
    strong{font-size:22px}
    input{width:100%;margin:14px 0;accent-color:#ff415b;cursor:pointer}
    .row{display:flex;align-items:center;justify-content:center;gap:4px}
    .reset{display:grid;place-items:center;width:26px;height:26px;flex:none;padding:0;border-radius:50%}
    #toggle{white-space:nowrap}
    :host([data-full]){transition:opacity .22s ease,transform .22s ease,visibility .22s}
    :host([data-full][data-idle]){visibility:hidden;opacity:0;transform:translateY(8px);pointer-events:none}
    @media(prefers-reduced-motion:reduce){:host{transition:none!important}}
    :host([data-shorts]) section{background:#17181ef5;padding:5px 10px 7px;border-radius:16px;text-align:center;box-shadow:0 3px 14px #0003}
    :host([data-shorts]) #toggle{background:transparent;box-shadow:none;border:none;padding:3px 0;min-width:52px}
    :host([data-shorts]) #quick{display:block;height:20px;margin:2px 0 0;touch-action:none}
    nav{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
    [aria-pressed=true]{background:#d6193b}
    footer{color:#cacbd2;font-size:12px;margin-top:13px}
    header strong{margin-left:auto;margin-right:10px}
    #panelClose{width:26px;height:26px;padding:0;border-radius:50%;font:20px/26px Arial;background:#393a43}
    #panelClose:hover{background:#545661}
.reset,.reset:hover{background:transparent;border-radius:0;color:#e1e5ee}
.reset:hover{color:#ff5869}
.reset svg{width:12px;height:12px}
:host([data-shorts]) section{padding:4px 12px 8px;border-radius:15px;background:#202127}
:host([data-shorts]) #quick{appearance:none;background:transparent;height:18px;margin:0}
#quick::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(90deg,#ff415b var(--fill),#555761 var(--fill))}
#quick::-webkit-slider-thumb{appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:50%;background:#ff415b}

  </style>
  <section><div class="row"><button id="toggle" title="재생 속도 조절" aria-expanded="false"></button><button class="reset"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9 C7 -1 21 2 21 12 C21 21 9 24 4 16 M4 3.5 V9.5 H10"/></svg></button></div>
  <input id="quick" type="range" min=".25" max="4" step=".25" aria-label="쇼츠 재생 속도">
  <article popover="manual"><header><b></b><strong></strong><button class="reset" style="margin-right:6px"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9 C7 -1 21 2 21 12 C21 21 9 24 4 16 M4 3.5 V9.5 H10"/></svg></button><button id="panelClose" type="button">×</button></header>
  <input type="range" min=".25" max="4" step=".25" aria-label="재생 속도">
  <nav></nav><footer>Shift + &lt; / &gt; &nbsp; 0.25배씩 조절<br>Alt + 0 &nbsp; 기본 속도로 복귀</footer></article></section>`;
  const get = s => root.querySelector(s);
  const toggle = get('#toggle'), panel = get('article'), slider = get('article input'), quick = get('#quick');
  const closePanel = get('#panelClose');
  function translate() {
    get('section').lang = ko ? 'ko' : 'en';
    for(const b of root.querySelectorAll('.reset')){
      b.title = ko?'1배속으로 초기화':'Reset to 1×';
      b.setAttribute('aria-label',b.title);
      b.onclick = () => choose(1);
    }
    toggle.title = ko ? '재생 속도 조절' : 'Playback speed';
    quick.setAttribute('aria-label',ko?'재생 속도':'Playback speed');
    slider.setAttribute('aria-label',ko?'재생 속도':'Playback speed');
    closePanel.title = ko ? '닫기' : 'Close';
    closePanel.setAttribute('aria-label',closePanel.title);
    get('footer').innerHTML = ko ? 'Shift + &lt; / &gt;　0.25배씩 조절<br>Alt + 0　기본 속도로 복귀' : 'Shift + &lt; / &gt;　Adjust by 0.25×<br>Alt + 0　Reset to 1×';
  }
  const rates = {watch:1, shorts:1};
  let mode = '', video, currentId = '';
  const policy = {watchReset:false, shortsReset:false};
  function open(show) {
    if (show && host.isConnected) {
      panel.showPopover();
      const r = toggle.getBoundingClientRect();
      const x = mode === 'shorts' ? r.left : r.right - panel.offsetWidth;
      panel.style.left = Math.max(8, Math.min(x, innerWidth-panel.offsetWidth-8))+'px';
      panel.style.top = Math.max(0, Math.min(r.bottom+panel.offsetHeight+16 > innerHeight ? r.top-panel.offsetHeight-16 : quick.getBoundingClientRect().bottom+8, innerHeight-panel.offsetHeight-14))+'px';
    } else if (panel.matches(':popover-open')) panel.hidePopover();
    toggle.setAttribute('aria-expanded', String(show));
    if(!show) reveal();
  }
  closePanel.onclick = e => {
    e.stopPropagation();
    open(false);
    toggle.focus({preventScroll:true});
  };
  toggle.onclick = e => { e.stopPropagation(); open(!panel.matches(':popover-open')); };
  window.addEventListener('resize', () => open(false));
  window.addEventListener('scroll', e => {
    if (e.target !== host && panel.matches(':popover-open')) open(false);
  }, true);
  let timer, player;
  function syncBar() {
    if (!player) return;
    const hidden = player.classList.contains('ytp-autohide') && !(mode === 'shorts' && video?.paused);
    host.toggleAttribute('data-idle', hidden);
    if (hidden && panel.matches(':popover-open')) open(false);
  }
  const barObserver = new MutationObserver(syncBar);
  function watchBar(next) {
    if (player !== next) {
      barObserver.disconnect();
      clearTimeout(timer);
      player = next;
      if (player) barObserver.observe(player,{attributes:true,attributeFilter:['class']});
      else reveal();
    }
    syncBar();
  }
  function reveal() {
    if(!host.hasAttribute('data-full')) return;
    if(player) return syncBar();
    host.removeAttribute('data-idle');
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!video?.paused && !panel.matches(':popover-open') && !host.matches(':hover')) host.setAttribute('data-idle','');
    },2400);
  }
  for(const ev of ['pointermove','pointerdown','keydown','play','pause','focusin'])
    document.addEventListener(ev,reveal,true);
  host.addEventListener('pointerleave',reveal);
  root.addEventListener('click',e=>e.stopPropagation());
  root.addEventListener('dblclick',e=>e.stopPropagation());
  function placeControl() {
    const full = document.fullscreenElement || (document.querySelector('ytd-watch-flexy[fullscreen]') && mode==='watch' && video?.closest('#movie_player'));
    if (host.hasAttribute('data-full') !== !!full) {
      open(false);
      host.toggleAttribute('data-full',!!full);
      host.removeAttribute('data-idle');
      clearTimeout(timer);
    }
    if(!host.hasAttribute('data-shorts')) host.setAttribute('data-shorts','');
    watchBar(full ? video?.closest('.html5-video-player, #movie_player, #shorts-player') || null : null);
    if(full){
      if(host.parentNode!==full){
        full.append(host);
        host.style.cssText='position:fixed!important;right:clamp(14px,4vw,76px);bottom:clamp(102px,15vh,180px);width:152px;z-index:2147483647';
        reveal();
      }
      return;
    }
    const title = mode === 'watch' && document.querySelector(
      'ytd-watch-metadata #title h1, ytd-watch-metadata h1, #above-the-fold #title h1, h1.title.ytd-video-primary-info-renderer, ytm-watch h1'
    );
    const rect = mode === 'shorts' && video?.getBoundingClientRect();
    if (!title && !rect?.width) {
      open(false);
      host.remove();
      return;
    }

    if (title) {
      if (host.parentNode !== title || title.lastChild !== host) {
        open(false);
        host.style.cssText = 'display:inline-block!important;width:152px;vertical-align:middle;margin-inline-start:9px;line-height:1';
        title.append(host);
      }
    } else {
      if (host.parentNode !== document.body) {
        open(false);
        document.body.append(host);
      }
      // Reserve the strip beside the video for YouTube's reaction buttons.
      const left = rect.right+244<=innerWidth ? rect.right+80 : rect.left>=190 ? rect.left-182 : Math.max(6,rect.left+10);
      const width = Math.min(152, innerWidth-left-12);
      const top = Math.max(64, Math.min(innerHeight-84, rect.top+rect.height*(left<rect.right && left>=rect.left ? .65 : .75)-30));
      host.style.cssText = 'position:fixed!important;z-index:2000;left:'+left+'px;top:'+top+'px;width:'+width+'px';
    }
  }
  document.addEventListener('pointerdown', e => {
    if (!e.composedPath().includes(host)) open(false);
  }, true);
  function paint() {
    const rate = rates[mode];
    toggle.textContent = get('strong').textContent = rate + '×';
    get('b').textContent = ko ? (mode === 'shorts' ? '쇼츠 재생 속도' : '영상 재생 속도') : (mode === 'shorts' ? 'Shorts speed' : 'Video speed');
    quick.value = slider.value = rate;
    quick.style.setProperty('--fill', ((rate-.25)/3.75*100)+'%');
    quick.setAttribute("aria-valuetext",rate+(ko?'배속':'×'));
    for (const btn of get('nav').children)
      btn.setAttribute('aria-pressed', String(+btn.value === rate));
  }
  function apply() {
    if (video && mode && video.playbackRate !== rates[mode])
      video.playbackRate = rates[mode];
  }
  function choose(value) {
    if(!chrome.runtime?.id) return;
    if (!mode) return;
    rates[mode] = Math.max(.25, Math.min(4, value));
    paint();
    apply();
    chrome.storage.local.set({[mode]:rates[mode]});
  }
  quick.oninput = () => choose(+quick.value);
  slider.oninput = () => choose(+slider.value);
  for (const n of [.5,1,1.5,2,2.5,3,3.5,4]) {
    const btn = document.createElement('button');
    btn.textContent = n + '×';
    btn.value = n;
    btn.onclick = () => choose(n);
    get('nav').append(btn);
  }
  function sync() {
    if(!chrome.runtime?.id) return;
    const path = location.pathname;
    const next = path.startsWith('/shorts/') ? 'shorts' : path === '/watch' ? 'watch' : '';
    const id = next === 'watch' ? new URLSearchParams(location.search).get('v') : next ? path.split('/')[2] : '';
    if (id && (mode !== next || currentId !== id) && policy[next+'Reset']) {
      rates[next] = 1;
      chrome.storage.local.set({[next]:1});
    }
    if (mode !== next || currentId !== id) {

      currentId = id;
      mode = next;
      open(false);
      if (mode) paint();
    }
    if (!mode) {
      video = null;
      host.remove();
      return;
    }
    video = mode === 'watch' ? document.querySelector('#movie_player video.html5-main-video, ytd-watch-flexy video, ytm-watch video') :
      document.querySelector('ytd-reel-video-renderer[is-active] video, ytm-reel-item-renderer[is-active] video') ||
      [...document.querySelectorAll('video')].map(v=>{
        const r=v.getBoundingClientRect();
        return {v,area:Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))*Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))};
      }).filter(x=>x.area).sort((a,b)=>b.area-a.area)[0]?.v;
    apply();
    placeControl();
  }
  window.addEventListener('keydown', e => {
    if (!mode || !chrome.runtime?.id) return;
    if(e.key==='Escape' && panel.matches(':popover-open')) {open(false);return;}
    if(e.composedPath().includes(host) && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key) && !e.altKey) {e.stopPropagation();return;}
    if (e.ctrlKey || e.metaKey || e.isComposing ||
        e.composedPath().some(el => el.isContentEditable ||
          el.matches?.('input,textarea,select,[role="textbox"]'))) return;
    const shift = e.shiftKey && !e.altKey;
    const alt = e.altKey && !e.shiftKey;
    const up = (shift && (e.code === 'Period' || e.key === '>')) || (alt && e.code === 'ArrowUp');
    const down = (shift && (e.code === 'Comma' || e.key === '<')) || (alt && e.code === 'ArrowDown');
    if (!up && !down && !(alt && e.code === 'Digit0')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    choose(up || down ? rates[mode] + (up ? .25 : -.25) : 1);
  }, true);
  chrome.storage.local.onChanged.addListener(changes => {
    for (const k of Object.keys(policy))
      if (changes[k]) policy[k] = changes[k].newValue === true;
    for (const key of Object.keys(rates))
      if (changes[key]) rates[key] = changes[key].newValue ?? 1;
    if (mode) { paint(); apply(); }
  });
  chrome.storage.local.get({...rates,...policy}).then(({watchReset,shortsReset,...saved}) => {
    translate();
    Object.assign(policy,{watchReset,shortsReset});
    Object.assign(rates, saved);
    for (const event of ['yt-navigate-finish','fullscreenchange','loadedmetadata','playing'])
      document.addEventListener(event, sync, true);
    sync();
    const loop=setInterval(()=>{if(!chrome.runtime?.id){clearInterval(loop);barObserver.disconnect();host.remove();return;}sync();},500);
  });
})();

