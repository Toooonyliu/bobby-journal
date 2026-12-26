'use strict';
const $=q=>document.querySelector(q), desk=$('#desk'), book=$('#book'), band=$('#concertina');
const drawer=$('#drawer'), inside=$('#inside'), viewer=$('#viewer'), rail=$('.rail input'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const outlines=Object.entries(silhouettes).map(([id,d])=>`<clipPath id="subject-${id}" clipPathUnits="objectBoundingBox"><path clip-rule="evenodd" d="${d}"/></clipPath>`).join('');
$('body > svg defs').insertAdjacentHTML('beforeend',outlines);
const cutDefs=Object.entries(paperCuts).map(([name,[width,height,d]])=>
 `<clipPath id="cut-${name}" clipPathUnits="objectBoundingBox"><path clip-rule="evenodd" transform="scale(${1/width} ${1/height})" d="${d}"/></clipPath>`).join('');
$('body > svg defs').insertAdjacentHTML('beforeend',cutDefs);
const cover=$('#cover');
cover.innerHTML=coverDesign();
const backCover=$('#backCover');
let closed=true,ended=false;
const alternates={57:[58],53:[28],51:[50],city:[29],30:[39],portrait:[42],statue:['banners','metro','taxi'],plaza:['spire'],u32:[56],11:[12,13],7:['wall'],u04:[47],35:[43],u16:['church']};
const album=[], folds=bookPages.map(({chapter,html,bg},i)=>{
 // Template content is inert. Photos load only when a leaf enters the reading window.
 const f=document.createElement('template').content.ownerDocument.createElement('section');
 f.className='fold'+(i%2?'':' even');
 f.dataset.index=i;
 f.setAttribute('aria-label',(bookPages[i].cn||chapters[chapter].cn)+' · '+(i+1));
 f.innerHTML=`<div class="page" style="--paper:${bg}">${html}</div>`;
 for(const btn of f.querySelectorAll('[data-media]')){
   const id=btn.dataset.media;
   if(!album.some(o=>o.id===id)){
      album.push({id,chapter,page:i});
      for(const n of series[id]||alternates[id]||[])album.push({id:String(n),chapter,page:i});
   }
 }
 return f;
});
const total=folds.length,windowLeaf=bookPages.findIndex(p=>p.html.includes('class="portal"'));
let vertical=false,night=false,n=2,w=0,at=0,target=0,raf=0,drag=null,manualSingle=null,suppress=0,timer=0,running=false;
let flat=false;
let selectedLeaf=0;
const last=()=>total-n;
const tab=(btn,name,id)=>{btn.title=name;btn.setAttribute('aria-label',name);btn.querySelector('use').setAttribute('href','#'+id)};
function status(){
 const chap=chapters[Math.floor(target/2)];
 const current=bookPages[target],right=bookPages[target+1];
 const names=[chap.en,right?.en].filter(Boolean);
 $('#status span').textContent=closed||ended?'Bobby in Transit':n===1?(current.en||chap.en):[...new Set(names)].join(' · ');
 $('#status small').textContent=chap.year;
 const now=closed?0:target/n+1;
 rail.min=0;
 rail.max=total/n;rail.value=now;
 rail.setAttribute('aria-valuetext',closed?'封面':ended?'封底':(current.cn||chap.cn)+' · '+now+' / '+rail.max);
 $('#now').textContent=num(now);
 $('#total').textContent=num(total/n);
 $('footer .prev').disabled=closed;
 $('footer .next').disabled=ended;
 tab($('footer .prev'),ended?'翻开生日页':target===0?'合上手账':'上一页','chev');
 tab($('footer .next'),closed?'翻开手账':target===last()?'合上封底':'下一页','chev');
 tab($('#layout'),n===1?'展开双页':'收成单页',n===1?'leaves':'one');
}
// The bound reader keeps nearby leaves ready for the next concertina fold.
function paint(p){
 at=p;
 const start=Math.floor(p/n)*n, t=(p-start)/n;
 for(let i=0;i<total;i++){
   const f=folds[i], k=i-start;
   if(k < -n || k>=3*n){if(f.parentNode)f.remove();continue}
   if(!f.parentNode){
     for(const image of f.querySelectorAll('img')){
       image.loading='eager';
       image.fetchPriority=k>=0&&k<n?'auto':'low';
     }
     band.append(f);
   }
   const side=k%n, turning=n===2?(k===1||k===2):k===0;
   const angle=n===1?-92*t:k===2?180*(1-t):-180*t;
   const visible=k>=0&&k<2*n&&(k<n||t>0)&&(!turning||Math.abs(angle)<90);
   f.style.visibility=visible?'visible':'hidden';
   f.inert=!visible||t!==0;
   if(!visible)continue;
   f.style.transformOrigin=n===2&&!side?'right center':'left center';
   f.style.transform='translateX('+(side*w)+'px) rotateY('+(turning?angle:0)+'deg)';
   f.style.zIndex=turning?'4':'1';
   f.style.setProperty('--shade',Math.sin(Math.PI*t)*(turning?.18:.08));
   if(i===windowLeaf)f.querySelector('.sunny').style.clipPath=night?'inset(0 0 0 100%)':'inset(0)';
 }
 window.bendPaper({band,folds,start,t,n,w});
 $('.rail').style.setProperty('--p',(closed?0:100*(p+n)/total)+'%');
}
// Unfold the very same leaves into one native scroll surface. Each paper crease
// is a possible resting point, but a single flick can travel many pages.
function renderStrip(){
 if(band.childElementCount!==total){
   window.bendPaper({t:0});
   for(const [i,f] of folds.entries()){
     f.removeAttribute('style');
     f.inert=false;
     for(const image of f.querySelectorAll('img')){
       image.loading=Math.abs(i-target)<2?'eager':'lazy';
       image.fetchPriority='auto';
     }
   }
   band.replaceChildren(...folds);
 }
 book.scrollLeft=target*w;
 at=target;
 $('.rail').style.setProperty('--p',100*(target+1)/total+'%');
}
book.addEventListener('scroll',()=>{
 if(!flat||!w)return;
 const page=clamp(book.scrollLeft/w,0,last());
 at=page;
 $('.rail').style.setProperty('--p',100*(page+1)/total+'%');
 if(target!==Math.round(page)){
    selectedLeaf=target=Math.round(page);
    status();
 }
},{passive:true});
function unfold(open,animate=true){
 if(open===flat)return;
 stop();
 for(const el of [cover,backCover,band,book])el.getAnimations().forEach(a=>a.cancel());
 if(open){
    if(closed)setCover(false,false);
    if(ended)setBack(false,false);
    target=selectedLeaf;
 }else{
    book.scrollLeft=0;
    band.replaceChildren();
 }
 flat=open;
 desk.classList.toggle('flat',flat);
 const toggle=$('#flat');
 tab(toggle,flat?'收回平铺，逐页翻阅':'平铺全册，左右滑动',flat?'turn':'fan');
 toggle.querySelector('span').textContent=flat?'翻页':'平铺';
 toggle.setAttribute('aria-pressed',String(flat));
 fit();
 if(animate&&!reduced.matches){
   book.animate([{clipPath:'inset(-10% 27%)',opacity:.75},{clipPath:'inset(-10% -8%)',opacity:1}],
     {duration:440,easing:'cubic-bezier(.16,.72,.29,1)'});
 }
}
$('#flat').onclick=()=>unfold(!flat);
function fit(){
 cancelAnimationFrame(raf);raf=0;drag=null;desk.classList.remove('drag');
 cover.style.transform=backCover.style.transform='';
 const rect=desk.getBoundingClientRect(), portrait=matchMedia('(max-aspect-ratio:21/20)').matches;
 n=flat||(manualSingle??(portrait&&rect.width<=740))?1:2;
 book.classList.toggle('single',n===1);
 const base=flat?(portrait?.875:.395):n===2?.456:portrait?.92:.59;
 w=Math.max(1,Math.floor(Math.min(rect.height*(flat?.90:.932)/1.42,rect.width*base)));
 desk.style.setProperty('--cw',Math.floor(Math.min(rect.height*.932/1.42,rect.width*.845))+'px');
 vertical=portrait;
 desk.classList.toggle('vertical',vertical&&n===1);
 book.style.setProperty('--w',w+'px');
 book.style.setProperty('--n',n);
 target=clamp(Math.floor(selectedLeaf/n)*n,0,last());
 status();
 if(flat)renderStrip();
 else paint(target);
}
// Both hard covers pivot about the spine. The back board opens to the left.
function setCover(shut,animate=true){
 if(ended)setBack(false,false);
 if(closed===shut)return;
 if(shut){unfold(false,false);target=0;selectedLeaf=0}
 closed=shut;
 turnBoard(cover,'closed',shut,animate);
}
function setBack(shut,animate=true){
 if(ended===shut)return;
 if(shut)unfold(false,false);
 ended=shut;
 if(shut){stop();target=last();selectedLeaf=total-1}
 turnBoard(backCover,'ended',shut,animate);
}
function turnBoard(board,side,shut,animate){
 for(const el of [book,cover,backCover,band])el.getAnimations().forEach(a=>a.cancel());
 const tail=side==='ended', sign=tail?-1:1;
 desk.classList.toggle(side,shut);
 book.inert=shut;board.inert=!shut;
 fit();
 if(!animate||reduced.matches)return;
 const scale=w/board.offsetWidth;
 const opts={duration:780,easing:'cubic-bezier(.32,.02,.24,1)',direction:shut?'reverse':'normal'};
 const change=(turn,zoom,travel)=>'translate('+(-50+sign*travel)+'%,-50%) perspective(1400px) rotateY('+(turn*sign)+'deg) scale('+zoom+')';
 const shift=n===1?(1-scale)*50:50;
 board.animate([
  {visibility:'visible',transform:change(0,1,0),opacity:1},
  {visibility:'visible',transform:change(-86,scale,shift*.97),opacity:1,offset:.50},
  {visibility:'visible',transform:change(-92,scale,shift),opacity:0,offset:.54},
  {visibility:'hidden',transform:change(-180,scale,shift),opacity:0}
 ],opts);
 const slice=n===1?'inset(-10% -5%)':tail?'inset(-10% 50% -10% -5%)':'inset(-10% -5% -10% 50%)';
 book.animate([
  {visibility:'visible',opacity:0,clipPath:slice},
  {visibility:'visible',opacity:1,clipPath:slice,offset:.49},
  {visibility:'visible',opacity:1,clipPath:'inset(-10% -7% -10% -7%)'}
 ],opts);
}
function settle(goal,instant=false){
 goal=clamp(Math.round(goal/n)*n,0,last());
 cancelAnimationFrame(raf);
 const start=at, delta=goal-start;
 if(flat){
   const smooth=!instant&&!reduced.matches&&Math.abs(delta)<2.5;
   book.scrollTo({left:goal*w,behavior:smooth?'smooth':'instant'});
   if(!smooth){
      selectedLeaf=target=at=goal;
      status();
      $('.rail').style.setProperty('--p',100*(target+1)/total+'%');
   }
   return;
 }
 if(goal!==target)selectedLeaf=goal;
 target=goal;
 status();
 const jump=Math.abs(delta)>n+0.01;
 if(jump||instant||reduced.matches||Math.abs(delta)<.001){
    paint(goal);raf=0;
    if(jump&&!instant&&!reduced.matches)band.animate([{opacity:.62},{opacity:1}],{duration:245});
    return;
 }
 const t0=performance.now(),ms=clamp(640*Math.sqrt(Math.abs(delta)/n),170,670);
 function frame(t){
  const u=clamp((t-t0)/ms,0,1);
  paint(start+delta*(.5-.5*Math.cos(u*Math.PI)));
  if(u<1)raf=requestAnimationFrame(frame);
  else{raf=0;paint(goal)}
 }
 raf=requestAnimationFrame(frame);
}
function stop(){
 running=false;clearTimeout(timer);timer=0;
 tab($('#auto'),'自动播放','play');
 $('#auto span').textContent='自动播放';
}
function schedule(){
 clearTimeout(timer);
 timer=setTimeout(()=>{
   if(!running)return;
   if(target===last())return setBack(true);
   settle(target+n);schedule();
 },5600);
}
$('#auto').onclick=()=>{
 if(running){stop();return}
 if(ended)setCover(true,false);
 if(closed)setCover(false);
 running=true;
 tab($('#auto'),'暂停播放','pause');$('#auto span').textContent='暂停播放';
 schedule();
};
function step(by){
 stop();
 if(closed){if(by>0)setCover(false);return}
 if(ended){if(by<0)setBack(false);return}
 if(target===last()&&by>0){setBack(true);return}
 if(!target&&by<0){setCover(true);return}
 settle(target+by*n);
}
$('footer .next').onclick=()=>step(1);
$('footer .prev').onclick=()=>step(-1);
rail.oninput=()=>{
 stop();const v=+rail.value;
 if(!v)return setCover(true,false);
 setCover(false,false);settle((v-1)*n,true);
};
$('#layout').onclick=()=>{
 stop();
 const prevWidth=w,prevCenter=book.getBoundingClientRect().y+book.offsetHeight/2;
 manualSingle=n===2;
 if(manualSingle)target=selectedLeaf;
 else selectedLeaf=target;
 const right=target%2;fit();
 if(!reduced.matches){
   const shift=(n===1?(right?1:-1):right?-1:1)*prevWidth*.5;
   const offset=prevCenter-(book.getBoundingClientRect().y+book.offsetHeight/2);
   book.animate([{translate:shift+'px '+offset+'px',transform:'translate(-50%,-50%) scale('+prevWidth/w+')'},{translate:'0px 0',transform:'translate(-50%,-50%) scale(1)'}],{duration:420,easing:'ease-out'});
   if(n===2)band.animate([{clipPath:right?'inset(-10% -35% -10% 50%)':'inset(-10% 50% -10% -35%)'},{clipPath:'inset(-10% -35% -10% -35%)'}],{duration:420,easing:'ease-out'});
 }
};
if(!document.fullscreenEnabled)$('#full').style.display='none';
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('#full').style.display='none'}
};
document.addEventListener('fullscreenchange',()=>tab($('#full'),document.fullscreenElement?'退出全屏':'全屏',document.fullscreenElement?'shrink':'expand'));
window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
desk.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 stop();suppress=0;
 if(flat&&e.pointerType!=='mouse')return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:at,base:target,left:book.scrollLeft,down:performance.now(),moved:false};
});
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved){
   drag.axisY=!flat&&vertical&&Math.abs(dy)>Math.abs(dx);
   if(Math.abs(drag.axisY?dy:dx)<6)return;
   cancelAnimationFrame(raf);raf=0;drag.moved=true;drag.initial=at;
   desk.setPointerCapture(e.pointerId);desk.classList.add('drag');
 }
 if(flat){book.scrollLeft=drag.left-dx;return}
 const shift=-(drag.axisY?dy:dx)/(w*(n===2?1.25:.93))*n;
 if(closed||ended){
   const sign=ended?-1:1;
   const lean=clamp(sign*shift/n,0,1)*sign;
   if(!reduced.matches)(ended?backCover:cover).style.transform='translate(-50%,-50%) perspective(1400px) rotateY('+(-26*lean)+'deg)';
   return;
 }
 paint(clamp(drag.initial+shift,Math.max(0,drag.base-n),Math.min(last(),drag.base+n)));
});
function release(e,cancel=false){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;
 if(!d.moved)return;
 desk.classList.remove('drag');suppress=performance.now()+280;
 if(flat)return;
 const delta=d.axisY?d.y-e.clientY:d.x-e.clientX, elapsed=performance.now()-d.down;
 const advance=!cancel&&(Math.abs(delta)>w*.16||(Math.abs(delta)>16&&elapsed<330));
 if(closed){cover.style.transform='';if(advance&&delta>0)setCover(false);return}
 if(ended){backCover.style.transform='';if(advance&&delta<0)setBack(false);return}
 if(d.base===last()&&advance&&delta>0){setBack(true);return}
 if(d.base===0&&advance&&delta<0){setCover(true);return}
 settle(d.base+(advance?Math.sign(delta)*n:0));
}
window.addEventListener('pointerup',e=>release(e));
window.addEventListener('pointercancel',e=>release(e,true));
let scrollAmount=0,lastWheel=0,scrollTimer=0;
desk.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 if(flat){
   stop();
   if(Math.abs(e.deltaX)<Math.abs(e.deltaY)||!book.contains(e.target)){
     e.preventDefault();
     const amount=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
     book.scrollLeft+=amount*(e.deltaMode===1?18:e.deltaMode===2?w:1);
   }
   return;
 }
 if(Math.abs(e.deltaX)<Math.abs(e.deltaY))return;
 e.preventDefault();
 clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrollAmount=0;lastWheel=0},210);
 if(lastWheel)return;
 scrollAmount+=e.deltaX;
 if(Math.abs(scrollAmount)>42){step(Math.sign(scrollAmount));lastWheel=1}
},{passive:false});
desk.addEventListener('click',e=>{
 if(performance.now()<suppress&&e.detail)return;
 if(closed){setCover(false);return}
 if(ended){setBack(false);return}
 const button=e.target.closest('button');
 const fold=e.target.closest('.fold');
 // A narrow paper margin remains available even on full-bleed photographs.
 const bounds=book.getBoundingClientRect(),margin=Math.min(21,w*.069);
 if(!flat&&e.detail&&fold&&!button?.dataset.stop){
   if(e.clientX<bounds.left+margin)return step(-1);
   if(e.clientX>bounds.right-margin)return step(1);
 }
 
 if(button){
   const {media,action,stub}=button.dataset;
   if(button.dataset.stop)return goStop(button.dataset.stop);
   if(media!=null)return show(media);
   if(stub)return show(null,stub);
   if(action==='atlas')return atlas();
   if(action==='light'){
      night=!night;
      button.setAttribute('aria-pressed',String(night));
      button.setAttribute('aria-label',night?'切换到白天':'切换到黄昏');
      button.innerHTML=lightIcon(night);
      button.parentElement.querySelector('.little').textContent=night?'東山':'八坂の塔';
      button.parentElement.querySelector('.portal').setAttribute('aria-label',night?'放大黄昏照片':'展开八坂塔的全景');
      button.parentElement.querySelector('.sunny').style.clipPath=night?'inset(0 0 0 100%)':'inset(0)';
      return;
   }
   if(action==='unfold')return (night&&button.classList.contains('portal'))?show('29'):goPage(windowLeaf+1);
 }
 if(!flat&&(fold||e.clientX<bounds.left||e.clientX>bounds.right))step(e.clientX<innerWidth/2?-1:1);
});
function present(html){
 stop();inside.innerHTML=html;
 if(!drawer.open)drawer.showModal();
 inside.scrollTop=0;$('#drawer .close').focus({preventScroll:true});
}
function goPage(page){
 stop();if(drawer.open)drawer.close();
 setCover(false,page===0);
 settle(Math.floor(page/n)*n);
 selectedLeaf=page;
}
function goStop(key){goPage(stops().find(c=>c.en===key).first)}
function contents(){
 const entries=stops();
 const previews=chapters.map(({first},i)=>{
   const labels=entries.filter(c=>c.first===first||c.first===first+1);
   const active=first===Math.floor(target/2)*2;
   const links=labels.map(c=>{
     const current=active&&(n===2||labels.length===1||target===c.first);
     return `<button data-page="${c.first}" aria-current="${current}"><small>${num(c.first+1)}</small>${c.cn}</button>`;
   }).join('');
   return `<div class="proof${active?' here':''}"><img src="folio/proofs/${num(i+1)}.webp" alt="" data-spread="${first}">${links}</div>`;
 }).join('');
 present('<h2>In Transit <span>手账目录</span></h2><div class="proofs">'+previews+'</div>');
 const here=inside.querySelector('.here'), grid=here.parentElement;
 const y=here.getBoundingClientRect().top-grid.getBoundingClientRect().top;
 if(y+here.offsetHeight>grid.clientHeight)grid.scrollTop=y-grid.clientHeight/3;
}
function atlas(year=''){
 const points=stops().filter(c=>c.first&&c.en!=='Bobby'&&(!year||c.year.includes(year)));
 present(`<h2>Pacific <span>旅程航图</span></h2><div class="years">${['','2022','2024','2025','2026'].map(y=>`<button aria-pressed="${year===y}" data-year="${y}">${y||'全部'}</button>`).join('')}</div>${atlasSheet()}
 <div class="destinations">${points.map(c=>`<button data-page="${c.first}">${c.cn} ↗</button>`).join('')}</div>`);
}
inside.onclick=e=>{
 if(e.target.dataset.spread!=null){
   const rect=e.target.getBoundingClientRect();
   return goPage(+e.target.dataset.spread+(e.clientX>rect.x+rect.width/2?1:0));
 }
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.hasAttribute('data-year'))atlas(btn.dataset.year);
 else if(btn.dataset.stop)goStop(btn.dataset.stop);
 else if(btn.dataset.page!=null)goPage(+btn.dataset.page);
};
$('#status').onclick=contents;
for(const d of [viewer,drawer]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
}
let cursor=0,stubMode=false;
function stopMovie(){
 const video=viewer.querySelector('video');
 if(!video)return;
 video.pause();
 video.removeAttribute('src');
 video.load();
}
function show(id,stub){
 stop();stopMovie();stubMode=!!stub;
 cursor=album.findIndex(o=>o.id===id);
 const frame=$('#viewer .exposure'), caption=$('#viewer figcaption span');
 $('#viewer figcaption small').textContent=stub?'':num(cursor+1)+' / '+album.length;
 const data=album[cursor];
 for(const btn of viewer.querySelectorAll('.prev,.next'))btn.hidden=stubMode;
 if(stub){
   frame.innerHTML=`<img class="loose" src="${stubFile(stub)}" alt="${stubNames[stub]}">`;
   caption.textContent=stubNames[stub];
 }else{
   caption.textContent=(['42','47','15','64','62','39','scarf','bay','pot','yogurt','canoe','u17','lunch','sofa','u32','u02','u18','u33','u05','r02a','r04a','r06b','r16b'].includes(id)?'In Transit':bookPages[data.page]?.en||chapters[data.chapter].en);
   frame.innerHTML=movie(id)?`<video controls playsinline poster="${src(id)}" src="book/clips/${id}.mp4"></video>`:img(id);
 }
 if(!viewer.open)viewer.showModal();
 // Play during the initiating gesture. Native controls remain available if
 // the browser requires a second tap (for example in low power mode).
 const video=frame.querySelector('video');
 if(video)video.play().catch(()=>{});
 if(!reduced.matches)$('#viewer .print-mat').animate([{opacity:.35,transform:'translateY(6px) rotate(-.8deg)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
}
function skip(delta){
 if(!stubMode)show(album[(cursor+delta+album.length)%album.length].id);
}
viewer.onclose=()=>{stopMovie();$('#viewer .exposure').replaceChildren()};
$('#viewer .next').onclick=()=>skip(1);
$('#viewer .prev').onclick=()=>skip(-1);
let touchX=0,ignoreClose=0;
$('#viewer figure').addEventListener('touchstart',e=>{touchX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
$('#viewer figure').addEventListener('touchend',e=>{
 if(touchX===null||e.target.tagName==='VIDEO')return;
 const d=touchX-e.changedTouches[0].clientX;
 if(Math.abs(d)>55){skip(Math.sign(d));ignoreClose=performance.now()+400}
},{passive:true});
$('#viewer figure').onclick=e=>{if(e.target.tagName!=='VIDEO'&&performance.now()>ignoreClose)viewer.close()};
document.addEventListener('keydown',e=>{
 if(drawer.open||e.altKey||e.metaKey||e.ctrlKey)return;
 const d=e.key==='ArrowRight'||(vertical&&e.key==='ArrowDown')?1:e.key==='ArrowLeft'||(vertical&&e.key==='ArrowUp')?-1:0;
 if(viewer.open){if(d&&e.target.tagName!=='VIDEO'){e.preventDefault();skip(d)}return}
 if(e.target===rail)return;
 if(d){e.preventDefault();step(d)}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();stop();if(e.key==='Home')setCover(true,target===0);else goPage(last());return}
 if((ended||closed)&&(e.code==='Space'||e.key==='Enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();if(ended)setBack(false);else setCover(false);return}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#auto').click()}
});
book.inert=true;
fit();
