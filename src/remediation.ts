import { grammar } from './grammar';
import { lessons } from './lessons';
import type { Question } from './model';
import type { Mistake, MistakeReview, State } from './state';

const intervals = [1, 3, 7, 14, 30];
const dayMs = 86400000;
export const initialMistakeReview = (at:number):MistakeReview => ({stage:0, nextAt:at+dayMs, at});

const canReview = (q:Question) => q.skill==='grammar' || q.skill==='vocabulary';
const topic = (q:Question) => q.rule ? 'rule:'+q.rule : 'item:'+q.id;

export type ReviewItem = {mistake:Mistake; question:Question; review:MistakeReview};

export function mistakeReviewPlan(state:State, lessonId?:string) {
 const groups=new Map<string,Mistake>();
 for(const mistake of Object.values(state.mistakes)) {
  if(!canReview(mistake.q)) continue;
  const key=topic(mistake.q);
  const previous=groups.get(key);
  if(!previous || (mistake.review?.at??mistake.at) >= (previous.review?.at??previous.at)) groups.set(key,mistake);
 }
 const lesson=lessons.find(item=>item.id===lessonId);
 const priorPractice=lessons.filter(item=>state.completed[item.id]).flatMap(item=>item.practice);
 const pool=[...(lesson?.review??[]),...priorPractice,...grammar.flatMap(rule=>rule.practice)];
 const items:ReviewItem[]=[];
 for(const mistake of groups.values()) {
  if(!mistake.review&&mistake.resolved) continue;
  const review=mistake.review??initialMistakeReview(mistake.at);
  if(review.nextAt===null) continue;
  const similar=[...new Map(pool.filter(q=>topic(q)===topic(mistake.q)&&q.id!==mistake.q.id).map(q=>[q.id,q])).values()];
  items.push({mistake,question:similar.length?similar[review.stage%similar.length]:mistake.q,review});
 }
 return items.sort((a,b)=>a.review.nextAt!-b.review.nextAt!);
}

export function rescheduleMistake(state:State,item:ReviewItem,correct:boolean,at:number):State {
 const current=state.mistakes[item.mistake.id];
 if(!current || (current.review?.at??current.at)>item.review.at) return state;
 const stage=correct?item.review.stage+1:0;
 const review={stage,at,nextAt:stage<intervals.length?at+intervals[stage]*dayMs:null};
 const mistakes={...state.mistakes};
 for(const [id,m] of Object.entries(mistakes)) {
  if(topic(m.q)!==topic(current.q)) continue;
  mistakes[id]={...m,review,resolved:correct?at:undefined};
 }
 return {...state,mistakes};
}
