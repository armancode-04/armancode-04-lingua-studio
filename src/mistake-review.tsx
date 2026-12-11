import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { mistakeReviewPlan, rescheduleMistake, type ReviewItem } from './remediation';
import { formatDate, Quiz, type Context } from './ui';

export function MistakeReviewBlock({ctx,lessonId}:{ctx:Context;lessonId?:string}){
 const {t}=ctx;
 const [session,setSession]=useState<ReviewItem[]>([]);
 const now=Date.now();
 const plan=mistakeReviewPlan(ctx.state,lessonId), due=plan.filter(item=>item.review.nextAt!<=now);
 if(!session.length&&!plan.length) return null;
 return <section className="callout">
 <h3>{t('Կրկնություն ըստ քո սխալների','Review from your mistakes')}</h3>
 {session.length?
 <Quiz ctx={ctx} questions={session.map(item=>item.question)} source="Spaced mistake review" canRetry={false}
  onAnswer={(q,correct,at)=>ctx.change(s=>{
   const item=session.find(entry=>entry.question.id===q.id);
   return item?rescheduleMistake(s,item,correct,at):s;
  })}/>:
 due.length?
 <><p>{due.length} {t('թեմա պատրաստ է կրկնության։','topics are due for review.')}</p>
 <button type="button" className="btn secondary" onClick={()=>setSession(due.slice(0,3))}><RotateCcw size={16}/>{t('Սկսել կրկնությունը','Start spaced review')}</button></>:
 <p>{t('Հաջորդ կրկնությունը՝ ','Next review: ')}{formatDate(plan[0].review.nextAt!,ctx.lang)}</p>}
 </section>;
}
