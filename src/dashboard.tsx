import { mistakeReviewPlan } from './remediation';
import { ArrowDownRight, ArrowRight, BookOpen, CalendarDays, ChartNoAxesColumnIncreasing, Check, ChevronRight, Clock3, GraduationCap, Headphones, Layers3, ListChecks, Mic, PenLine, RotateCcw, Target, Type } from 'lucide-react';
import { lessons } from './lessons';
import { program } from './program';
import { grammar } from './grammar';
import { skills, type Skill } from './model';
import { day, dueWords, type State } from './state';
import { type Context, duration, formatDate, PageTitle, Pill, Progress, tx } from './ui';

export const skillIcons = {reading:BookOpen,listening:Headphones,speaking:Mic,writing:PenLine,grammar:Type,vocabulary:Layers3};
export const currentLesson=(s:State)=>lessons.find(l=>!s.completed[l.id])??lessons.at(-1)!;
export const openMistakes=(s:State)=>Object.values(s.mistakes).filter(m=>!m.resolved);
export const stats=(s:State)=>{
 const visits=Object.values(s.activity), attempts=Object.values(s.results).sort((a,b)=>b.at-a.at);
 const words=Object.values(s.words).filter(w=>!w.deleted);
 const weaknesses=Object.entries(openMistakes(s).reduce<Record<string,number>>((a,m)=>({...a,[m.q.rule??m.q.skill]:(a[m.q.rule??m.q.skill]??0)+1}),{})).sort((a,b)=>b[1]-a[1]);
 return {visits,attempts,words,weaknesses,completed:Object.keys(s.completed).filter(id=>lessons.some(l=>l.id===id)).length,minutes:Math.floor(visits.reduce((a,v)=>a+(v.seconds??0),0)/60)};
};

