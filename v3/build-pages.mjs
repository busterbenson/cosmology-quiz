import {mkdirSync,copyFileSync,writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sets} from './tests/cohort.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const bank=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview']
  .map(k=>[k,JSON.parse(readFileSync('data/'+k+'.json'))]));
const config=JSON.parse(readFileSync('experiment/selected.json','utf8'));
if(typeof config.route==='string')throw Error('Review routing before publishing a different winner');
mkdirSync('dist/experiment',{recursive:true});
for(const file of ['index.html','logic.mjs','cal.mjs','cal.css','quiz.css','quiz.mjs','portrait.mjs','voices.mjs','affinity.mjs','patterns.mjs','layouts.mjs','atlas.mjs','stars.mjs','keepsake.mjs','review.html','review.mjs','_headers'])copyFileSync('site/'+file,'dist/'+file);
for(const file of ['engine','coverage','candidates','interview','phrasing','experiment/scoring','experiment/dimensions','experiment/information'])
  copyFileSync(file+'.mjs','dist/'+file+'.mjs');
writeFileSync('dist/bank.json',JSON.stringify({data:bank,...config,train:sets.train.map(({answers,labels})=>({answers,labels}))}));
