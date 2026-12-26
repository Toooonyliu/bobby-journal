'use strict';
// One page has a permanent 100 × 142 coordinate system, also on small screens.
const bookPages=[], chapters=[], series={u01:['r01a'],r02b:['r02a'],r14c:['r14b'],r11a:['r11b','r12a'],r05d:['r05a'],r06a:['r06b'],r09a:['r15c'],u33:['food'],10:[9],32:[33,34],26:[25]};
const rust='#a9442b', blue='#23394d', moss='#315741', white='#f5eedf';
const num=n=>String(n).padStart(2,'0');
const pos=(x,y,w,r=0,h)=>`left:${x}cqw;top:${y}cqw;${w?'width:'+w+'cqw;':''}${h?'height:'+h+'cqw;':''}--r:${r}deg;`;
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const movie=n=>String(n).length===4&&/^\d+$/.test(n);
const kyotoFiles=new Set(['city','river','mirror','curtain','28','51','52','53']);
const travelFiles={"aloe":"webp","banners":"webp","bay":"webp","bridge":"webp","camera":"webp","cancel":"webp","canoe":"webp","cap":"webp","catPR":"webp","church":"webp","counter":"webp","crater":"webp","drone":"webp","eruption":"webp","food":"webp","gardenlight":"webp","glow":"webp","jungle":"webp","kayak":"webp","kyoto-garden":"webp","lane":"webp","lava":"webp","lit":"webp","lunch":"webp","meal":"webp","metro":"webp","mount":"webp","night":"webp","osaka":"webp","otaru":"webp","path":"webp","plaza":"webp","portrait":"webp","pot":"webp","rabbit":"webp","return":"webp","ridge":"webp","sand":"webp","scarf":"webp","shade":"webp","shore":"webp","sky":"webp","snow":"webp","sofa":"webp","spire":"webp","statue":"webp","steam":"webp","sun":"webp","taxi":"webp","tea":"webp","temple":"webp","toji":"webp","toya":"webp","view":"webp","wall":"webp","yogurt":"webp","yotei":"webp","zen":"webp"};
const originals={27:'glow',21:'sky',23:'lava',60:'jungle',61:'camera',63:'tea',ridge:'mount',eruption:'drone',zen:'sand',shade:'gardenlight'};
const src=n=>/^r[0-9]{2}[a-d]$/.test(n)?'folio/roll/'+n+'.webp':mementos.has(n)?'folio/mementos/'+n+'.webp':/^u\d{2}$/.test(n)?'folio/use/'+n+'.webp':String(n).startsWith('land-')?'folio/landmarks/'+n.slice(5)+'.webp':originals[n]?'folio/travel/'+originals[n]+'.webp':travelFiles[n]?'folio/travel/'+n+'.'+travelFiles[n]:kyotoFiles.has(String(n))?'folio/kyoto/'+n+'.webp':`book/${movie(n)?'clips':'photos'}/${n}.webp`;
const img=(id,attr='')=>`<img draggable="false" src="${src(id)}" alt="" ${attr}>`;
const page=(html,bg='#f8f2e2')=>({html,bg});
function spread(en,year,cn,photo,left,right){
  const chapter=chapters.length;
  chapters.push({en,year,cn,photo,first:bookPages.length});
  for(const leaf of [left,right]) bookPages.push({...leaf,chapter});
}
function note(x,y,t,r=0,size=2.45,col=blue,style='type'){
 return `<span class="${style}" style="${pos(x,y,0,r)}color:${col};font-size:${size}cqw">${t}</span>`;
}
const jot=(x,y,t,r=-4,size=6,col=blue)=>note(x,y,t,r,size,col,'jot');
const vnote=(x,y,t,col=rust)=>note(x,y,t,0,3.35,col,'little');
const tape=(x,y,w,r,bg='#ead198b0')=>`<i class="tape" style="${pos(x,y,w,r)}background:${bg}"></i>`;
function draw(name,x,y,w,r=0,extras=''){
 const group={p:'pacific',a:'atlantic',e:'east',n:'notes',l:'land'}, tile=Number(name[1]),big='ht'.includes(name[0]);
 const file=big?(name[0]==='h'?'horizons':'tracks'):'sketch-'+group[name[0]],cols=big?2:3;
 return `<span aria-hidden="true" class="sketch" style="${pos(x,y,w,r)}background-image:url(folio/${file}.webp);background-size:${cols*100}% 200%;background-position:${tile%cols*100/(cols-1)}% ${tile>=cols?100:0}%;${big?'aspect-ratio:1.5;':''}${extras}"></span>`;
}
const stubNames={kiyomizu:'清水寺',train:'Pineapple Express Train',copa:'CM 358 · PTY → GUA',gold:'Museo del Oro',car:'Liberty Walk · Sapporo',rope:'Mt. Hakodate',cat:'猫纸签'};
const stubFile=id=>id==='kiyomizu'?'kiyomizu-ticket.png':'folio/'+id+'.png';
function stub(id,x,y,w,r=0){
 return `<button class="scrap" data-stub="${id}" style="${pos(x,y,w,r)}" aria-label="查看纸片 · ${stubNames[id]}"><img alt="" src="${stubFile(id)}"></button>`;
}
const mark=(x,y,w,h,path,color=rust,lw=1)=>`<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="${pos(x,y,w)}color:${color};stroke-width:${lw}"><path d="${path}"/></svg>`;
// Uneven fibrous edges defined along the specified local landmarks of the original.
function rip(points,key){
 let seed=key*4109+785, ans=[];
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
 function segment(a,b){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(len<.37){ans.push(a[0].toFixed(2)+'% '+a[1].toFixed(2)+'%');return}
   const strength=Math.min(.95,len*.33)*rand();
   const mid=[a[0]+dx*.5+strength*dy/len,a[1]+dy*.5-strength*dx/len];
   segment(a,mid);segment(mid,b);
 }
 for(let i=1;i<points.length;i++)segment(points[i-1],points[i]);
 const end=points.at(-1);
 return 'polygon('+ans.join(',')+','+end[0]+'% '+end[1]+'%,101% 101%,-1% 101%)';
}
function pic(id,x,y,w,h,r=0,cl='print',at='50% 50%',style=''){
 const play=movie(id)?`<i class="video">${icon('play')}</i>`:'';
 return `<button class="pic ${cl}" style="${pos(x,y,w,r,h)}--at:${at};${style}" data-media="${id}" aria-label="${play?'播放短片':'放大照片'}${series[id]?'连拍':''} ${id}">${img(id)}${play}</button>`;
}
function edge(id,x,y,w,pts,foreground=true,extra=''){
 const cut=pic(id,x,y,w,null,0,'tear','50% 50%','--tear:'+rip(pts,Number(id))+';'+extra);
 return cut+(foreground?person(id,x,y,w,false):'');
}
function person(id,x,y,w,trim=true,r=0){
 return `<button class="person ${trim?'trim':''}" style="${pos(x,y,w,r)}" data-media="${id}" ${trim?'':'tabindex="-1"'} aria-label="放大人像 ${id}">${img(id,'style="clip-path:url(#subject-'+id+')"')}</button>`;
}

