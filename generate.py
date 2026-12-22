import random,itertools
random.seed(21)
def find(options,rows,k):
 for _ in range(20000):
  pick=random.sample(rows,k)
  masks=[row[1] for row in pick]
  if len(set(map(tuple,masks))) != k:continue
  if any(all(m[i] for m in masks) for i in range(1,len(options))):continue
  if any(not any(all(m[i] for m in masks if m!=x) for i in range(1,len(options))) for x in masks):continue
  return [p[0] for p in pick]
def bank(options,rows,k):
 ans=[]
 while len(ans)<10:
  t=find(options,rows,k)
  if not t:break
  ans.append(t)
 return ans
o=list(itertools.permutations(range(5)))
r=[]
for i,j in itertools.permutations(range(5),2):
 for k,f in enumerate([lambda x,y:x<y,lambda x,y:x==y-1,lambda x,y:abs(x-y)==2,lambda x,y:abs(x-y)>1,lambda x,y:abs(x-y)==3]):
  if f(i,j):r.append(([i,j,k],[f(p.index(i),p.index(j)) for p in o]))
print('export const trains=',bank(o,r,5))
o=list(itertools.permutations(range(6),4))
def score(p,q):
 a=sum(x==y for x,y in zip(p,q))
 return (a,len(set(p)&set(q))-a)
r=[([*p,*score(p,o[0])],[score(p,q)==score(p,o[0]) for q in o]) for p in o if score(p,o[0])[0]<2]
print('export const pins=',bank(o,r,5))
o=list(itertools.combinations(range(7),3))
r=[([*p,len(set(p)&set(o[0]))],[len(set(p)&set(q))==len(set(p)&set(o[0])) for q in o]) for p in o if len(set(p)&set(o[0])) in [1,2]]
print('export const cargo=',bank(o,r,5))
