import crypto from 'node:crypto';
import '../public/game.js';
const env=process.env;
export const sign=s=>crypto.createHmac('sha256',env.SECRET).update(s).digest('hex');
export async function kv(...c){const r=await fetch(env.KV_REST_API_URL,{method:'POST',headers:{Authorization:'Bearer '+env.KV_REST_API_TOKEN},body:JSON.stringify(c)});
 if(!r.ok)throw Error('kv');return (await r.json()).result}
export function replay(taps){const G=globalThis.G;if(!Array.isArray(taps)||taps.length>60)return 0;let s=G.nowy();
 for(const t of taps){if(!Number.isFinite(t)||t-s.last<250)return 0;s=G.drop(s,t);if(s.over)break}return s.n}
export const post=fn=>async(req,res)=>{if(req.method!=='POST')return res.status(405).json({error:'POST'});
 try{const[status,body]=await fn(req.body||{});res.status(status).json(body)}catch(e){console.error(e.message);res.status(500).json({error:'Błąd serwera. Spróbuj ponownie.'})}};
