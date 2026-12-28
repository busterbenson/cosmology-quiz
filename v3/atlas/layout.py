"""Run from v3 with Python, numpy, scipy and scikit-learn."""
import json,subprocess
import numpy as np
from scipy.spatial.distance import cdist
from sklearn.manifold import TSNE
from sklearn.metrics.pairwise import cosine_similarity
p=json.loads(subprocess.check_output(['node','atlas/profiles.mjs']))
v=p['views']; cols=p['columns']; n=len(v)
x=np.log10(np.maximum(.1,np.array([r['weights'] for r in cols]).T))
topics=sorted({r['key'] for r in cols})
t=np.column_stack([abs(x[:,[j for j,r in enumerate(cols) if r['key']==k]]).max(1) for k in topics])
f=np.array([[k in r['facets'] for k in sorted({a for z in v for a in z['facets']})] for r in v])
raw=cosine_similarity(x)
def spread(a):
 a=(a-a.min(0))/np.ptp(a,axis=0)*.92+.04
 z=a+np.random.default_rng(717).normal(0,.000001,a.shape)
 for _ in range(240):
  d=cdist(z,z); np.fill_diagonal(d,1)
  i,j=np.where(d<.045)
  delta=(z[i]-z[j])*(.045/d[i,j,None]-1)*.37
  z+=.015*(a-z)
  np.add.at(z,i,delta)
  z=z.clip(.024,.976)+np.random.default_rng(77).normal(0,.0000001,z.shape)
 return z.round(5)
# Editorial tags and questions are separate from the scoring model.
data=json.load(open('atlas/relationships.json'))
assert data['order']==[r['id'] for r in v]
groups=data['topics']; paths=data['paths']
tags=np.array([[i in group for group in groups.values()] for i in range(n)])
assert tags.any(1).all()
concept=cosine_similarity(tags)
# A specific shared topic still counts even for views with many tags.
concept=.65*concept+.35*(concept>0)
steps=np.zeros((n,n))
for i,j,_ in paths:steps[i,j]=steps[j,i]=1
related=(steps@steps>0)&(concept>0)
steps=np.maximum(steps,.45*related)
# A single checked item is not a rejection of every other item on the list.
clean=x.copy()
for j,col in enumerate(cols):
 if col['multi']:clean[:,j]=np.maximum(0,clean[:,j])
belief=cosine_similarity(clean)
both=(x>0).astype(int)@(x>0).astype(int).T>0
np.fill_diagonal(both,False)
belief[~both]*=.25
np.fill_diagonal(belief,1)
baseline=json.load(open('atlas/original.json'))
variants={'Original':None,'Answers':[.75,.15,.1],'Topics':[.25,.60,.15],'Questions':[.30,.20,.50],'Blend':[.50,.30,.20],'Bridge':[.4,.35,.25],'Context':[.45,.4,.15]}
pairs=np.triu_indices(n,1)
def metrics(z):
 d=cdist(z,z);np.fill_diagonal(d,10)
 top=d.argsort()[:,:5]
 def fidelity(matrix):
  # fraction of maximum local positive similarity captured among five neighbors
  m=matrix.copy();np.fill_diagonal(m,0)
  return np.take_along_axis(m,top,axis=1).sum()/np.sort(m)[:,-5:].sum()
 hop=np.array([d[a,b] for a,b,_ in paths])
 return [round(float(100*fidelity(m)),1) for m in (np.maximum(0,raw)*both,concept)]+[int(sum(hop<=.16)),round(float(d[98,100]),3),int(sum((belief[pairs]<-.25)&(d[pairs]<.08))),round(float(d.min()),4)]
def swaps(z):
 a=z.copy()
 dist=cdist(a,a);np.fill_diagonal(dist,10)
 graph=np.zeros_like(dist)
 np.put_along_axis(graph,dist.argsort()[:,:5],np.array([1,.9,.8,.7,.6]),axis=1)
 graph+=graph.T.copy()
 target=(s>=np.sort(s)[:,-6,None])*.35+s-.6*(belief<-.1)
 target=(target+target.T)/2;np.fill_diagonal(target,0)
 for it in range(120):
  gain=graph@target
  x=np.diag(gain)
  improvement=gain+gain.T-x[:,None]-x[None,:]+2*graph*target
  i,j=np.unravel_index(improvement.argmax(),improvement.shape)
  if improvement[i,j]<.0001:break
  a[[i,j]]=a[[j,i]]
  graph[[i,j]]=graph[[j,i]]
  graph[:,[i,j]]=graph[:,[j,i]]
 return a
results={}
for name,weights in variants.items():
 if weights is None:z=np.array(baseline['xy']);s=.7*raw+.2*cosine_similarity(t)+.1*cosine_similarity(f)
 else:
  a,b,c=weights
  s=a*belief+b*concept+c*steps
  np.fill_diagonal(s,1)
  D=np.sqrt(np.maximum(0,2-2*s))
  candidates=[]
  for perp in (8,18,30):
   for seed in (7,21):
    y=TSNE(metric='precomputed',init='random',perplexity=perp,random_state=seed,method='exact',max_iter=1100,learning_rate=20).fit_transform(D.copy()).astype(float)
    y=spread(y)
    y=swaps(spread(.72*y+.28*y.argsort(0).argsort(0)/n))
    if metrics(y)[-1]<=.04:continue
    dist=cdist(y,y)
    # Reward compact local groups, penalize very long editorial hops.
    merit=(np.maximum(0,s)*np.exp(-dist/.12)).sum()-2*sum(max(0,dist[i,j]-.16) for i,j,_ in paths)
    candidates.append((merit,y))
  z=max(candidates,key=lambda r:r[0])[1]
 results[name]=(z,s)

