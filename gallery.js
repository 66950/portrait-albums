const albums = [
  {id:'gingham', title:'粉色格纹', subtitle:'粉格子与夏日自拍', cover:4},
  {id:'iris', title:'紫鸢尾', subtitle:'发间的一朵紫鸢尾', cover:1},
  {id:'train', title:'列车上的花', subtitle:'粉色旗袍与窗外的风景', cover:1}
];
const grids = [
  [[0,0,1],[1,0,1],[2,0,1],[0,1,2],[2,1,1],[2,2,1],[0,3,1],[1,3,1],[2,3,1],[0,4,1],[0,5,1],[1,4,2]],
  [[0,0,2],[2,0,1],[2,1,1],[0,2,1],[1,2,1],[2,2,1],[0,3,1],[0,4,1],[1,3,2],[0,5,1],[1,5,1],[2,5,1]]
];
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const nav = document.querySelector('nav');
const dialog = $('light');
const modes = ['album','collage'];
const photos = Array.from({length:12}, (_,i)=>pad(i+1));
let current, selected;
nav.innerHTML = albums.map((a,i)=>`<a href="#${a.id}"><img src="thumbs/${a.id}-${pad(a.cover)}.webp" alt=""><span>${a.title}</span><small>${pad(i+1)}</small></a>`).join('');
function render(i) {
  current = i;
  const a = albums[i];
  $('volume').textContent = 'VOL. '+pad(i+1);
  $('title').textContent = a.title;
  $('subtitle').textContent = a.subtitle;
  document.title = a.title+' · 花间集 AI 人像相册';
  Array.from(nav.children).forEach((item,j)=>item.setAttribute('aria-current', i===j?'page':'false'));
  const grid = grids[i===0?0:1];
  $('photos').innerHTML = grid.map(([x,y,size],j)=>{
    const key = photos[j];
    return `<button data-mode="${key}" style="grid-area:${y+1}/${x+1}/span ${size}/span ${size}"><img src="thumbs/${a.id}-${key}.webp" alt="${a.title} 第 ${j+1} 张" loading="${j<6?'eager':'lazy'}"></button>`;
  }).join('');
  $('nextAlbum').innerHTML = '下一组 · '+albums[(i+1)%3].title+'<svg><use href="#arrow"/></svg>';
  window.scrollTo(0,0);
}
function route() {
  const [id,key] = location.hash.slice(1).split('/');
  const i = Math.max(0,albums.findIndex(a=>a.id===id));
  if(i!==current) render(i);
  if(![...photos,...modes].includes(key)){
    if(dialog.open) dialog.close();
    return;
  }
  selected = key;
  const a = albums[i], file = 'originals/'+a.id+'-'+key+'.png';
  const label = key==='album'?'相册版':key==='collage'?'纯拼图':key+' / 12';
  $('caption').textContent = a.title+'  ·  '+label;
  $('focus').alt = $('caption').textContent;
  $('save').href = $('focus').src = file;
  if(!dialog.open) dialog.showModal();
}
function closeView(){
  if(history.state?.photo) history.back();
  else {
    history.replaceState(null,'','#'+albums[current].id);
    route();
  }
}
function move(step){
  const keys = modes.includes(selected)?modes:photos;
  const key = keys[(keys.indexOf(selected)+keys.length+step)%keys.length];
  history.replaceState(history.state,'','#'+albums[current].id+'/'+key);
  route();
}
window.addEventListener('hashchange',route);
$('nextAlbum').onclick = ()=>location.hash = albums[(current+1)%3].id;
document.querySelector('main').onclick = e=>{
  const button = e.target.closest('[data-mode]');
  if(!button) return;
  history.pushState({photo:true},'','#'+albums[current].id+'/'+button.dataset.mode);
  route();
};
$('close').onclick = closeView;
dialog.oncancel = e=>{e.preventDefault(); closeView()};
dialog.onclick = e=>{if(e.target.classList.contains('stage'))closeView()};
$('prev').onclick = ()=>move(-1);
$('next').onclick = ()=>move(1);
dialog.onkeydown = e=>{
  if(e.key==='ArrowRight') move(1);
  if(e.key==='ArrowLeft') move(-1);
};
let start;
dialog.ontouchstart = e=>start = e.touches.length===1 ? e.touches[0] : null;
dialog.ontouchend = e=>{
  if(!start) return;
  const dx = e.changedTouches[0].clientX-start.clientX;
  const dy = e.changedTouches[0].clientY-start.clientY;
  start = null;
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx<0?1:-1);
};
let timer;
$('copy').onclick = async ()=>{
  const url = new URL('#'+albums[current].id,location.href).href;
  try{
    await navigator.clipboard.writeText(url);
    $('toast').textContent = '已复制「'+albums[current].title+'」的分享链接';
    clearTimeout(timer);
    timer = setTimeout(()=>$('toast').textContent='',2200);
  }catch {prompt('请复制相册链接',url)}
};
route();
