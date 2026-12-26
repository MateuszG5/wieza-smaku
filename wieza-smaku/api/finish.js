import crypto from 'node:crypto';
import {post,sign,kv,replay} from '../lib/core.js';
export default post(async({token,taps,email,zgoda})=>{
 const[time,id,mac]=String(token).split('.');
 if(!mac||mac!==sign(time+'.'+id))return[400,{error:'Nieprawidłowa gra.'}];
 email=String(email).trim().toLowerCase();
 if(!zgoda||email.length>100||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))return[400,{error:'Podaj poprawny e-mail i zaznacz zgodę.'}];
 const age=Date.now()-Number(time);
 if(replay(taps)<globalThis.G.CEL||taps.at(-1)>age+500||age>900000)return[400,{error:'Wynik nie przeszedł weryfikacji.'}];
 if(!await kv('SET','g:'+id,1,'NX','EX',1000))return[409,{error:'Ta gra ma już kupon.'}];
 const mk='m:'+sign(email+new Date().toISOString().slice(0,10));
 if(!await kv('SET',mk,1,'NX','EX',86400))return[429,{error:'Na ten adres wysłaliśmy już dziś kupon.'}];
 const code=crypto.randomBytes(4).toString('hex').toUpperCase();
 await kv('SET','k:'+code,1,'EX',604800);
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({from:process.env.MAIL_FROM,to:email,subject:'Twój kupon z pizzerii',
  html:`<h1>Wieża gotowa!</h1><img src="${process.env.PUBLIC_URL}/img/kupon.png" alt="Kupon" width="320"><p>Kod: <b style="font-size:28px">${code}</b></p><p>Ważny 7 dni, jednorazowy, przy następnym zamówieniu. Pokaż obsłudze.</p>`})});
 if(!r.ok){await kv('DEL',mk,'k:'+code,'g:'+id);throw Error('mail '+r.status)}
 return[200,{ok:true}]});
