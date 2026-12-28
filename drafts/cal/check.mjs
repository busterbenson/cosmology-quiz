import fs from 'fs';import assert from 'node:assert'
import {engine} from './preview/logic.mjs'
let {app,next,react}=engine(JSON.parse(fs.readFileSync(new URL('./preview/bank.json',import.meta.url))))
let poses=new Set()
for(let run=0;run<33;run++){
let path=[],u=0,k=0
for(let i=0;i<10;i++){
let q=next(path),code=run===32?q.options[0].id:run===0?'unsure':run===1?'skip':run===2?(i%2?'skip':'unsure'):['unsure','skip',q.options[0].id,q.options.at(-1).id][(run>>i%4)%4]
path=app.record(path,q,app.answer(q.id,[code]));u+=code==='unsure';k+=code==='skip'
let [m,t]=react(path);poses.add(m)
if(!k)assert(!['wink','sideeye','whisper'].includes(m))
if(!u)assert(!['blush','shy','smitten'].includes(m))
if(i<9&&code==='skip'&&k===2)assert.equal(m,'sideeye')
if(i<9&&code==='unsure'&&u===2)assert.equal(m,'shy')
if(i===9&&k>=3&&u>=3)assert(t.includes('our own questions'))
}}
assert.equal(poses.size,24);console.log(poses)