const under=(x,y,w,col=rust)=>mark(x,y,w,4,`M1 2Q${w*.4} .1 ${w-1} 1.3M2 3l${w*.72} -1.9`,col,.42);

// Each chapter is a spread. Right-hand destinations remain addressable on phones.
const art=(file,x,y,w,r=0)=>`<img class="drawing" alt="" src="folio/travel/${file}.webp" style="${pos(x,y,w,r)}">`;
const place=(name,x=8,y=8,size=8,col=blue)=>jot(x,y,name,-4,size,col);
const snap=(id,x,y,w,h,r=0,at='50% 50%')=>pic(id,x,y,w,h,r,'snapshot',at);
const split=(en,cn,photo)=>Object.assign(bookPages.at(-1),{en,cn,photo});
const stops=()=>bookPages.flatMap((leaf,i)=>{
 const c=chapters[leaf.chapter];
 if(i%2&&!leaf.en)return [];
 return [{en:leaf.en||c.en,cn:leaf.cn||c.cn,photo:leaf.photo||c.photo,year:c.year,first:i}];
});
// Printed ephemera and street-map papers. The maps are schematic artwork.
const paper=(cl,x,y,w,h,r=0)=>`<i class="paper ${cl}" aria-hidden="true" style="${pos(x,y,w,r,h)}"></i>`;
const washi=(cl,x,y,w,r)=>paper(cl,x,y,w,5.5,r);
const mapPaper=(name,x=0,y=0,w=100,h=142,r=0)=>`<i class="street-map" style="${pos(x,y,w,r,h)}background-image:url(folio/${name==="metro"?"bound/metro":"landmarks/map-"+name}.svg)"></i>`;
const plane=(x,y,w,r)=>`<img class="stamp" src="book/assets/airliner.svg" alt="" style="${pos(x,y,w,r)}">`;
const stamp=(file,x,y,w,r)=>`<img class="stamp" src="book/assets/stamp-${file}.svg" alt="" style="${pos(x,y,w,r)}">`;
const postmark=(x,y,w,r)=>`<svg class="mark" viewBox="0 0 80 36" style="${pos(x,y,w,r)}opacity:.67;color:#593521" aria-hidden="true"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="13"/><path d="M6 15h24M6 21h24M14 12l3-6 4 6M36 10q9 -4 20 0t22 0 M36 16q9 -4 20 0t22 0 M36 22q9 -4 20 0t22 0 M36 28q9 -4 20 0t22 0"/></svg>`;
const ticket=(x,y,w,r)=>`<i class="ticket" aria-hidden="true" style="${pos(x,y,w,r,w*.32)}"><b>Tokyo</b><img alt="" src="folio/travel/cancel.webp"></i>`;
const seal=(x,y,t,r)=>`<i class="seal" style="${pos(x,y,0,r)}">${t}</i>`;
const aperture=(id,name,shape,at='50% 50%')=>pic(id,13,6,81,128,0,'city-window',at,'--window:polygon('+shape+');')+
 `<span class="label" style="${pos(5,46)}">${name}</span>`;