def connections(z,s):
 dist=cdist(z,z)
 # A pair can have several reasons. Draw the most specific one first.
 edges=[]
 for i,j in zip(*pairs):
  if dist[i,j]>.16:continue
  kind=2 if steps[i,j]==1 else 0 if both[i,j] and belief[i,j]>=.28 else 1 if concept[i,j]>0 else -1
  if kind<0:continue
  edges.append((int(i),int(j),kind))
 edges.sort(key=lambda e:(e[2]==2, s[e[:2]]-.95*dist[e[:2]]),reverse=True)
 degree=np.zeros(n)
 chosen=[]
 for i,j,k in edges:
  if k!=2 and min(degree[i],degree[j])>=3:continue
  if k!=2 and max(degree[i],degree[j])>=6 and min(degree[i],degree[j])>0:continue
  chosen.append([i,j,k])
  degree[[i,j]]+=1
 return chosen
layouts={}
for name,(z,s) in results.items():
 links=[[*p,0] for p in baseline['links']] if name=='Original' else connections(z,s)
 lonely=set(range(n))-set(i for e in links for i in e[:2])
 print(name,metrics(z),len(links),'isolated',lonely,'AI',[(i,j,k) for i,j,k in links if 98 in [i,j]])
 layouts[name]=dict(xy=z.tolist(),links=links)
default='Blend'
z,s=results[default]
rankings=[]
for i in range(n):
 adjacent=[j if i==a else a for a,j,_ in layouts[default]['links'] if i in (a,j)]
 candidates=[j for j in range(n) if i!=j and (steps[i,j]==1 or concept[i,j]>0 or (both[i,j] and belief[i,j]>=.28))]
 rankings.append(sorted(candidates,key=lambda j:(steps[i,j]==1,j in adjacent,s[i,j]),reverse=True)[:5])
stars=[dict(id=r['id'],name=r['name'],xy=z[i].tolist(),near=rankings[i],
  signals={str(j):float(cols[j]['weights'][i]) for j in np.flatnonzero(x[i])}) for i,r in enumerate(v)]
labels=[dict(topic=r['topic'],text=(r['question']+' — '+r['label'] if r['option'] in ('yes','no','both','neither') else r['label'])) for r in cols]
def module(file,**obj):
 with open('site/'+file+'.mjs','w') as out:
  out.write('// Generated by atlas/layout.py.\n')
  for key,value in obj.items():
   out.write('export const '+key+'='+json.dumps(value,ensure_ascii=False,separators=(',',':'))+';\n')
module('stars',stars=stars,labels=labels,links=layouts[default]['links'],groups=groups,paths=paths)
module('layouts',layouts={k:dict(**l,weights=variants[k]) for k,l in layouts.items() if k!=default})
def name(i):
 return v[i]['name']+(' ('+v[i]['family']+')' if i in (34,83) else '')
with open('atlas/AUDIT.md','w') as out:
 def row(*values):print('|',' | '.join(map(str,values)),'|',file=out)
 print('# Atlas comparison\n\nEach row uses the same 107 profiles. See [the method](README.md) for assumptions and limitations.\n',file=out)
 row('Layout','Answers / topics / paths','Answer fit','Topic fit','Short paths (of 66)','Isolated','AI gap','Lines')
 row(*['---']*8)
 for k,(coords,_) in results.items():
  a,b,h,g,*_=metrics(coords)
  edges=layouts[k]['links']
  isolated=n-len(set(i for e in edges for i in e[:2]))
  row(k,' / '.join(str(round(100*q)) for q in variants[k]) if variants[k] else 'Old model',f'{a}%',f'{b}%',h,isolated,f'{100*g:.1f}%',len(edges))
 print('\n## All views\n\nThe answer column gives the closest profile with a shared supporting answer and cleaned cosine of at least 0.28. An empty entry means insufficient evidence. Arrows refer to the numbered thought experiments below. A missing arrow means no particular step was proposed.\n',file=out)
 row('View','Closest by answers','Shared topics','Steps','Lines before → after')
 row(*['---']*5)
 for i in range(n):
  friends=[j for j in range(n) if both[i,j] and belief[i,j]>=.28]
  match=name(max(friends,key=lambda j:belief[i,j])) if friends else '—'
  topics=', '.join(k for k,g in groups.items() if i in g)
  hops=', '.join(('→' if a==i else '←')+str(k) for k,(a,b,_) in enumerate(paths,1) if i in (a,b))
  degree=lambda k:sum(i in e[:2] for e in layouts[k]['links'])
  row(name(i),match,topics,hops or '—',str(degree('Original'))+' → '+str(degree(default)))
 print('\n## Possible next questions\n',file=out)
 for k,(i,j,question) in enumerate(paths,1):
  print(f'{k}. **{name(i)} → {name(j)}**  {question}',file=out)
