import assert from 'node:assert';
Object.assign(process.env,{SECRET:'t',KV_REST_API_URL:'kv',STAFF_PIN:'12345678'});
const db=new Map,codes=[];
globalThis.fetch=async(u,o)=>{const b=JSON.parse(o.body);if(u!=='kv'){codes.push(b.html.match(/>([0-9A-F]{8})</)[1]);return{ok:true}}
 const[c,k,v,...r]=b;let out=null;if(c==='SET'){if(!(r.includes('NX')&&db.has(k))){db.set(k,v);out='OK'}}else if(c==='INCR'){out=(db.get(k)||0)+1;db.set(k,out)}else if(c==='GETDEL'){out=db.get(k)??null;db.delete(k)}
 return{ok:true,json:async()=>({result:out})}};
const {replay,sign}=await import('../lib/core.js');
const fin=(await import('../api/finish.js')).default,red=(await import('../api/redeem.js')).default;
const call=async(h,body)=>{let st;await h({method:'POST',body},{status(s){st=s;return this},json(){}});return st};
// gracz o danej niedokładności (ms)
function play(err){const G=globalThis.G;let s=G.nowy(),taps=[];while(s.n<G.CEL&&!s.over){let t=s.last+250;while(t<s.last+9000&&Math.abs(G.x(t-s.last,s.n,s.w)-s.c)>1)t++;t+=Math.round((Math.random()-.5)*2*err);t=Math.max(t,s.last+250);taps.push(t);s=G.drop(s,t)}return taps}
for(const err of[20,40,60,80,120]){let w=0;for(let i=0;i<25;i++)if(replay(play(err))>=12)w++;console.log(`błąd ±${err} ms: wygrywa ${w}/25`)}
const taps=play(0),mk=()=>{const d=(Date.now()-taps.at(-1)-100)+'.'+Math.random().toString(36).slice(2);return d+'.'+sign(d)};
const tok=mk(),ok={token:tok,taps,email:'a@b.pl',zgoda:true};
assert.equal(await call(fin,ok),200);
assert.equal(await call(fin,{...ok,email:'c@d.pl'}),409);
assert.equal(await call(fin,{...ok,token:mk()}),429);
assert.equal(await call(fin,{...ok,token:'1.x.y'}),400);
assert.equal(await call(fin,{...ok,token:mk(),taps:[300,600]}),400);
const d=Date.now()+'.f';assert.equal(await call(fin,{...ok,token:d+'.'+sign(d)}),400);
assert.equal(await call(red,{code:codes[0],pin:'zly'}),403);
assert.equal(await call(red,{code:codes[0],pin:'12345678'}),200);
assert.equal(await call(red,{code:codes[0],pin:'12345678'}),404);
console.log('testy zabezpieczeń OK')
