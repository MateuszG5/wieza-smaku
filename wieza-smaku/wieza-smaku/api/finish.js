import crypto from 'node:crypto';
import {post,sign,kv,replay} from '../lib/core.js';
const KONIEC=Date.parse('2027-01-31T23:59:59+01:00');
export default post(async({token,taps,email,zgoda})=>{
 if(Date.now()>KONIEC)return[410,{error:'Akcja już się zakończyła.'}];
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
 await kv('SET','k:'+code,1,'EXAT',Math.floor(KONIEC/1000));
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({from:process.env.MAIL_FROM,to:email,subject:'Twój voucher -10% na pizzę',
  html:`<div style="max-width:520px;margin:auto;background:#fcfbf9;border:2px solid #1c1917;padding:24px;font-family:Arial,sans-serif;color:#1c1917;text-align:center">
<img src="${process.env.PUBLIC_URL}/img/logo.png" alt="Logo" width="200">
<p style="color:#991b1b;letter-spacing:4px;font-weight:bold">VOUCHER RABATOWY</p>
<div style="font:bold 80px Georgia,serif">-10%</div><p style="font-size:19px">Przy zakupie minimum dwóch pizz</p>
<p style="color:#57534e">Okaż voucher przy składaniu zamówienia w lokalu lub podaj jego kod podczas rezerwacji.</p>
<p style="border:2px dashed #a8a29e;padding:14px;font:bold 30px Courier New,monospace;letter-spacing:4px">${code}</p>
<p><b>Ważny do 31 stycznia 2027 r.</b></p>
<p style="font-size:13px;color:#57534e">Kod jednorazowy. Rabat naliczany od wartości pizz w zamówieniu. Nie łączy się z innymi promocjami i nie podlega wymianie na gotówkę.</p>
<table width="100%" cellspacing="0"><tr><td height="5" bgcolor="#166534"></td><td bgcolor="#e7e5e4"></td><td bgcolor="#991b1b"></td></tr></table></div>`})});
 if(!r.ok){await kv('DEL',mk,'k:'+code,'g:'+id);throw Error('mail '+r.status)}
 return[200,{ok:true}]});