function SkillRows({ctx}:{ctx:Context}){
 const {visits}=stats(ctx.state);
 return <div className="skill-rows">{(Object.keys(skills) as Skill[]).map(skill=>{
  const Icon=skillIcons[skill];
  const entries=visits.filter(v=>v.skill===skill&&v.success!==undefined);
  const logged=visits.filter(v=>v.skill===skill&&v.success===undefined&&!v.seconds).length;
  const percent=entries.length?Math.round(100*entries.filter(v=>v.success).length/entries.length):0;
  return <div className="skill-row" key={skill}><div className="skill-icon"><Icon size={15}/></div><span>{tx(skills[skill],ctx.lang)}</span>
   {skill==='speaking'||skill==='writing'?<strong className="self-reported">{logged?logged+' '+ctx.t('վարժանք','logged'):'—'}</strong>:<><Progress value={percent}/><strong>{entries.length?percent+'%':'—'}</strong></>}</div>;
 })}</div>;
}
function AttemptRows({ctx,max=5}:{ctx:Context;max?:number}){
 const {attempts}=stats(ctx.state);
 return attempts.length?<div className="attempts">{attempts.slice(0,max).map(r=><div key={r.id} className="attempt"><div className="icon-badge purple"><ListChecks size={17}/></div><div><b>{r.name}</b><small>{formatDate(r.at,ctx.lang)}</small></div><Pill tone={r.score/r.total>=.8?'olive':'beige'}>{r.score}/{r.total}</Pill></div>)}</div>:
 <div className="quiet-empty"><ListChecks size={19}/><p>{ctx.t('Արդյունքները կհայտնվեն առաջին ստուգումից հետո։','Results appear after your first assessment.')}</p><a className="text-link" href="#/tests/diagnostic">{ctx.t('Անցնել ախտորոշիչ թեստը','Take the diagnostic')}<ChevronRight size={15}/></a></div>;
}
const plans:Record<number,number[]>={30:[15,5,5,5],45:[20,10,10,5],60:[30,10,10,10]};
export function Dashboard({ctx}:{ctx:Context}){
 const {state,t,lang}=ctx, s=stats(state), next=currentLesson(state), recent=state.lastLesson?.id===next.id?state.lastLesson.tab:'';
 const module=program[next.module-1], due=dueWords(state).length;
 const lastId=Object.entries(state.completed).sort(([,a],[,b])=>b-a)[0]?.[0];
 const last=lessons.find(l=>l.id===lastId);
 const lessonPath='/lesson/'+next.id+(recent&&recent!=='overview'?'/'+recent:'');
 const date=formatDate(Date.now(),lang,true);
 const today=day();
 const doneCount=Object.values(state.completed).filter(at=>day(at)===today).length;
 const reviewed=s.words.some(w=>w.history.some(h=>day(h.at)===today));
 const grammarDone=s.visits.some(v=>v.skill==='grammar'&&v.success===true&&day(v.at)===today);
 const speechDone=s.visits.some(v=>v.skill==='speaking'&&!v.seconds&&day(v.at)===today);
 const dueMistakes=mistakeReviewPlan(state).filter(item=>item.review.nextAt!<=Date.now()).length;
 const focus=s.weaknesses[0]?.[0];
 const focusRule=grammar.find(g=>g.id===focus);
 const items=[
  {name:t('Հիմնական դաս','Core lesson'),sub:tx(next.title,lang),Icon:BookOpen,tone:'purple',to:lessonPath,done:doneCount>0},
  {name:t('Բառերի կրկնություն','Vocabulary review'),sub:due?due+' '+t('բառ է սպասում','words due'):t('Անձնական բառարան','Personal dictionary'),Icon:RotateCcw,tone:'olive',to:'/review',done:reviewed},
  {name:t('Քերականական վարժանք','Grammar practice'),sub:dueMistakes?dueMistakes+' '+t('թեմա կրկնության համար','topics due for review'):focusRule?.title??grammar.find(g=>g.id===next.rules[0])?.title,Icon:Type,tone:'beige',to:dueMistakes?'/lesson/'+next.id+'/practice':focus?'/mistakes':'/grammar/'+next.rules[0],done:grammarDone&&!dueMistakes},
  {name:t('Խոսքի վարժանք','Speaking practice'),sub:t('Կարճ բանավոր պատասխան','Short spoken response'),Icon:Mic,tone:'pink',to:'/speaking/'+next.id,done:speechDone},
 ];
 const numbers=[
  {label:t('Դասընթացի առաջընթաց','Course progress'),value:s.completed+' / '+lessons.length,detail:t('Ավարտված հասանելի դասեր','Available lessons complete'),Icon:ChartNoAxesColumnIncreasing,tone:'purple',to:'/path'},
  {label:t('Բառեր բառարանում','Words in dictionary'),value:s.words.length,detail:t('Անձնական բառապաշար','Personal vocabulary'),Icon:Layers3,tone:'olive',to:'/dictionary'},
  {label:t('Սպասում են կրկնության','Due for review'),value:due,detail:t('Այսօրվա կրկնության ցանկը','Today’s review queue'),Icon:RotateCcw,tone:'beige',to:'/review'},
 ];
 return <div className="dashboard">
 <PageTitle title={state.profile.name?t('Բարի գալուստ, ','Welcome, ')+state.profile.name:t('Բարի գալուստ','Welcome back')} description={t('Քո անգլերենի դասընթացը՝ A2 մակարդակից դեպի B1։','Your English learning plan, from A2 to B1.')} action={<div className="date-chip"><CalendarDays size={17}/>{date}</div>}/>
 <div className="dash-grid">
  <section className="hero">
   <div className="hero-art" aria-hidden="true"/>
   <div className="hero-content">
    <Pill><BookOpen size={14}/>{t('ՄՈԴՈՒԼ','MODULE')} {String(module.id).padStart(2,'0')}<span className="pill-divider"/> {module.level}</Pill>
    <h2>{module.title.en}</h2>
    <p>{tx(next.title,lang)}</p>
    <a className="btn primary" href={'#'+lessonPath}>{s.completed||recent?t('Շարունակել դասը','Continue lesson'):t('Սկսել դասը','Start lesson')}<ArrowRight size={17}/></a>
    <div className="hero-caption"><Clock3 size={14}/> 30–60 {t('րոպե','min')} <span>·</span> {t('Դաս','Lesson')} {lessons.filter(l=>l.module===module.id).indexOf(next)+1} / 4</div>
   </div>
  </section>
  <section className="panel plan">
   <div className="section-head"><div><h2>{t('Այսօրվա ծրագիրը','Today’s plan')}</h2><p>{t('Քո հաջորդ քայլերը','Your next steps')}</p></div><Pill tone="beige"><Clock3 size={13}/>{duration(state.profile.minutes,ctx)}</Pill></div>
   <div className="plan-list">{items.map(({name,sub,Icon,tone,to,done},i)=><a href={'#'+to} key={name} className="plan-item">
    <div className={'icon-badge '+tone}>{done?<Check size={17}/>:<Icon size={17}/>}</div><div><b>{name}</b><small>{sub}</small></div><span className="plan-time">{duration(plans[state.profile.minutes][i],ctx)}</span><ChevronRight size={14}/></a>)}</div>
  </section>
  <div className="stats-strip">{numbers.map(({label,value,detail,Icon,tone,to},i)=><a className="panel stat" href={'#'+to} key={label}>
   <div className="stat-top"><span className={'icon-badge '+tone}><Icon size={18}/></span><ArrowDownRight size={17}/></div>
   <div className="stat-value">{value}</div><b>{label}</b>{i===0?<Progress value={100*s.completed/lessons.length}/>:<small>{detail}</small>}</a>)}</div>
  <section className="review-tile">
    <div className="review-icon"><RotateCcw size={22}/></div><div><h2>{t('Ամրապնդիր բառապաշարդ','Build lasting vocabulary')}</h2><p>{due?due+' '+t('քարտ պատրաստ է կրկնության։','cards are ready for review.'):t('Պահիր նոր բառեր՝ քարտերով կրկնելու համար։','Save new words to practise with flashcards.')}</p>
    <a className="text-link" href={due?'#/review':'#/dictionary'}>{due?t('Սկսել կրկնությունը','Start review'):t('Բացել բառարանը','Open dictionary')}<ArrowRight size={16}/></a></div>
  </section>
  <section className="panel skill-panel"><div className="section-head"><div><h2>{t('Լեզվական հմտություններ','Language skills')}</h2><p>{t('Վարժանքների արդյունքները՝ ըստ հմտության','Practice results by skill')}</p></div><a className="text-link" href="#/progress">{t('Մանրամասներ','Details')}<ChevronRight size={16}/></a></div><SkillRows ctx={ctx}/></section>
  <div className="dash-stack">
   <section className="panel recent-panel"><div className="section-head"><div><h2>{t('Վերջին արդյունքները','Recent results')}</h2></div><a className="icon-button" aria-label={t('Թեստեր','Assessments')} href="#/tests"><ArrowRight size={17}/></a></div><AttemptRows ctx={ctx} max={3}/></section>
   <section className="panel focus-panel"><div className="section-head"><h2>{t('Անհատական կրկնություն','Personal focus')}</h2><Target size={18}/></div><p>{focus?focusRule?.title??(skills[focus as Skill]?tx(skills[focus as Skill],lang):focus):t('Առաջարկները հիմնվում են քո պատասխանների վրա։','Recommendations will use your exercise answers.')}</p><a className="text-link" href="#/mistakes">{t('Բացել սխալների մատյանը','Open mistake journal')}<ChevronRight size={15}/></a></section>
  </div>
  <section className="panel activity-preview"><div className="section-head"><div><h2>{t('Ուսումնական պատմություն','Study activity')}</h2><p>{last?t('Վերջին ավարտված դասը՝ ','Last completed lesson: ')+last.title[lang]:t('Դեռ ավարտված դաս չկա։','No completed lessons yet.')}</p></div><a className="text-link" href="#/progress">{t('Բոլորը','View all')}<ChevronRight size={15}/></a></div><ActivityRows ctx={ctx} max={4}/></section>
 </div></div>;
}

