// The words are never evidence by themselves. Preview only the accompanying
// claim, using the same opening state, conflicts and settings as the lab.
export function previewClaim(engine, choice, policy) {
  const start = engine.initial();
  const q = engine.lookup[choice.proxy];
  const end = q ? engine.update(start, q.id, choice.answer, policy) : start;
  const rows = {support:[],dim:[],excluded:[],open:[]};
  for(const view of engine.views){
    const i=view.row;
    const match=end.hits[i]>0 && (!choice.support || choice.support.includes(view.id));
    const group=end.w[i]===0?'excluded':end.w[i]<start.w[i]?'dim':match?'support':'open';
    rows[group].push(view);
  }
  return {...rows,viable:engine.viable(end,policy)};
}
