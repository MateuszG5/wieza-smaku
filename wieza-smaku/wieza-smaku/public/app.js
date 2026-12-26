const H=27,$=i=>document.getElementById(i),C=CONFIG,P=$('plansza');
let s,t0,taps,token,gra=false,raf,rusza,busy=false;
$('nagroda').textContent=C.nagroda;$('strona').href=C.strona;
document.querySelectorAll('[data-s]').forEach(a=>{a.href=C[a.dataset.s];a.target='_blank';a.rel='noopener'});
const theme=v=>{document.documentElement.dataset.theme=v;$('motyw').innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">'+(v==='dark'?'<circle cx="12" cy="12" r="5"/><path stroke="currentColor" stroke-width="2" d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3"/>':'<path d="M20 15A9 9 0 019 4a9 9 0 1011 11z"/>')+'</svg>';try{localStorage.t=v}catch{}};
let saved;try{saved=localStorage.t}catch{}theme(saved||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
function fx(el,typ='p',n=8){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=el.getBoundingClientRect();
 for(let i=0;i<n;i++){const e=document.createElement('span');e.className='fx '+(typ==='list'?'list':i%3?'p':'b');e.style.left=r.x+r.width/2+'px';e.style.top=r.y+r.height/2+'px';document.body.append(e);
 const x=n>1?Math.random()*180-90:240,y=n>1?-Math.random()*120:-260;e.animate([{transform:'none',opacity:1},{transform:`translate(${x}px,${y}px) rotate(${n>1?360:-15}deg) scale(.6)`,opacity:0}],900).onfinish=()=>e.remove()}}
document.addEventListener('click',e=>{const b=e.target.closest('button,.pill,.soc,.logo');if(b&&b.id!=='wyslij'&&b.id!=='start')fx(b)});
$('motyw').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function box(c,w,n){const d=document.createElement('div');d.className='box';d.style.cssText=`left:${c}%;width:${w}%;bottom:${n*H+22}px`;P.append(d);return d}
function loop(){if(!gra)return;rusza.style.left=G.x(performance.now()-t0-s.last,s.n,s.w)+'%';raf=requestAnimationFrame(loop)}
function next(){const up=Math.max(0,s.n-9);P.querySelectorAll('.box').forEach((b,i)=>b.style.translate=`0 ${up*H}px`);rusza=box(50,s.w,s.n+1);rusza.style.translate=`0 ${up*H}px`}
$('start').onclick=async e=>{e.stopPropagation();if(busy)return;busy=true;fx(e.target,'p',14);$('start').hidden=true;$('form').hidden=true;$('info').textContent='';
 try{const r=await fetch('api/start',{method:'POST'});token=(await r.json()).token}catch{token=null}
 P.querySelectorAll('.box').forEach(b=>b.remove());s=G.nowy();taps=[];box(50,G.START,0);gra=true;busy=false;$('wynik').textContent='0 / '+G.CEL;t0=performance.now();next();loop()};
function drop(){if(!gra)return;const t=Math.round(performance.now()-t0);if(t-s.last<250)return;taps.push(t);const n=G.drop(s,t);
 if(n.over){gra=false;rusza.animate([{},{transform:'translate(-50%,300px) rotate(40deg)'}],{duration:600,fill:'forwards'});koniec('Pizza spadła. Spróbuj jeszcze raz!');return}
 s=n;rusza.style.left=s.c+'%';rusza.style.width=s.w+'%';rusza.animate([{scale:'1.08 .7'},{scale:'1'}],180);$('wynik').textContent=s.n+' / '+G.CEL;
 if(s.n>=G.CEL){gra=false;fx($('wynik'),'p',30);$('form').hidden=false;$('info').textContent='Masz 12 pięter! Wpisz e-mail i odbierz kupon.';$('email').focus({preventScroll:false});return}next()}
function koniec(m){$('info').textContent=m;$('start').textContent='Jeszcze raz';$('start').hidden=false}
P.addEventListener('pointerdown',e=>{if(e.target.id!=='start')drop()});
addEventListener('keydown',e=>{if(e.code==='Space'&&gra){e.preventDefault();drop()}});
$('form').onsubmit=async e=>{e.preventDefault();const b=$('wyslij');b.disabled=true;
 try{if(!token)throw Error('Tryb demo: kupony działają po wdrożeniu na serwer.');
 const r=await fetch('api/finish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,taps,email:$('email').value,zgoda:$('zgoda').checked})});
 const j=await r.json();if(!r.ok)throw Error(j.error);fx(b,'list',1);$('form').hidden=true;koniec('Kupon poleciał na Twój e-mail. Sprawdź też spam.')}
 catch(x){$('info').textContent=x.message;$('start').hidden=false}b.disabled=false};