// Original photos are only clipped on the page. Every cut links to its full frame.
const landmark=(name,x,y,w,r=0)=>`<img class="landmark" alt="" src="folio/landmarks/${name}.webp" style="${pos(x,y,w,r)}">`;
const cut=(id,x,y,w,angle=0,finish='')=>`<button class="person collage ${finish}" style="${pos(x,y,w,angle)}" data-media="${id}" aria-label="放大照片 ${id}">${img(id,'style="clip-path:url(#subject-'+id+')"')}</button>`;
const portrait=(id,x,y,w,zone)=>`<button class="paste" style="${pos(x,y,w)};--hit:inset(${zone})" data-media="${id}" aria-label="查看完整合影"><img alt="" src="folio/cuts/${id}.png"></button>`;
const torn=(id,x,y,w,h,line,angle=0,at='50% 50%')=>pic(id,x,y,w,h,angle,'tear',at,'--tear:'+rip(line,89)+';');
const memo=(id,x,y,w,h,r)=>pic(id,x,y,w,h,r,'print')+tape(x+w*.32,y-2.5,w*.33,r-4,'#e7d9b1a0');
const sticker=(id,x,y,w,r)=>draw(id,x,y,w,r,'mix-blend-mode:normal;filter:drop-shadow(0 -.45cqw #fff9e8) drop-shadow(.5cqw .34cqw #fff9e8) drop-shadow(-.5cqw .3cqw #fff9e8) drop-shadow(.3cqw .4cqw .35cqw #25150640)');
const blueHour=(x,y,w)=>cut(27,x,y,w,0,'night-photo')+
 `<span class="lift" aria-hidden="true" style="${pos(x,y,w)}">${img(27,'style="clip-path:url(#subject-27)"')}</span>`;

spread('In Transit','','旅程地图','map',
 page(atlasSheet(0)),page(atlasSheet(1)));
spread('San Diego','2022','圣地亚哥 · 日常','land-temple',
 page(paper('gridpaper',7,7,80,115,-2)+landmark('coronado',-8,5,114)+draw('p4',58,26,28,11)
 +torn(32,-6,38,98,111,[[0,23],[25,16],[45,19],[62,10],[75,16],[100,14]])
 +sticker('e5',63,100,32,13),'#edead9'),
 page(landmark('temple',-3,16,98)+place('San Diego',7,4,10)
 +cut(41,40,52,70,0,'trim'),'#f5ebd9'));

spread('San Diego','2022','圣地亚哥 · 海边',57,
 page(memo(30,7,10,64,49,-4)+draw('p1',62,29,38,5)+draw('h2',-19,43,137,-6)
 +cut(57,-6,58,115,0,'trim'),'#ececdb'),
 page(landmark('moon',-3,0,107)+blueHour(-115,14,230),'#112738'));
split('San Diego','圣地亚哥 · 荧光海',27);

spread('Graduation','JUN 2024','毕业',20,
 page(landmark('flecks',-3,4,105)+art('cap',36,2,35,10)
 +portrait(20,-8,-7,112,'25% 13% 0 16%'),'#f3e1bd'),
 page(draw('n2',63,2,35,5)+pic(35,6,13,67,51,-4)+tape(16,11,22,2)
 +draw('n4',13,52,29,-10)
 +torn(38,-2,65,104,78,[[0,19],[19,12],[42,16],[60,10],[83,7],[101,4]]),'#f6efdc'));
split('San Diego','圣地亚哥 · 饭桌',35);

spread('Crater Lake','JUL 2024','火山口湖','crater',
 page(place('Crater Lake',7,7,8)+draw('l3',45,5,48,4)+draw('h3',-17,18,135,-3)
 +cut('crater',-26,37,160,0,'rim'),'#e7ede9'),
 page(pic('kayak',0,0,100,142,0,'full-scene')+draw('p4',69,4,26,6,'mix-blend-mode:normal;filter:drop-shadow(0 .35cqw white)')));
split('Oregon','俄勒冈 · 划船','kayak');

spread('Portland','JUL 2024','波特兰 · 日本庭园','path',
 page(paper('gridpaper',32,20,60,110,3)+place('Portland',10,9,9,moss)+snap('path',8,25,70,106,-2)+draw('e3',62,1,38,21)
 +pic('shade',49,87,46,35,6)+tape(63,85,17,-6,'#f7f3dc96'),'#f6f0db'),
 page(landmark('garden',-4,10,109)+torn('zen',-2,60,104,83,[[0,14],[20,8],[44,17],[58,16],[72,14],[100,3]]),'#efeedc'));

