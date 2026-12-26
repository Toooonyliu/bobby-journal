/* A Pacific chart on the table, underneath the binding. Map coordinates refer
   to the existing 1000 × 500 Natural Earth plate in book/assets/world.svg. */
(() => {
  if (document.querySelector('.air-table')) return;
  const table = document.createElement('div');
  table.className = 'air-table';
  table.setAttribute('aria-hidden', 'true');
  const kyoto = [223,132], sapporo = [245,100], hawaii = [498,194],
    sanDiego = [651,141], portland = [630,90], kansas = [732,116],
    pittsburgh = [800,110], newYork = [823,109], sanJuan = [856,198],
    guatemala = [757,214], bogota = [824,253];
  const paths = [
    [kyoto,'Q214 104',sapporo],
    [sapporo,'Q433 -41',sanDiego],
    [kyoto,'Q389 86',hawaii],
    [sanDiego,'Q586 128',hawaii],
    [sanDiego,'Q625 121',portland],
    [sanDiego,'Q692 110',kansas],
    [kansas,'Q761 97',pittsburgh],
    [pittsburgh,'Q812 100',newYork],
    [newYork,'Q872 130',sanJuan],
    [sanJuan,'Q856 234',bogota],
    [bogota,'Q803 213',guatemala],
    [guatemala,'Q697 205',sanDiego],
    [sanDiego,'Q737 56',newYork]
  ].map(([a,b,c]) => 'M'+a+b+' '+c);
  const routes = paths.map((d,i) =>
    '<path class="air-route'+([2,8].includes(i)?' air-leg':'')+'" d="'+d+'"/>'
  ).join('');
  const stops = [kyoto,sapporo,hawaii,sanDiego,portland,kansas,pittsburgh,newYork,sanJuan,guatemala,bogota]
    .map(([x,y],i)=>'<g transform="translate('+x+' '+y+')">'+
      ([0,7,8,3].includes(i)?'<circle class="air-beacon" r="5.3"/>':'')+
      '<circle class="air-fix" r="1.9"/></g>').join('');
  const jet = (leg,offset) =>
    '<g class="air-plane" style="--arc:path(\''+paths[leg]+'\');--phase:'+offset+'%">'+
    '<path d="M9 0Q9 -1.1 6.4 -1.3L2.4 -1.35 -2.3 -7.8 -4 -7.9 -1.9 -1.3 -6 -1 -7.7 -3.1 -8.65 -3.1 -8 0 -8.65 3.1 -7.7 3.1 -6 1 -1.9 1.3 -4 7.9 -2.3 7.8 2.4 1.35 6.4 1.3Q9 1.1 9 0Z"/></g>';
  table.innerHTML = '<div class="air-plate"><div class="air-land"></div>'+
    '<svg viewBox="0 0 1000 500" focusable="false">'+
    routes + stops + jet(2,18) + jet(8,70) + '</svg></div>';
  document.body.prepend(table);
})();
