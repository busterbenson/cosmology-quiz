import assert from 'node:assert/strict';
import {app,sets} from './cohort.mjs';
import {scorer} from '../experiment/scoring.mjs';
const score=scorer(app);
for(const p of sets.train.slice(0,30)){
 const path=Object.entries(p.answers).slice(0,10).map(([id,a])=>[id,a,null,'standard']);
 const raw=app.tally(path).rows;
 const recovered=score(path,{alpha:0,repeat:1,rarity:0});
 raw.forEach((r,i)=>assert(Math.abs(r.score-recovered[i].score)<1e-9*Math.max(1,r.score)));
 assert.deepEqual(score(path),score([...path].reverse()));
 assert.deepEqual(score(path),score([...path,['worlds','skip',null,'standard']]));
}