spread('Oregon','JUL 2024','俄勒冈 · 山野','u19',
 page(paper('gridpaper',10,16,81,115,4)+pic('canoe',6,9,84,62,-4)+washi('plaid',21,7,26,-6)
 +pic('pot',10,78,46,55,4)+pic('yogurt',52,63,39,55,-5)+washi('spots',63,60,22,-3)+sticker('n2',60,113,28,2)),
 page(draw('l3',15,-2,74,-7)+torn('u19',-9,35,117,108,[[0,42],[9,36],[18,35],[31,30],[40,25],[47,21],[52,25],[59,31],[78,35],[89,31],[101,39]])
 +sticker('p1',61,94,39,6),'#f4efd9'));
spread('Colombia','DEC 2024','哥伦比亚','portrait',
 page(place('Colombia',8,7,10,rust)+landmark('hills',-9,19,118)
 +torn('sun',-17,56,164,88,[[0,37],[19,29],[37,22],[57,12],[78,16],[101,4]])
 +portrait('portrait',-51,29,171,'11% 38% 0 31%'),'#f7eacb'),
 page(pic('view',-3,1,106,53,-3,'tear','50% 50%','--tear:'+rip([[0,18],[30,6],[72,10],[100,0]],97))
 +pic('u06',2,55,43,34,-5,'print','62% 50%')+tape(9,53,13,7)+landmark('flags',-5,91,60,10)
 +'<button class="stone" data-media="statue" aria-label="放大雕像原照"><img src="folio/travel/雕像.png" alt="雕像剪贴"></button>','#e6e5d1'));

spread('Medellín','DEC 2024','麦德林','0194',
 page(paper('gridpaper',6,59,91,75,4)+draw('t0',-9,0,116,-3)+place('Medellín',8,10,8,moss)
 +pic('u07',7,55,83,55,3)+washi('striped',19,53,22,4)+pic('0194',35,99,58,34,-4)+tape(68,96,16,3)),
 page(place('Bogotá',9,7,9,rust)+draw('l3',49,1,45)+cut('plaza',-9,22,119,0,'trim')
 +pic('u08',29,88,42,32,-3)+pic('0488',5,78,31,55,-6)+pic('0828',63,75,33,56,6)
 +stub('gold',29,116,48,-5),'#f2e9cf'));
split('Bogotá','波哥大','plaza');

spread('Antigua','DEC 2024','安提瓜',24,
 page(snap('lane',2,2,68,45,-4)+draw('a0',49,5,51,3,'mix-blend-mode:normal')+washi('striped',31,1,20,5)
 +paper('gridpaper',11,60,78,70,5)+cut(24,-25,42,151,0,'trim')+stub('copa',4,105,53,4)+pic('1025',66,86,29,50,-4),'#f6e5c6'),
 page(aperture('u16','Antigua','8% 40%,14% 37%,15% 30%,26% 26%,30% 18%,41% 15%,50% 6%,55% 6%,61% 16%,72% 18%,74% 27%,87% 32%,90% 40%,98% 43%,95% 59%,91% 61%,92% 87%,63% 88%,61% 97%,13% 95%,11% 75%,4% 70%','50% 50%')
 +landmark('flags',9,0,84,-9)+pic('u30',8,105,40,29,-5,'film')+pic('u31',46,102,40,29,-5,'film')+sticker('p5',73,109,26,4),'#f4efda'));

// At the volcano. The group frame comes from the higher resolution original.
spread('Guatemala','DEC 2024','瓜地马拉 · 山路','r14d',
 page(snap('r16a',-1,0,102,74)+paper('deckle',-1,58,102,89,-2)
 +draw('p3',55,55,42,-5)+pic(64,7,56,53,72,-5,'print pola','50% 40%')+washi('striped',16,54,21,-8)
 +pic('r14c',52,92,44,37,6,'film','53% 50%'),'#ebdfc8'),
 page(paper('gridpaper',6,8,86,112,3)+pic('r16b',11,8,77,52,4)+tape(26,6,23,1)
 +draw('e5',2,41,32,-8)+torn('r14d',-35,41,156,104,[[0,26],[30,23],[44,21],[55,15],[63,8],[69,2],[90,1],[100,4]],0,'50% 50%'),'#ebe4cb'));

spread('Guatemala','DEC 2024','瓜地马拉 · 火山','eruption',
 page(snap('eruption',0,0,100,88)+draw('h0',-16,44,130,-7,'mix-blend-mode:normal;clip-path:inset(34% 0 0)')
 +cut('ridge',-29,53,136,0,'rim'),'#292e47'),
 page(draw('t3',-9,-1,124,-5)+place('Tikal',71,13,7,moss)
 +edge(60,-43,37,160,[[0,30],[32,27],[47,25],[59,10],[72,9],[101,29]],false)
 +draw('a1',3,7,28,-7)+pic('2006',6,82,32,54,-5)+tape(12,80,18,-9,'#ebdfb9b3'),'#e3e8d5'));
