import {post,kv} from '../lib/core.js';
export default post(async({code,pin})=>{
 const n=await kv('INCR','pin:'+new Date().toISOString().slice(0,13));
 if(n>100)return[429,{error:'Za dużo prób, poczekaj godzinę.'}];
 if(pin!==process.env.STAFF_PIN)return[403,{error:'Zły PIN.'}];
 const ok=await kv('GETDEL','k:'+String(code).trim().toUpperCase());
 return ok?[200,{ok:true}]:[404,{error:'Kupon nieważny lub już użyty.'}]});
