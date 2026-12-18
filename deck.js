const $ = selector => document.querySelector(selector);
const pages = Array.from(document.querySelectorAll('main section'));
const nav = $('nav'), menu = $('#overview');
const two = n => String(n).padStart(2,'0');
let current, hideTimer, start;
function fit(){
  $('#deck').style.setProperty('--scale',Math.min(innerWidth/1600,innerHeight/900));
}
addEventListener('resize',fit);
fit();
function showControls(){
  nav.classList.add('show');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(()=>nav.classList.remove('show'),2100);
}
function show(index){
  if(menu.open) menu.close();
  current = Math.max(0, Math.min(pages.length-1, index));
  pages.forEach((s,i)=>{
    s.classList.toggle('active',i===current);
    menu.querySelectorAll('button')[i].toggleAttribute('aria-current',i===current);
  });
  const num = current+1;
  $('#prev').disabled = current===0;
  $('#next').disabled = num===pages.length;
  $('#counter').textContent = two(num)+' / '+pages.length;
  $('#status').textContent = 'Slide '+num+' of '+pages.length+'. '+pages[current].dataset.title;
  if(location.hash!=='#'+num && (num>1 || location.hash)){
    try {history.replaceState(null,'','#'+num)} catch {location.hash=num}
  }
  window.updateNotes?.(current);
}
pages.forEach((s,i)=>{
  s.setAttribute('aria-label',(i+1)+' of '+pages.length+'. '+s.dataset.title);
  if(i) s.insertAdjacentHTML('beforeend','<div class="folio" aria-hidden="true">'+two(i+1)+'<b> / '+pages.length+'</b></div>');
  const button = document.createElement('button');
  button.innerHTML = '<b>'+two(i+1)+'</b>'+s.dataset.title;
  button.onclick = ()=>show(i);
  menu.firstElementChild.append(button);
});
function readHash(){show((parseInt(location.hash.slice(1),10)||1)-1)}
addEventListener('hashchange',readHash);
readHash();
function overview(){
  if(menu.open) return menu.close();
  menu.showModal();
  menu.querySelector('[aria-current]').focus();
}
function fullscreen(){
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(showControls);
}
if(!document.fullscreenEnabled) $('#full').hidden=true;
$('#prev').onclick=()=>show(current-1);
$('#next').onclick=()=>show(current+1);
$('#counter').onclick=overview;
$('#full').onclick=fullscreen;
menu.onclick=e=>{if(e.target===menu) menu.close()};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey) return;
  const key=e.key.toLowerCase();
  if(key==='o')return overview();
  if(menu.open) return;
  if(key==='f')return fullscreen();
  if(e.target.tagName==='BUTTON' && [' ','enter'].includes(key) && e.target.matches(':focus-visible'))return;
  if(['arrowright','arrowdown','pagedown',' ','enter'].includes(key))show(current+1);
  else if(['arrowleft','arrowup','pageup','backspace'].includes(key))show(current-1);
  else if(key==='home')show(0);
  else if(key==='end')show(pages.length-1);
  else return;
  e.preventDefault();
});
addEventListener('pointermove',showControls);
nav.addEventListener('pointerup',e=>{e.target.blur();showControls()});
$('#deck').addEventListener('pointerdown',e=>{if(e.isPrimary && !e.target.closest('a') && e.button===0)start=[e.clientX,e.clientY]});
$('#deck').addEventListener('pointercancel',()=>start=null);
$('#deck').addEventListener('pointerup',e=>{
  if(!start||!e.isPrimary)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];
  start=null;
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy))show(current-Math.sign(dx));
  else if(Math.abs(dx)+Math.abs(dy)<10 && !getSelection().toString()){
    if(e.clientY>innerHeight-65)showControls();
    else show(current+(e.clientX<innerWidth*.22?-1:1));
  }
});
showControls();