split('Tikal','蒂卡尔',60);

spread('In Transit','','舷窗与丛林','lens',
 page(paper('gridpaper',5,12,84,112,-4)+landmark('forest',-6,5,111)+fragment('prop','prop',-9,6,82,-7)
 +pic('palm',27,85,67,45,5)+washi('striped',59,84,21,5)+sticker('n0',3,99,33,-6),'#efeed9'),
 page(draw('p2',1,3,41,-6)+draw('p2',74,4,42,7)+draw('l1',41,5,25,-5)+torn('lens',-4,28,182,116,[[0,20],[10,13],[26,16],[41,7],[54,16],[73,16],[100,24]],0,'12% 50%')
 +fragment('lens','lens',-83,13,213,0,'trim')+stamp('mountain',7,105,21,-7)+postmark(19,111,34,7),'#f0edd8'));
spread('Hawai‘i','2025','夏威夷 · 云海与火山',21,
 page(draw('h0',-16,2,126,-5)+edge(21,-26,25,176,[[-1,62],[18,54],[24,48],[45,44],[67,39],[82,31],[101,20]])
 +place('Hawai‘i',8,9,9)),
 page(draw('l3',23,0,70,4)+edge(23,-54,20,184,[[-1,67],[28,63],[41,56],[50,52],[67,50],[85,33],[100,31]])+stub('train',4,111,46,-7)));
// The sea and the summit. The figure and the torn edge share the same original pixels.
spread('Hawai‘i','2025','夏威夷 · 礁岸与山巅','r13b',
 page(draw('l1',5,5,30,-12)+snap('r13a',30,8,65,43,5)+washi('striped',48,6,24,5)
 +draw('h2',-19,27,135,-4)+torn('r13b',-29,40,158,105.33,[[-1,50],[20,49],[37,45],[54,42],[79,34],[100,32]])
 +fragment('r13b','shutter',-29,40,158,0,'rim'),'#eff0e3'),
 page(snap('r10a',-3,-2,75,109)+paper('news',58,8,35,121,5)+stamp('sea',68,8,22,8)+postmark(56,15,34,-8)
 +pic('r11a',15,38,81,55,-4)+tape(36,36,21,-6)+pic('r11c',9,90,66,45,3,'film')+sticker('p5',68,102,30,-6),'#f4e6cb'));

spread('Hawai‘i','2025','夏威夷 · 岛上','u09',
 page(draw('p0',3,-4,43,-5)+draw('l2',65,10,29,8)+torn('u09',-19,38,142,105,[[0,20],[23,9],[44,18],[73,9],[84,11],[100,8]])
 +stamp('sea',20,29,20,-8)+postmark(33,35,33,-3),'#e8eedb'),
 page(paper('gridpaper',5,11,87,116,-4)+pic('u11',8,13,84,57,4)+washi('striped',27,10,23,3)
 +snap('u10',21,73,70,55,-5,'68% 53%')+draw('n4',8,57,29,-12)+sticker('p5',62,105,31,6),'#f7ecd6'));
spread('Hawai‘i','2025','夏威夷 · 天文台','u15',
 page(torn('u13',-2,-6,111,152,[[0,0],[100,0]])+flight(-3,11,87,-4)+plane(58,8,36,1)
 +snap('u12',6,29,82,55,4)+pic('u14',19,78,75,51,-5)+washi('spots',32,75,26,-6)),
 page(starfield()+fragment('u15','u15',-59,21,216,0,'rim'),'#1a2c47'));
spread('New York','2025','纽约',26,
 page(place('New York',9,8,10,rust)+boundArt('nyc',-3,23,108,-3)+pic('u17',17,82,77,52,4)+washi('striped',36,80,20,5),'#f4e9ce'),
 page(mapPaper('metro',6,7,89,128,4)+paper('gridpaper',6,9,52,80,-4)+draw('e4',4,3,65,-3)+railSlip(56,32,40,8,'New York')+paper('plaid',7,82,86,45,2)
 +pic(26,5,57,90,60,-3)+tape(32,54,25,6)+sticker('e5',67,101,29,9),'#e8ebdd'));
spread('In Transit','','窗边与街景','ivories',
 page(paper('news',8,10,81,118,-3)+snap('ivories',12,13,80,53,3,'50% 0%')+washi('plaid',30,10,21,4)
 +pic('ivories',7,73,71,48,-5,'print','50% 100%')+sticker('n4',63,99,31,9),'#f1e9d5'),
 page(draw('l3',2,6,58,-7)+fragment('mono','skyline',-1,-1,104,0,'rim')+paper('plaid',8,78,70,55,-5)
 +pic('mono',16,72,82,55,3,'print','50% 100%')+washi('striped',56,70,20,6)+sticker('l4',3,51,31,-4),'#e8e8dc'));