function ActivityRows({ctx,max=12}:{ctx:Context;max?:number}){
 const {visits}=stats(ctx.state);
 const grouped=new Map<string,{at:number;seconds:number;count:number}>();
 visits.forEach(v=>{const key=day(v.at),row=grouped.get(key)??{at:v.at,seconds:0,count:0};row.seconds+=v.seconds??0;row.count+=Number(!v.seconds);grouped.set(key,row);});
 const items=[...grouped.entries()].sort(([a],[b])=>b.localeCompare(a)).slice(0,max);
 return items.length?<div className="attempts">{items.map(([id,row])=><div className="attempt" key={id}><span className="icon-badge olive"><CalendarDays size={17}/></span><div><b>{formatDate(row.at,ctx.lang,true)}</b><small>{row.count} {ctx.t('ուսումնական գործողություն','study actions')}</small></div><Pill tone="beige">{duration(Math.round(row.seconds/60),ctx)}</Pill></div>)}</div>:<p className="muted">{ctx.t('Գրանցված պարապմունքներ դեռ չկան։','No study sessions recorded yet.')}</p>;
}

export function Analytics({ctx}:{ctx:Context}){
 const {t,state,lang}=ctx,m=stats(state);
 const mastered=m.words.filter(w=>w.step>=4).length;
 const retentionEvents=m.words.flatMap(w=>w.history.slice(1));
 const retention=retentionEvents.length?Math.round(100*retentionEvents.filter(h=>h.grade>0).length/retentionEvents.length):null;
 return <><PageTitle eyebrow={t('ԻՄ ՏԱՐԱԾՔԸ','YOUR SPACE')} title={t('Առաջընթաց','Progress')} description={t('Դասերը, պահպանված բառերը և գնահատումները՝ մեկ տեղում։','Lesson completion, vocabulary retention and assessments.')}/>
 <div className="stats-strip analytics-stats">{[[t('Ավարտված դասեր','Completed lessons'),m.completed+'/'+lessons.length],[t('Ուսումնական ժամանակ','Study time'),duration(m.minutes,ctx)],[t('Ամրապնդված բառեր','Established words'),mastered],[t('Հիշողության կայունություն','Recall rate'),retention===null?'—':retention+'%']].map(([label,value])=><div className="panel stat" key={label}><span className="icon-badge purple"><ChartNoAxesColumnIncreasing size={18}/></span><div className="stat-value">{value}</div><b>{label}</b></div>)}</div>
 <div className="two-col"><section className="panel content-panel"><h2>{t('Լեզվական հմտություններ','Language skills')}</h2><SkillRows ctx={ctx}/><p className="muted small">{t('Տոկոսը ստուգվող պատասխանների ճշգրտությունն է։ Գրավոր և բանավոր խոսքի համար երևում է կատարված վարժանքների քանակը։','Percentages show accuracy on graded responses. Writing and speaking show the number of logged practice tasks.')}</p></section>
 <section className="panel content-panel"><h2>{t('Թեստերի արդյունքներ','Assessment results')}</h2><AttemptRows ctx={ctx} max={12}/><p className="muted small">{t('Դասերի տոկոսը չի արտահայտում CEFR մակարդակը։','Course completion and CEFR proficiency are separate measures.')}</p></section>
 <section className="panel content-panel"><h2>{t('Հաճախակի սխալներ','Recurring difficulties')}</h2>{m.weaknesses.length?m.weaknesses.map(([id,count])=><a className="attempt" key={id} href={grammar.some(r=>r.id===id)?'#/grammar/'+id:'#/mistakes'}><span>{grammar.find(r=>r.id===id)?.title??(skills[id as Skill]?tx(skills[id as Skill],lang):id)}</span><Pill>{count}</Pill></a>):<p className="muted">{t('Չլուծված սխալներ չկան։','No unresolved mistakes.')}</p>}</section>
 <section className="panel content-panel"><h2>{t('Ուսումնական պատմություն','Study activity')}</h2><ActivityRows ctx={ctx}/></section></div></>;
}
