// Zasady gry: te same w przeglądarce i na serwerze
globalThis.G={CEL:12,START:38,
 x(t,lvl,w){const span=100-w,v=(0.062+lvl*0.004)*t%(2*span);return w/2+(v<=span?v:2*span-v)},
 drop(s,t){const c=this.x(t-s.last,s.n,s.w);let d=c-s.c;if(Math.abs(d)<1.2)d=0;const w=s.w-Math.abs(d);
  if(w<=0)return{...s,over:true};return{n:s.n+1,w,c:s.c+d/2,last:t,over:false}},
 nowy(){return{n:0,w:this.START,c:50,last:0,over:false}}};