spread('Kyoto','DEC 2025','京都 · 庭院','kyoto-garden',
 page(mapPaper('kyoto',-3,1,105,148,3)+paper('spots',7,14,53,110,-4)+pic('kyoto-garden',15,7,59,79,4)+pic('counter',32,83,64,43,-4)+pic('rabbit',4,69,41,31,-7)+stamp('kyoto',71,12,23,6)+postmark(50,27,33,8)+washi('plaid',49,79,24,-4)),
 page(art('toji',6,12,84)+vnote(85,11,'東寺')+draw('e3',3,85,42,-12)
 +pic('meal',39,88,54,38,5)+washi('striped',59,86,21,4),'#f6f1e1'));
split('Tō-ji','京都 · 东寺','toji');
// A paper aperture opens on the same optical axis as the following panorama.
const hole='polygon(26% 14%,36% 11%,63% 7%,69% 8%,72% 11%,72.5% 17%,76% 21%,75% 32%,79% 36%,81% 45%,84% 48%,86% 68%,81% 71%,73% 70%,71% 74%,72% 80%,70% 88%,30% 88%,27% 84%,28% 75%,22% 72%,19% 66%,20% 56%,19% 44%,23% 37%,22% 21%)';
const portal=`<button class="portal" data-action="unfold" aria-label="展开八坂塔的全景" style="--hole:${hole}"><span>${img(29,'class="dusk"')}${img(51,'class="sunny"')}</span></button>`;
const lightIcon=night=>`<svg viewBox="0 0 24 24" aria-hidden="true">${night?'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>':'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>'}</svg>`;

spread('Kyoto','DEC 2025','京都 · 檐下','u22',
 page(snap('u20',6,19,75,55,-4)+draw('e3',62,5,37,-7)+paper('spots',14,77,76,55,3)+pic('u21',10,71,84,56,5)+washi('plaid',38,69,21,4)),
 page(draw('l3',-3,16,43,-9)+draw('h1',-16,42,140,-6)+torn('u22',-2,0,105,151,[[0,66],[18,62],[33,69],[66,61],[100,70]])+fragment('u22','u22',-2,0,105,0,'rim')+seal(9,8,'京都',-5),'#f4efdf'));
spread('Higashiyama','DEC 2025','京都东山',53,
 page(stub('kiyomizu',9,15,34,-6)+draw('e3',46,1,49,4)
 +pic(53,32,47,62,81,3,'print','26% 50%')+tape(50,45,22,-4,'#e9dab4a8')
 +jot(6,118,'Kyoto',-7,9,rust)),
 page(portal+draw('l0',-3,88,55,-3,'mix-blend-mode:normal;filter:drop-shadow(0 -.3cqw #fffaf1) drop-shadow(.35cqw 0 #fffaf1) drop-shadow(-.6cqw .3cqw #fffaf1)')+vnote(87,17,'八坂の塔')+
 '<button class="switch-light" aria-label="切换到黄昏" aria-pressed="false" data-action="light">' +lightIcon(false)+'</button>'+
 '<button class="unfold" data-action="unfold" aria-label="展开八坂塔全景">'+icon('chev')+'</button>','#f8f2e4')
);

spread('Yasaka','DEC 2025','八坂塔全景',51,
 page(pic(51,-13,0,214,142.65,0,'panorama')+sticker('e5',4,117,22,-9)),
 page(pic(51,-113,0,214,142.65,0,'panorama')+seal(71,6,'京都',5))
);
// The same walk, before the light goes.

spread('Kyoto streets','DEC 2025','街巷与暮色',49,
 page(pic('mirror',6,10,61,42,-4,'snapshot')+draw('e2',65,1,33,4)
 +pic('curtain',42,40,52,55,4,'print','72% 50%')
 +pic(48,34,91,61,43,-3,'print','76% 50%')
 +person(52,-74,39,161,true,-2),'#f7f1df'),
 page(pic('river',8,6,84,54,1.5,'snapshot')
 +draw('h1',-10,31,119,-2)
 +edge(49,-10,53,146,[[0,46],[21,41],[36,50],[51,43],[63,45],[79,43],[101,39]])
 +pic('city',56,97,40,33,5,'print','74% 50%')+tape(68,95,17,1,'#e5d9bab8'),'#efefe6')
);

// The snowy platform belongs to the Otaru canal spread.
spread('Kyoto','DEC 2025','京都 · 门前','r08a',
 page(pic('r08a',0,0,100,142,0,'full-scene','50% 75%')),
 page(paper('gridpaper',13,24,73,98,4)+snap('r03a',6,32,87,59,-4)+washi('plaid',33,29,24,-5)
 +draw('e3',55,74,43,-7)+place('Kyoto',17,100,9,rust),'#efecdf'));

