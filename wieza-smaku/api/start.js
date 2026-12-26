import crypto from 'node:crypto';
import {post,sign} from '../lib/core.js';
export default post(async()=>{const d=Date.now()+'.'+crypto.randomUUID();return[200,{token:d+'.'+sign(d)}]});
