// SPDX-License-Identifier: GPL-3.0-only
const defaultKo = (globalThis.chrome?.i18n?.getUILanguage?.() || navigator.language).startsWith('ko');
const state = {watch:1,shorts:1,watchReset:false,shortsReset:false};
let views = {};
function render(){
  const ko=defaultKo;
  document.title = chrome.i18n.getMessage('extName');
  document.querySelector('header').lastChild.textContent = document.title;
  document.documentElement.lang = ko?'ko':'en';
  document.querySelector('h1').textContent = ko?'영상과 쇼츠의 속도를 따로 설정하세요':'Set separate speeds for videos and Shorts';
  document.querySelector('p').textContent = ko?'새 영상이 시작될 때 적용할 속도를 각각 선택하세요.':'Choose how each new video starts.';
  document.querySelector('aside').innerHTML = ko?'<kbd>Shift ,</kbd> 느리게　<kbd>Shift .</kbd> 빠르게　<kbd>Alt 0</kbd> 1배속':'<kbd>Shift ,</kbd> Slower　<kbd>Shift .</kbd> Faster　<kbd>Alt 0</kbd> Reset';
  const link = document.querySelector('footer a');
  link.href = ko?'support.html':'support-en.html';
  link.textContent = ko?'☕ 개발자 응원하기':'☕ Support the developer';
  document.querySelector('#controls').replaceChildren();
for (const [key,label] of [['watch',ko?'일반 영상':'Videos'],['shorts',ko?'쇼츠':'Shorts']]) {
  const box = document.createElement('article');
  box.innerHTML = '<section><span></span><output></output><button class="reset" type="button"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 .7 6"/></svg></button></section><input type="range" min=".25" max="4" step=".25"><nav></nav>';
  box.querySelector('span').textContent = label;
  const slider = box.querySelector('input');
  slider.setAttribute('aria-label', label+(ko?' 재생 속도':' speed'));
  const pref = key+'Reset';
  const row = document.createElement('label');
  row.innerHTML = '새 영상 시작 시<select><option value="keep">마지막 속도 유지</option><option value="reset">항상 1배속</option></select>';
  if (!ko) row.innerHTML = 'New videos<select><option value="keep">Keep last speed</option><option value="reset">Start at 1×</option></select>';
  const select = row.querySelector('select');
  select.setAttribute('aria-label', label+(ko?' 시작 속도':' starting speed'));
  select.onchange = () => chrome.storage.local.set({[pref]:select.value==='reset'});
  views[pref] = reset => select.value = reset === true ? 'reset' : 'keep';
  box.append(row);
  const paint = value => {
    slider.value = value;
    box.querySelector('output').textContent = value+'×';
    for (const b of box.querySelectorAll('nav button'))
      b.setAttribute('aria-pressed',String(+b.value===value));
  };
  views[key] = paint;
  function save(value) {
    paint(value);
    chrome.storage.local.set({[key]:value});
  }
  const reset = box.querySelector('.reset');
  reset.title = label+(ko?' 1배속으로 초기화':' — reset to 1×');
  reset.setAttribute('aria-label',reset.title);
  reset.onclick = () => save(1);
  slider.oninput = () => save(+slider.value);
  for (const rate of [.5,1,1.5,2,2.5,3,3.5,4]) {
    const b = document.createElement('button');
    b.value = rate;
    b.textContent = rate+'×';
    b.onclick = () => save(rate);
    box.querySelector('nav').append(b);
  }
  document.querySelector('#controls').append(box);
}

  for(const key of Object.keys(views)) views[key](state[key]);
}
chrome.storage.local.onChanged.addListener(changes=>{
  for(const key of Object.keys(state)) if(changes[key]) {
    state[key]=changes[key].newValue ?? (key.endsWith('Reset')?false:1);
    views[key]?.(state[key]);
  }
});
chrome.storage.local.get(state).then(values=>{Object.assign(state,values);render()});