spread('Hakodate','DEC 2025','函馆 · 山海之间','r05b',
 page(starfield()+snap('r05c',0,0,100,76,0,'60% 50%')+draw('h3',-17,33,132,3,'mix-blend-mode:normal')
 +torn('r05b',-5,-10,104,156,[[0,65],[13,63],[38,58],[64,60],[81,53],[101,50]])
 +fragment('r05b','snowmanPortrait',-5,-10,104,0,'rim')+place('Hakodate',8,8,10,white),'#14283c'),
 page(paper('blueprint',9,16,78,110,-4)+pic('r06a',6,9,80,54,-3)+washi('spots',38,6,28,-4)
 +snap('r05d',18,66,78,57,4)+sticker('n1',-1,42,33,-4)+stamp('snow',65,111,22,7)+postmark(43,117,32,-6),'#e5e6da'));

spread('Hakodate','DEC 2025','函馆 · 港湾与夜景','harbor',
 page(pic('harbor',0,0,100,142,0,'full-scene'),'#1e2a3a'),
 page(art('night',-1,1,102,-2)+edge(61,-44,34,167,[[-1,60],[32,57],[54,51],[65,40],[76,38],[100,25]])
 +art('steam',5,8,29)+stub('rope',4,106,38,-7),'#e6eef0'));

spread('Hokkaido','DEC 2025','北海道 · 洞爷湖','u05',
 page(art('yotei',7,3,96,-3)+torn('u05',-2,27,104,72,[[0,27],[28,20],[40,12],[50,19],[69,22],[86,15],[100,20]])
 +torn('toya',-1,65,102,78,[[0,42],[23,39],[61,33],[83,39],[101,33]],0,'50% 60%'),'#ecefe9'),
 page(paper('gridpaper',9,12,81,121,2)+paper('spots',71,10,23,111,4)+pic('r04a',6,6,62,42,-4)+tape(20,4,22,-6)
 +pic('u33',21,43,76,52,4)+pic('5670',7,79,33,56,-5)+washi('plaid',15,77,18,-4)
 +sticker('e1',68,97,27,6)+jot(43,113,'Lake Tōya',-5,6,moss),'#e4e5d6'));

spread('In Transit','DEC 2025','雪夜与车灯','snowcab',
 page(paper('gridpaper',8,14,83,116,3)+pic('snowcab',5,9,88,58,-3,'print','50% 0%')+tape(14,8,23,-6)
 +draw('h3',-9,53,124,-3)+pic('frost',40,79,54,50,5,'snapshot snow-note','48% 52%')+washi('spots',62,77,20,6)
 +'<div class="cab-cut">'+fragment('snowcab','cab',-74,-148,219,-6)+'</div>','#e8eded'),
 page(place('Sapporo',9,7,9)+snap('snow',8,19,62,95,1)+stub('car',64,15,29,9)
 +pic('scarf',34,82,60,42,-5)+person(54,2,86,30,true,-11),'#eeeede'));
split('Sapporo','札幌','snow');

spread('Sapporo','DEC 2025','札幌 · 街头与车厢','u25',
 page(paper('news',9,18,78,113,3)+landmark('clock',-3,4,104,-3)
 +pic('u25',7,69,87,60,3)+washi('striped',19,67,20,4),'#e3e7ed'),
 page(draw('e4',7,7,46,-4)+pic('u24',51,13,44,15,6,'print','50% 0%')+tape(62,10,19,4)+railSlip(59,25,35,-6,'札幌')
 +paper('spots',4,69,98,59,3)+fragment('u23','u23',-1,27,105,0,'trim'),'#f4efd9'));
spread('In Transit','','雪街与车影','r03c',
 page(snap('r07a',0,0,100,61)+draw('h1',-8,29,117,3,'mix-blend-mode:normal')
 +torn('r07b',-2,62,104,82,[[0,19],[17,14],[39,19],[54,9],[71,15],[83,11],[101,20]]),'#dde8e6'),
 page(paper('gridpaper',8,8,86,126,3)+pic('r03c',7,12,87,58,-3)+washi('plaid',20,10,26,-5)
 +snap('r07c',29,78,63,46,5)+draw('n2',-1,68,43,-5)+postmark(8,112,36,-14),'#ece8d8'));

spread('Otaru','DEC 2025','小樽 · 运河与站台','otaru',
 page(pic('otaru',0,0,100,142,0,'full-scene','56% 50%')),
 page(place('Otaru',8,7,9)+landmark('canal',-2,14,104)+vnote(86,9,'小樽')
 +pic('r03b',8,76,84,57,-3)+tape(38,74,23,-5,'#ecd8acbb'),'#e9eeee'));

