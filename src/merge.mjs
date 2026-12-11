const newer = (a,b) => (a?.at ?? 0) > (b?.at ?? 0) ? a : b ?? a;
const mergeMap = (a,b,pick) => Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].sort()
  .map(k=>[k, a[k]===undefined ? b[k] : b[k]===undefined ? a[k] : pick(a[k],b[k])]));
const mergeWord = (a,b) => {
 const history = mergeMap(Object.fromEntries(a.history.map(x=>[x.id,x])),Object.fromEntries(b.history.map(x=>[x.id,x])),newer);
 const aGrade=a.history.at(-1)?.at??0;
 const bGrade=b.history.at(-1)?.at??0;
 const scheduling=aGrade===bGrade?newer(a,b):aGrade>bGrade?a:b;
 const attempts=Object.values(history).sort((x,y)=>x.at-y.at);
 return {...newer(a,b),due:scheduling.due,step:scheduling.step,lapses:attempts.filter(x=>!x.grade).length,history:attempts};
};

export function mergeStates(a,b){
 if(!a) return b;
 if(!b) return a;
 const lastLesson=newer(a.lastLesson,b.lastLesson);
 return {
  version:1,touched:Math.max(a.touched,b.touched),profile:newer(a.profile,b.profile),
  completed:mergeMap(a.completed,b.completed,Math.max),
  ...(lastLesson && {lastLesson}),
  sections:mergeMap(a.sections,b.sections,Math.max),words:mergeMap(a.words,b.words,mergeWord),
  mistakes:mergeMap(a.mistakes,b.mistakes,(x,y)=>Math.max(x.at,x.resolved??0,x.review?.at??0)>Math.max(y.at,y.resolved??0,y.review?.at??0)?x:y),
  results:mergeMap(a.results,b.results,newer),activity:mergeMap(a.activity,b.activity,newer),
  notes:mergeMap(a.notes,b.notes,newer),drafts:mergeMap(a.drafts,b.drafts,newer),writing:mergeMap(a.writing,b.writing,newer),
 };
}
