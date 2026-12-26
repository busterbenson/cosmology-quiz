// Hold only the first question fixed. All subsequent choices use the engine.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model} from '../engine.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path, import.meta.url)));
const m = model(read('data/worldviews.json'), read('data/questions.json'),
                read('tests/answers.json'), read('cosmology-v3-reference.json'));
const options = {...m.base, strict:true};
const start = m.initial();
const choices = m.choose(start, options);
const results = [];

for (const {t,y,n} of choices) {
  const branch = answer => m.update(start, t.id, answer, options);
  const zeros = state => state.w.filter(w=>w===0).length;
  const yes = branch('Y'), no = branch('N');
  const vetoY = zeros(yes), vetoN = zeros(no);
  assert.equal(vetoY+vetoN, Object.keys(t.deal_breakers).length);
  if (!vetoY && !vetoN && t!==choices[0].t) continue;

  const counts = [];
  let early = 0;
  function walk(s) {
    if (s.used.length===10) {
      counts.push(m.viable(s,options));
      return;
    }
    const remaining = m.choose(s,options);
    if (!m.ready(s,options,remaining)) {
      early++;
      return;
    }
    const id = remaining[0].t.id;
    assert.ok(!s.used.includes(id));
    for (const a of ['Y','N']) walk(m.update(s,id,a,options));
  }
  walk(yes);
  walk(no);
  if (!early) assert.equal(counts.length,1024);
  results.push({
    id:t.id, vetoY, vetoN, conflictsY:y, conflictsN:n, complete:counts.length, early,
    min:counts.length ? Math.min(...counts) : null,
    mean:counts.length ? +(counts.reduce((a,b)=>a+b,0)/counts.length).toFixed(2) : null,
    max:counts.length ? Math.max(...counts) : null
  });
}
console.log('Strict mode. Each complete path counts equally. Min, mean and max count viable entries at step 10.');
console.table(results);