spread('Otaru','DEC 2025','小樽 · 雪夜','u26',
 page(paper('gridpaper',6,12,83,113,-4)+pic('u27',7,10,86,56,-3)+tape(27,7,24,1)+snap('u28',16,64,79,67,3,'34% 50%')+sticker('l4',4,48,35,-5)),
 page(starfield()+torn('u26',-6,27,114,120,[[0,26],[14,19],[29,16],[40,20],[67,13],[98,1]])+draw('e0',51,7,44,-6,'mix-blend-mode:normal;filter:drop-shadow(.34cqw .34cqw white)'),'#1d3049'));
spread('Kansas City','2026','堪萨斯城','u01',
 page(pic('u01',0,0,100,142,0,'full-scene','50% 55%')),
 page(place('Kansas City',8,8,9,moss)+boundArt('kc',-1,15,104)+pic('r02b',6,55,62,42,-5)+tape(20,53,21,-6)
 +pic('lunch',29,91,65,45,3)+washi('spots',53,89,20,3)+sticker('n4',67,61,27,6),'#f8ebd6'));
spread('Pittsburgh','2026','匹兹堡 · 第一次',11,
 page(draw('t2',-11,-3,87,-14)+edge(11,0,-8,100,[[-1,51],[19,42],[40,33],[62,26],[70,20],[100,11]],false)
 +pic(14,23,93,69,46,-3)+washi('striped',61,89,18,5),'#f6edd5'),
 page(place('Pittsburgh',8,7,8)+landmark('pittsburgh',-4,12,112)
 +cut(40,-22,34,83,0,'trim')+pic(15,47,92,49,37,5)+tape(67,90,14,6),'#f5eedb'));
split('Pittsburgh','匹兹堡 · 第二次',40);

spread('El Morro','DEC 2026','波多黎各 · 圣胡安',17,
 page(landmark('fort',25,0,94)+draw('l2',-2,16,35,-8)+edge(17,-1,3,102,[[-1,36],[22,33],[40,27],[50,23],[60,27],[75,29],[101,26]])
 +place('El Morro',7,6,7,blue)),
 page(draw('a2',62,4,34,3)+place('San Juan',8,8,9,rust)+place('Puerto Rico',9,21,5)
 +pic(5,9,29,83,55,-4)+washi('striped',23,29,24,0)+cut(10,-25,51,139,0,'trim'),'#f7ecd4'));

spread('Old San Juan','DEC 2026','圣胡安老城',7,
 page(draw('t1',25,1,91,7)+pic(7,5,11,54,83,-3)+pic(19,46,59,47,71,5)+cut('catPR',-10,74,57,-3,'trim'),'#f8e7d6'),
 page(snap(18,5,8,90,62,1,'50% 0%')+pic(8,48,65,45,67,-4)+draw('l1',1,68,43,-3)+place('Old San Juan',5,119,6)));

spread('In Transit','','沿途相聚','u32',
 page(paper('gridpaper',7,9,75,110,3)+draw('n3',66,8,32,4)+pic('u32',6,16,64,43,-5)
 +pic(1,12,63,82,62,3)+washi('striped',42,61,25,-8)+sticker('n5',3,108,31,2)),
 page(landmark('flecks',-8,0,119)+snap('sofa',12,14,66,46,-4)+tape(29,11,22,3)+draw('n2',58,37,38,-4)
 +cut(2,-4,70,109,0,'trim'),'#ebe7d8'));
spread('San Diego','2026','回到圣地亚哥',47,
 page(pic('u04',-1,0,102,82,0,'full-scene')+paper('deckle',-1,71,102,76,0)
 +pic('u03',46,61,46,67,6)+washi('striped',59,59,17,7)+plane(8,83,33,5)+flight(-22,98,53,4),'#f8edda'),
 page(place('San Diego',8,8,9,rust)+draw('p0',64,2,35,8)
 +torn('aloe',-3,43,110,104,[[0,12],[28,22],[52,16],[68,8],[100,1]],0,'50% 48%')
 +pic('lit',16,26,69,73,-5,'print','68% 14%')+washi('striped',35,24,25,-3)));

// No flight numbers, destinations or dates are inferred from the cabin.
spread('In Transit','','舷窗','r09a',
 page(pic('r09a',0,0,100,142,0,'full-scene','52% 50%')),
 page(starfield()+snap('r15a',6,11,88,57,3)+tape(55,9,22,6,'#f4e7c886')
 +pic('r15d',21,70,66,60,-5,'print','50% 50%')+flight(1,57,63,-6)+plane(6,61,39,-4),'#202c42'));

spread('Bobby','2026.12.26','生日快乐','u02',
 page(starfield()+torn('u18',-12,40,122,103,[[0,28],[18,18],[43,16],[61,10],[85,14],[100,6]])
 +pic('u02',16,9,62,79,-6)+tape(32,5,28,-4,'#ddd2acb8'),'#172634'),
 page(landmark('flecks',-7,-20,114)+greetings()+draw('n5',12,68,38,-5),'#faf0d9'));
