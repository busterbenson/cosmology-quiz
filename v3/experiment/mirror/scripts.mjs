import {app} from '../../tests/cohort.mjs';
import {personas} from '../../tests/personas.mjs';
import assert from 'node:assert/strict';
function script(v){
  const answers={};
  for(const token of personas[v.id].split(' ')){
    let [k,a]=token.split(':');
    if(/^[+-]/.test(k)){
      a=k[0]==='+'?'yes':'no';k=k.slice(1);if(!app.pool.has(k))k='ask-'+k;
    }else if(!a){
      a=k;const qs=[...app.pool.values()].filter(q=>q.branches.has(a));
      assert.equal(qs.length,1);k=qs[0].id;
    }
    answers[k]=a;
  }
  return {answers,labels:[{id:v.id,grade:1}]};
}
export const single=app.views.map(script);
