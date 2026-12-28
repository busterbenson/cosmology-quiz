import {app} from '../tests/cohort.mjs';
import {dimensions} from '../experiment/dimensions.mjs';
const columns=[];
for(const [key,q] of app.pool){
  for(const o of q.options){
    const b=q.forms.standard.branches.get(o.id);
    columns.push({multi:!!q.multi,key,question:q.text,topic:q.name,option:o.id,label:b.label,weights:b.weights});
  }
}
console.log(JSON.stringify({columns,views:app.views.map(({id,name,family})=>({id,name,family,facets:dimensions[id]}))}));
