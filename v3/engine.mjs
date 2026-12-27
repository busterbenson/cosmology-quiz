// Only explicit per-ID judgments can change a score. Other fields are display metadata.
// The cutoff controls which views guide selection. Every view keeps scoring.
export const cutoff = 0.25;
export const isViable = score => score > cutoff;
export const factors = [0, 0.1, 0.2, 0.5, 1, 2, 5, 10];
export const answers = ['yes', 'no', 'unsure'];

export function model({ worldviews, questions, features, scores }) {
  function byId(items) {
    const ids = new Map(items.map(item => [item.id, item]));
    if (ids.size !== items.length || items.some(item => !item.id)) throw Error('Duplicate or empty ID');
    return ids;
  }
  const views = byId(worldviews), prompts = byId(questions), topics = byId(features);
  for (const q of questions) {
    if (!topics.has(q.feature_id) || q.answers.join() !== answers.join()) throw Error('Invalid question '+q.id);
  }
  if (Object.keys(scores).length !== views.size) throw Error('Wrong roster size');
  for (const id of views.keys()) {
    const cells = scores[id]?.judgments;
    if (!cells || Object.keys(cells).length !== topics.size) throw Error('Incomplete row '+id);
    for (const key of topics.keys()) {
      const c = cells[key];
      if (!c || !factors.includes(c.yes) || !factors.includes(c.no)) throw Error('Invalid cell '+id+' / '+key);
      if (['open','missing'].includes(c.basis) && (c.yes !== 1 || c.no !== 1)) throw Error('Non-neutral gap');
    }
  }
  function tally(history = []) {
    const used = new Set();
    const steps = history.map(([qid, a]) => {
      const q = prompts.get(qid);
      if (!q || !answers.includes(a)) throw Error('Unknown question or answer');
      if (used.has(q.feature_id)) throw Error('A feature can contribute only once');
      used.add(q.feature_id);
      return [q.feature_id, a];
    });
    const rows = worldviews.map(({id}) => {
      let value = 1, changes = 0;
      for (const [key, answer] of steps) {
        if (answer === 'unsure') continue;
        const factor = scores[id].judgments[key][answer];
        if (factor !== 1) changes++;
        value *= factor;
      }
      // Round floating-point noise before checking the inclusive cutoff.
      return {id, score:Number(value.toPrecision(13)), changes};
    });
    return {rows, used, viable:rows.filter(r=>isViable(r.score)).length};
  }
  function preview(history, q) {
    const now = tally(history);
    function branch(a) {
      const next = tally([...history,[q.id,a]]);
      const count = fn => next.rows.filter((r,i)=>fn(r.score, now.rows[i].score, scores[r.id].judgments[q.feature_id][a])).length;
      return {...next,
        out:count((v,x)=>isViable(x) && !isViable(v)),
        back:count((v,x)=>!isViable(x) && isViable(v)),
        strong:count((v,x,f)=>isViable(x) && (f<=0.2 || f>=5)),
        changed:count((v,x)=>v!==x && isViable(x)),
        up:count((v,x)=>v>x && isViable(x)), down:count((v,x)=>v<x && isViable(x))};
    }
    const yes=branch('yes'), no=branch('no');
    const weaker = k=>Math.min(yes[k],no[k]);
    return {q,yes,no,weak:weaker('out'),strong:weaker('strong'),reach:weaker('changed')};
  }
  function rank(history = []) {
    const {used} = tally(history);
    return questions.filter(q=>!used.has(q.feature_id)).map(q=>preview(history,q))
      .sort((a,b)=>b.weak-a.weak || b.strong-a.strong || b.reach-a.reach);
  }
  return {views,prompts,topics,scores,tally,rank,preview};
}
