import { checkpointRead, checkpointListen, checkpointQuestions, checkpointSpeaking, checkpointWriting } from './checkpoint';
import { MistakeReviewBlock } from './mistake-review';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ClipboardCheck, Clock3, Headphones, Layers3, ListChecks, Mic, PenLine, Type } from 'lucide-react';
import { lessons } from './lessons';
import { program } from './program';
import { grammar } from './grammar';
import { pair, question, type Lesson, type ProductionTask, type Skill } from './model';
import { newStudyWord, recordEntry, uid } from './state';
import { Audio, ClickText, Empty, GrammarBlock, PageTitle, Pill, Progress, Quiz, Speaking, Writing, WordCard, type Context, go, tx, useActivityTimer } from './ui';

const tabs = [
 ['overview',pair('Նպատակներ','Objectives'),BookOpen],['vocabulary',pair('Բառապաշար','Vocabulary'),Layers3],
 ['grammar',pair('Քերականություն','Grammar'),Type],['reading',pair('Ընթերցում','Reading'),BookOpen],
 ['listening',pair('Լսողություն','Listening'),Headphones],['speaking',pair('Խոսք','Speaking'),Mic],
 ['writing',pair('Գրավոր խոսք','Writing'),PenLine],['practice',pair('Վարժանք','Practice'),ListChecks],
 ['assessment',pair('Ստուգում','Assessment'),ClipboardCheck],
] as const;

export function Path({ctx,moduleId}:{ctx:Context;moduleId?:string}){
 const {t,lang,state}=ctx;
 const done=lessons.filter(l=>state.completed[l.id]).length;
 const initial=Number(moduleId)||lessons.find(l=>!state.completed[l.id])?.module||1;
 const [expanded,setExpanded]=useState(initial);
 return <><PageTitle eyebrow={t('ԴԱՍԸՆԹԱՑ','COURSE')} title={t('Ուսումնական ուղի','Learning path')} description={t('16 մոդուլ՝ հիմունքներից մինչև ինքնուրույն հաղորդակցություն։','16 modules from the foundations to independent communication.')} action={<Pill>A2 → B1</Pill>}/>
 <section className="panel path-summary"><div><b>{t('Հասանելի դասերի առաջընթաց','Available lesson progress')}</b><p>{done} / {lessons.length} {t('ավարտված դաս','lessons complete')}</p></div><Progress value={done/lessons.length*100}/></section>
 <section className="panel content-panel">
 <h2>{t('Անհատական ճանապարհ դեպի B1','Your path to B1')}</h2>
 <ol className="route-stages">
 <li><b>A2</b> {t('Առօրյա շփում, ընտանիք, տուն և անցյալի դեպքեր։','Everyday exchanges, family, home and past events.')} <a className="text-link" href="#/tests/a2-checkpoint">{t('Ստուգել անցած նյութը','Check the material covered')}<ArrowRight size={14}/></a></li>
 <li><b>A2+</b> {t('Համեմատել փորձառությունները, նկարագրել ապագա ծրագրերը և քաղաքավարի խնդրանք հայտնել։','Compare experiences, describe future plans and make polite requests.')} <Pill tone="beige">{t('Նախատեսված','Planned')}</Pill></li>
 <li><b>B1</b> {t('Հիմնավորել տեսակետը, կապակցված պատմել դեպքերը և գրել ըստ իրավիճակի։','Explain a viewpoint, tell a connected story and write for the situation.')} <a className="text-link" href="#/tests/b1">{t('Փորձնական առաջադրանքներ','Practice tasks')}<ArrowRight size={14}/></a></li>
 </ol></section>
 <div className="path-list">{program.map(mod=>{
  const items=lessons.filter(l=>l.module===mod.id),completed=items.filter(l=>state.completed[l.id]).length;
  return <section className="panel module" key={mod.id}>
  <button className="module-toggle" onClick={()=>setExpanded(expanded===mod.id?0:mod.id)} aria-expanded={expanded===mod.id}>
   <span className={'module-number '+(mod.available?'available':'')}>{String(mod.id).padStart(2,'0')}</span><span className="module-label"><b>{tx(mod.title,lang)}</b>{lang==='hy'&&<small>{mod.title.en}</small>}</span>
   <Pill tone={mod.available?'olive':'beige'}>{mod.available?completed+'/'+items.length:t('Նախատեսված','Planned')}</Pill>
   <ChevronDown size={19} className={expanded===mod.id?'flipped':''}/>
  </button>
  {expanded===mod.id&&<div className="module-body"><p>{lang==='hy'?mod.goal:mod.title.en+' · '+mod.grammar}</p>
   <div className="chips"><Pill>{mod.level}</Pill><Pill tone="beige">{mod.grammar}</Pill></div>
   {mod.available?<><div className="module-lessons">{items.map((lesson,i)=>{
    const last=Object.values(state.results).filter(r=>r.category===lesson.id).sort((a,b)=>b.at-a.at)[0];
    return <a href={'#/lesson/'+lesson.id} key={lesson.id}><span className={'icon-badge '+(state.completed[lesson.id]?'olive':'purple')}>{state.completed[lesson.id]?<Check size={16}/>:<BookOpen size={16}/>}</span><div><b>{i+1}. {tx(lesson.title,lang)}</b><small>{last?last.score+'/'+last.total:lesson.rules.map(id=>grammar.find(r=>r.id===id)?.title).filter(Boolean).join(' · ')}</small></div><ArrowRight size={17}/></a>;
   })}</div>{mod.id<=2?<a className="btn secondary" href={'#/tests/module-'+mod.id}><ClipboardCheck size={16}/>{t('Մոդուլի ամփոփիչ թեստ','Module assessment')}</a>:<p className="muted small">{t('Մոդուլի հաջորդ դասերն ու ամփոփիչ թեստը դեռ նախատեսված են։','More lessons and the module assessment are planned.')}</p>}</>:
   <div className="callout"><p>{t('Այս մոդուլի դասերը դեռ հասանելի չեն։','Lessons for this module are planned.')}</p>{lang==='hy'&&<p>{mod.vocabulary} · {mod.assessment}</p>}</div>}
  </div>}</section>;
 })}</div></>;
}
export function LessonView({ctx,id,section}:{ctx:Context;id:string;section?:string}){
 const lesson=lessons.find(l=>l.id===id);
 if(!lesson)return <Empty ctx={ctx} title={ctx.t('Դասը չի գտնվել','Lesson not found')} action={{label:ctx.t('Ուսումնական ուղի','Learning path'),path:'/path'}}/>;
 return <LessonBody key={lesson.id} ctx={ctx} lesson={lesson} section={section}/>;
}
function LessonBody({ctx,lesson,section}:{ctx:Context;lesson:Lesson;section?:string}){
 const {t,lang,state,change}=ctx;
 const current=tabs.findIndex(tab=>tab[0]===section);
 const i=Math.max(0,current), tab=tabs[i][0], skill=(['vocabulary','grammar','reading','listening','writing','speaking'].includes(tab)?tab:undefined) as Skill|undefined;
 const count=tabs.slice(1).filter(([key])=>state.sections[lesson.id+'/'+key]).length;
 useActivityTimer(ctx,lesson.id+'/'+tab,lesson.title.en,skill);
 function mark(inTab=tab){
  change(s=>({...s,sections:{...s.sections,[lesson.id+'/'+inTab]:Date.now()}}));
 }
 function saveResult(score:number,total:number){
  const at=Date.now(), id=uid();
  change(s=>({...s,completed:{...s.completed,[lesson.id]:at},sections:{...s.sections,[lesson.id+'/assessment']:at},
   results:{...s.results,[id]:{id,at,score,total,name:lesson.title.en,category:lesson.id}},
   words:{...s.words,...Object.fromEntries(lesson.words.filter(w=>!s.words[w.id]||s.words[w.id].deleted).map(w=>[w.id,newStudyWord(at)]))}
  }));
 }
 const nextLesson=lessons[lessons.indexOf(lesson)+1];
 return <><a className="back-link" href={'#/path/'+lesson.module}><ArrowLeft size={16}/>{t('Ուսումնական ուղի','Learning path')}</a>
 <PageTitle eyebrow={t('ՄՈԴՈՒԼ','MODULE')+' '+String(lesson.module).padStart(2,'0')+' · A2'} title={lesson.title[lang]} description={lang==='hy'?lesson.title.en:lesson.goal.en} action={<Pill tone="beige"><Clock3 size={14}/>30–60 {t('րոպե','min')}</Pill>}/>
 <section className="panel lesson-nav"><div><span>{t('Դասի ավարտված բաժիններ','Lesson sections complete')}</span><b>{count}/8</b></div><Progress value={count/8*100}/>
 <nav aria-label={t('Դասի բաժիններ','Lesson sections')}>{tabs.map(([key,title,Icon])=><a key={key} className={key===tab?'active':''} href={'#/lesson/'+lesson.id+'/'+key}
  aria-current={key===tab?'page':undefined}>{state.sections[lesson.id+'/'+key]?<Check size={15}/>:<Icon size={15}/>} {tx(title,lang)}</a>)}</nav></section>
 <section key={tab} className={'panel content-panel lesson-panel '+(tab==='vocabulary'?'with-grid':'')}>
 {tab==='overview'&&<><h2>{t('Ուսումնական նպատակներ','Learning objectives')}</h2><p className="intro">{tx(lesson.goal,lang)}</p><div className="chips">{lesson.rules.map(id=><a href={'#/grammar/'+id} key={id}><Pill>{grammar.find(g=>g.id===id)?.title}</Pill></a>)}</div><div className="callout"><b>{lesson.words.length} {t('բառ և արտահայտություն','words and phrases')}</b><p>{t('Կարդա ու լսիր նյութը, հետո փորձիր կիրառել բառերն ու ձևերը քո խոսքում։','Read and listen, then use the words and structures in your own speaking and writing.')}</p></div></>}
 {tab==='vocabulary'&&<><h2>{t('Բառապաշար','Vocabulary')} · {lesson.words.length}</h2><div className="word-grid">{lesson.words.map(word=><WordCard key={word.id} ctx={ctx} word={word}/>)}</div></>}
 {tab==='grammar'&&<>{lesson.rules.map(id=><GrammarBlock id={id} ctx={ctx} key={id}/>)}<Quiz key={lesson.id+'-grammar'} ctx={ctx} questions={lesson.rules.flatMap(id=>grammar.find(g=>g.id===id)?.practice??[])} source={lesson.title.en} finish={()=>mark()}/></>}
 {tab==='reading'&&<><h2>{t('Ընթերցանություն','Reading')}</h2><p className="muted small">{t('Սեղմիր բառի վրա՝ թարգմանությունը տեսնելու համար։','Select a word to see its Armenian translation.')}</p><Audio ctx={ctx} text={lesson.reading.text}/><ClickText ctx={ctx} text={lesson.reading.text} glossary={lesson.glossary}/><Quiz ctx={ctx} questions={lesson.reading.questions} source={lesson.title.en} finish={()=>mark()}/></>}
 {tab==='listening'&&<><h2>{t('Լսողություն','Listening')}</h2><p>{t('Առաջին անգամ լսիր ընդհանուր միտքը հասկանալու համար։ Երկրորդ անգամ ուշադրություն դարձրու մանրամասներին։','Listen first for the main idea, then listen again for details.')}</p><Audio ctx={ctx} text={lesson.listening.text}/><details><summary>{t('Բացել սղագրությունը','Reveal transcript')}</summary><p className="reading-text">{lesson.listening.text}</p></details><Quiz ctx={ctx} questions={lesson.listening.questions} source={lesson.title.en} finish={()=>mark()}/></>}
 {tab==='speaking'&&<Speaking ctx={ctx} task={lesson.speaking} onDone={()=>mark()}/>}
 {tab==='writing'&&<Writing ctx={ctx} id={lesson.id} task={lesson.writing} onDone={()=>mark()}/>}
 {tab==='practice'&&<><MistakeReviewBlock ctx={ctx} lessonId={lesson.id}/>{lesson.review&&<details><summary>{t('Վերհիշիր նախորդ դասերը','Recall earlier lessons')}</summary><Quiz ctx={ctx} questions={lesson.review} source={lesson.title.en+' · Recall'}/></details>}<Quiz ctx={ctx} questions={lesson.practice} source={lesson.title.en} finish={()=>mark()}/></>}
 {tab==='assessment'&&<><h2>{t('Դասի ստուգում','Lesson assessment')}</h2><p>{t('Ավարտիր բոլոր հարցերը։ 80% արդյունքը լավ ուղենիշ է հաջորդ դասի համար։','Answer all questions. A score of 80% is a guide for moving on.')}</p><Quiz ctx={ctx} questions={lesson.assessment} source={lesson.title.en} finish={saveResult} assessment/></>}
 </section>
 <div className="lesson-footer"><a className="btn secondary" href={'#/lesson/'+lesson.id+'/'+tabs[Math.max(0,i-1)][0]}><ArrowLeft size={16}/>{t('Նախորդ բաժինը','Previous section')}</a>
 {i<tabs.length-1?<button className="btn primary" onClick={()=>{if(tab==='vocabulary')mark();go('/lesson/'+lesson.id+'/'+tabs[i+1][0]);}}>{t('Հաջորդ բաժինը','Next section')}<ArrowRight size={16}/></button>
 :state.completed[lesson.id]&&<a className="btn primary" href={nextLesson?.module===lesson.module?'#/lesson/'+nextLesson.id:lesson.module<=2?'#/tests/module-'+lesson.module:'#/tests/a2-checkpoint'}>{nextLesson?.module===lesson.module?t('Հաջորդ դասը','Next lesson'):lesson.module<=2?t('Մոդուլի թեստ','Module assessment'):t('A2 ամփոփիչ ստուգում','A2 checkpoint')}<ArrowRight size={16}/></a>}</div>
 </>;
}

const diagRead=`Rosa studies at a small university near her home. Last term she took the bus each day, but it often arrived late. This term, she walks to class with a friend. It takes longer, but they can talk and practise English on the way. On rainy days, they still use the bus.`;
const diagListen=`Hello, this is the university library. We usually close at six, but today we’re closing at four because of a staff meeting. You can return books at the door after four. If you need a quiet room to study, the main building is open until eight this evening.`;
const b1Read=`Last year, our university opened a repair café in an unused classroom. Twice a month, students bring in broken objects and learn to fix them with volunteers. At first, I thought the main benefit would be saving money. However, the café also gave students a chance to meet people from other courses. Not everything can be fixed. Volunteers explain when a repair would cost too much or be unsafe, and suggest ways to recycle the item. The café has started collecting data on the objects it saves, but its organisers say personal experiences matter just as much as the numbers.`;
const b1Listen=`Thanks for coming to the student council meeting. We need to decide what to do with the old study room. Turning it into a recording studio would help the music club, although equipment would cost more than we have. Another proposal is to keep it as a quiet room and lend students recording equipment from the library. That option needs less money, so we could start this term. We’ll ask the music club how often they would use the equipment before we make a final decision.`;
const module1Read=`There is a new library next to the station. Last Monday, Vera went there after work. She borrowed an English book and sat near the window. Now she goes there every Monday because it is quieter than her flat.`;
const module1Listen=`Hi Vera, this is Daniel. I missed the eight o’clock bus, but I caught the next one. I’m waiting at the main entrance to the library now. I’m wearing a blue jacket, so you should see me easily.`;
const module2Read=`On weekdays, Karine and her flatmate usually eat at different times. Last month they agreed to cook together on Sunday. They choose one meal and buy the food on Saturday afternoon. Sunday is now less busy because they share the housework and have more time to relax.`;
const module2Listen=`Hi, this is your dentist’s office. We need to move your ten o’clock appointment on Thursday. We can see you on Thursday at half past eleven or Friday at three. Please call us before five this afternoon to confirm a time.`;
const modQ=(module:number,index:number,skill:Skill,prompt:string,answer:string|string[],explain:string,choices?:string[],rule?:string)=>question('m'+module+'-'+index,skill,prompt,answer,explain,choices,rule);
const moduleQuestions:Record<number,ReturnType<typeof question>[]> = {
 1:[
  modQ(1,1,'grammar','Tina usually ___ (go) to class at six.','goes','Tina-ն եզակի երրորդ դեմք է։ Go բային ավելացնում ենք -es։',undefined,'present'),
  modQ(1,2,'grammar','Listen! The neighbours ___ (talk) outside.','are talking','Գործողությունն այժմ ընթացքի մեջ է։',undefined,'continuous'),
  modQ(1,3,'grammar','Correct: What time you start work?','What time do you start work?','Հարցական խմբից հետո դրիր do, ապա ենթական։',undefined,'order'),
  modQ(1,4,'grammar','I waited for ___ hour yesterday.','an','Hour-ի սկզբում /h/ չի հնչում։',['the','a','an'],'articles'),
  modQ(1,5,'grammar','Say it with one phrase: “some useful advice” → “a ___ of useful advice”.','piece','Advice անհաշվելի գոյականը կարելի է քանակով նշել a piece of կապակցությամբ։',undefined,'count'),
  modQ(1,6,'grammar','Where did you ___ (spend) the afternoon?','spend','Did-ից հետո բայի հիմնական ձևն է։',undefined,'past'),
  modQ(1,7,'grammar','Translate: «Երեկ ես չզանգեցի Աննային»։',['I didn’t call Anna yesterday','Yesterday I didn’t call Anna','I did not phone Anna yesterday','Yesterday I did not phone Anna','Yesterday I didn’t phone Anna','I didn’t phone Anna yesterday'],'Didn’t + call կամ phone։ Yesterday-ը կարող է դրվել սկզբում կամ վերջում։',undefined,'past'),
  modQ(1,8,'grammar','I bought a lamp. ___ lamp is on my desk.','The','Արդեն հիշատակված լամպի համար գործածիր the։',undefined,'articles'),
  modQ(1,9,'vocabulary','I missed the bus, but luckily there was another one. Here “luckily” means…','fortunately','Luckily և fortunately նշանակում են «բարեբախտաբար»։',['soon','unfortunately','fortunately']),
  modQ(1,10,'vocabulary','Match “furniture” to the right group.','tables, beds and chairs','Կահույքը ներառում է սեղաններ, մահճակալներ և աթոռներ։',['doors and windows','tables, beds and chairs','tickets and maps']),
  modQ(1,11,'reading','Why does Vera visit the library on Mondays now?','It is quieter than her flat.','Վերջին նախադասության մեջ because-ը ներմուծում է պատճառը։',['It is quieter than her flat.','She works at the library.','Her flat is near the station.']),
  modQ(1,12,'listening','Where is Daniel waiting?',['at the main entrance','at the main entrance to the library','the main entrance','the main entrance to the library','at the library entrance'],'Նա ասում է at the main entrance to the library։'),
 ],
 2:[
  modQ(2,1,'grammar','Choose the usual word order.','Ellen is rarely late.','Rarely-ն դրվում է be-ից հետո։',['Ellen rarely late is.','Ellen is rarely late.','Rarely Ellen late is.'],'adverbs'),
  modQ(2,2,'grammar','The class starts ___ half past nine.','at','Կոնկրետ ժամից առաջ՝ at։',undefined,'prepositions'),
  modQ(2,3,'grammar','We ___ (have) lunch with our tutor on Friday. It’s in the calendar.',['are having','’re having'],'Հստակ պայմանավորված ապագա ծրագիրը կարելի է արտահայտել Present Continuous-ով։',undefined,'future-arrangements'),
  modQ(2,4,'grammar','Could you ___ (send) a reminder?','send','Could-ից հետո գործածիր հիմնական ձևն առանց to-ի։',undefined,'modals'),
  modQ(2,5,'grammar','My new room is ___ (spacious) than my old room.','more spacious','Երկար ածական spacious-ի հետ համեմատականը more spacious է։',undefined,'comparatives'),
  modQ(2,6,'grammar','The cups are clean. Please ___.','put them away','Բաժանելի phrasal verb-ի դերանունը դրվում է մեջտեղում։',['put away them','put them away'],'phrasal'),
  modQ(2,7,'grammar','I enjoyed ___ (walk) instead of taking the bus.','walking','Enjoy-ից հետո գործածիր -ing ձևը։',undefined,'gerund'),
  modQ(2,8,'grammar','I needed to focus, ___ I turned off my phone.','so','Յուրաքանչյուրի հաջորդ մասը առաջինի հետևանքն է։',['because','so','although'],'linkers'),
  modQ(2,9,'vocabulary','“Can I reschedule?” means…','Can we move it to another time?','Reschedule-ը նշանակում է պլանավորված ժամը կամ օրը փոխել։',['Can we move it to another time?','Can you remind me in a year?','Can you show me the schedule?']),
  modQ(2,10,'vocabulary','Translate: «ժամանակ հատկացնել ընկերներին»։',['make time for friends','make time for my friends','make time for your friends'],'Make time for + անձ կամ զբաղմունք։'),
  modQ(2,11,'reading','When do they buy food for the Sunday meal?',['Saturday afternoon','on Saturday afternoon','on Saturdays in the afternoon','in the afternoon on Saturday'],'Տեքստում նշվում է on Saturday afternoon։'),
  modQ(2,12,'listening','Which time does the dentist offer for Friday?',['three','3','at three','at 3','3 pm','three pm','at 3 pm','at three pm','3:00'],'Առաջարկված երկրորդ ժամը Friday at three է։'),
 ],
};
const diagnostic=[
 question('d-test-1','grammar','My brother usually ___ the bus.','takes','He-ի հետ Present Simple-ում կիրառվում է takes։',['take','takes','is take'],'present'),
 question('d-test-2','grammar','Did they ___ home early?','leave','Did-ից հետո գործածիր հիմնական ձևը։',['left','leave','leaving'],'past'),
 question('d-test-3','grammar','We’ve lived here ___ 2022.','since','Since-ը նշում է ժամանակահատվածի սկիզբը։',['for','during','since'],'perfect'),
 question('d-test-4','grammar','She is ___ a friend at six tomorrow.','meeting','Պայմանավորված ապագա գործողության համար օգտագործիր be + -ing։',['met','meet','meeting'],'future-arrangements'),
 question('d-test-5','vocabulary','Which word means a place to borrow books?','library','Library-ը գրադարանն է։',['station','library','clinic']),
 question('d-test-6','vocabulary','If someone is “available”, they are…','free at that time','Հանդիպման համատեքստում available նշանակում է՝ ազատ, հասանելի։',['always late','free at that time','ready to leave forever']),
 question('d-test-7','reading','How does Rosa usually get to class this term?',['she walks','on foot','she walks with a friend','walks','she walks to class','she walks to class with a friend'],'Այս կիսամյակում նա ընկերոջ հետ ոտքով է գնում։'),
 question('d-test-8','reading','What advantage does Rosa mention?','She can practise English on the way.','Կարևոր առավելությունը ճանապարհին անգլերենով շփվելն է։',['The journey is shorter.','She can practise English on the way.','Her classes begin later.']),
 question('d-test-9','listening','What time does the library close today?',['4','four','4 pm','four pm','at four','at 4','at 4 pm','4:00','four o’clock'],'Today we’re closing at four։'),
 question('d-test-10','listening','What can students do after the library closes?','Return books at the door.','Գրքերը կարելի է վերադարձնել դռան մոտ։',['Borrow more books.','Attend the staff meeting.','Return books at the door.']),
];
const b1=[
 question('b-test-1','reading','What surprised the writer about the repair café?','It helped students make connections.','Հեղինակը սպասում էր ֆինանսական օգուտ, բայց տեսավ նաև նոր սոցիալական կապեր։',['Repairs always cost a lot.','It helped students make connections.','It was only open to volunteers.']),
 question('b-test-2','reading','Why might an object be recycled instead?','A repair could be expensive or unsafe.','Տեքստը նշում է ծախսը կամ վտանգը որպես պատճառ։',['The object is always new.','A repair could be expensive or unsafe.','The volunteers do not collect data.']),
 question('b-test-3','reading','How do the organisers view the data?','Personal stories matter as much as the numbers.','Վերջին նախադասությունից պարզ է, որ անձնական փորձը ևս արժեք ունի։',['Numbers are the only useful information.','They want to stop collecting data.','Personal stories matter as much as the numbers.']),
 question('b-test-4','listening','Why does the studio proposal face difficulties?','It would cost more than the budget allows.','Երաժշտական սարքավորումն ավելի թանկ կլիներ, քան հասանելի գումարը։',['The room is already a library.','It would cost more than the budget allows.','The music club has closed.']),
 question('b-test-5','listening','What will the council do before deciding?','Ask the music club about likely use.','Նրանք կճշտեն, թե երաժշտական ակումբը որքան հաճախ կօգտագործի սարքերը։',['Buy the equipment.','Close the room.','Ask the music club about likely use.']),
 question('b-test-6','listening','Which option could begin this term?','Lending equipment through the library.','Երկրորդ տարբերակը քիչ գումար է պահանջում և հնարավոր է սկսել այս կիսամյակում։',['Lending equipment through the library.','Building a new studio.','Opening a new music club.']),
 question('b-test-7','grammar','Rewrite in the passive: They opened the room in 2024.',['The room was opened in 2024','In 2024 the room was opened'],'Past Simple passive՝ was + opened։',undefined,'passive'),
 question('b-test-8','grammar','If the council had a bigger budget, it ___ (buy) better equipment.','would buy','Երևակայական պայման՝ if + Past Simple, would + հիմնական բայ։',undefined,'second'),
 question('b-test-9','grammar','The first option is useful. ___, it costs too much.','However','However-ը կապում է երկու հակադրվող մտքերը։',['So','However','Because'],'linkers'),
 question('b-test-10','vocabulary','In the recording, “proposal” means…','a suggested plan','Proposal-ն առաջարկված ծրագիր է։',['a list of costs','a repair tool','a suggested plan']),
];
const diagnosticWriting:ProductionTask={title:'A message to a classmate',prompt:pair('Գրիր 60–90 բառ ընկերոջդ։ Բացատրիր, թե ինչու անցյալ շաբաթ դասի չհասար, հարցրու նյութի մասին և առաջարկիր միասին պարապել։','Write 60–90 words to a classmate. Explain why you missed class last week, ask about the material, and suggest studying together.'),target:'60–90 words',model:'Hi Anna, I couldn’t come to class last Thursday because I had an appointment. Our teacher said that the group started a new unit. Could you tell me which pages you read and whether we have homework? I’m free after lunch on Friday. Would you like to meet in the library and go through the exercises together? Thanks for your help!',cues:['Past reason','Two requests or suggestions','Clear time and place']};
const b1Writing:ProductionTask={title:'A proposal to the student council',prompt:pair('Գրիր 100–150 բառ ուսանողական խորհրդին։ Առաջարկիր հին ուսումնական սենյակի կիրառություն, ներկայացրու երկու հիմնավորում, մեկ թերություն և լուծում։','Write 100–150 words to the student council. Propose a use for the old study room, give two reasons, discuss one disadvantage, and suggest a solution.'),target:'100–150 words',model:'Dear Council Members,\n\nI suggest keeping the old room as a quiet study space and lending recording equipment through the library. Many students have classes in noisy buildings and need somewhere quiet to prepare for exams. The equipment would also help students record interviews or practise presentations without paying for a studio.\n\nOne drawback is that students may need a place to make recordings without disturbing other people. We could reserve a small classroom for recording twice a week and ask students to book it online. This would keep costs low while giving both groups a useful service.\n\nThank you for considering my suggestion.',cues:['Clear purpose','Reasons and example','Counterpoint and solution','Connected paragraphs']};
const b1Speaking:ProductionTask={title:'Compare two proposals',prompt:pair('Երկու րոպեում համեմատիր երկու տարբերակ հին ուսումնական սենյակի համար։ Նշիր մեկ առավելություն և մեկ թերություն յուրաքանչյուրի դեպքում ու հիմնավորիր ընտրությունդ։','Compare two proposals for the study room in two minutes. Give one advantage and one disadvantage of each, and justify your choice.'),target:'2 minutes',model:'A recording studio would give students better equipment and a quiet place for interviews. However, the cost would be high, and the room might be empty most of the week. A quiet study room would serve more students. It would be difficult to record there, though. I would keep it as a study room and lend equipment from the library because the project could start this term.',cues:['On the one hand…','However…','I would choose… because…']};

export function Tests({ctx,id}:{ctx:Context;id?:string}){
 const {t}=ctx;
 useActivityTimer(ctx,'tests/'+(id??''),'Assessments');
 if(!id)return <><PageTitle title={t('Գնահատում','Assessments')} description={t('Սկզբնական ախտորոշում, մոդուլի ստուգում և B1 փորձնական քննություն։','Initial diagnosis, module assessments and a B1 practice exam.')}/><div className="test-grid">
 {[
 ['diagnostic',t('Սկզբնական ախտորոշում','Initial diagnostic'),'A2',t('Քերականություն, բառապաշար, ընթերցում, լսողություն և գրավոր խոսք։','Grammar, vocabulary, reading, listening and writing.')],
 ['module-1',t('Մոդուլ 01 · Ամփոփիչ թեստ','Module 01 · Assessment'),'A2','A2 Revision'],
 ['module-2',t('Մոդուլ 02 · Ամփոփիչ թեստ','Module 02 · Assessment'),'A2','Everyday Life and Daily Routines'],
 ['a2-checkpoint',t('A2 ամփոփիչ ստուգում','A2 checkpoint'),'A2',t('Անցած նյութի ստուգում և ինքնուրույն հաղորդակցություն։','Cumulative review and independent communication.')],
 ['b1',t('B1 փորձնական քննություն','B1 practice exam'),'B1',t('Ընթերցանություն, լսողություն, լեզվական կիրառություն և ինքնուրույն պատասխաններ։','Reading, listening, language use and independent production.')],
 ].map(([testId,title,level,desc])=><a key={testId} className="panel test-card" href={'#/tests/'+testId}><div className="icon-badge purple"><ClipboardCheck size={20}/></div><Pill>{level}</Pill><h3>{title}</h3><p>{desc}</p><span className="text-link">{t('Բացել','Open')}<ArrowRight size={16}/></span></a>)}
 </div><div className="callout"><b>{t('Նախատեսված գնահատումներ','Planned assessments')}</b><p>{t('Կուտակային թեստեր՝ 4-րդ, 8-րդ, 12-րդ և 16-րդ մոդուլներից հետո։ A2+ միջանկյալ գնահատում՝ 8-րդ մոդուլից հետո։','Cumulative tests after modules 4, 8, 12 and 16. A2+ checkpoint after module 8.')}</p></div></>;
 const type=id==='diagnostic'?'diagnostic':id==='b1'?'b1':id==='a2-checkpoint'?'checkpoint':'module';
 const mod=Number(id.replace('module-',''));
 if(type==='module'&&![1,2].includes(mod))return <Empty ctx={ctx} title={t('Թեստը հասանելի չէ','Assessment unavailable')} action={{label:t('Գնահատում','Assessments'),path:'/tests'}}/>;
 const title=type==='diagnostic'?t('Սկզբնական ախտորոշում','Initial diagnostic'):type==='b1'?t('B1 փորձնական քննություն','B1 practice exam'):type==='checkpoint'?t('A2 ամփոփիչ ստուգում','A2 checkpoint'):program[mod-1].title.en+' · '+t('Թեստ','Assessment');
 const practice=moduleQuestions[mod]??[];
 const questions=type==='b1'?b1:type==='diagnostic'?diagnostic:type==='checkpoint'?checkpointQuestions:practice;
 const latest=Object.values(ctx.state.results).filter(x=>x.category===id).sort((a,b)=>b.at-a.at)[0];
 return <><a className="back-link" href="#/tests"><ArrowLeft size={16}/>{t('Բոլոր թեստերը','All assessments')}</a><PageTitle title={title} description={t('Գնահատումն ավարտելու համար պատասխանիր բոլոր հարցերին։','Answer every question to save an assessment result.')}/>
 <div className="two-col"><article className="panel content-panel"><h2>{t('Ընթերցանության նյութ','Reading passage')}</h2><p lang="en" className="reading-text">{type==='b1'?b1Read:type==='diagnostic'?diagRead:type==='checkpoint'?checkpointRead:mod===1?module1Read:module2Read}</p></article><article className="panel content-panel"><h2>{t('Լսողության նյութ','Listening passage')}</h2><Audio ctx={ctx} text={type==='b1'?b1Listen:type==='diagnostic'?diagListen:type==='checkpoint'?checkpointListen:mod===1?module1Listen:module2Listen}/></article></div>
 <section className="panel content-panel">
 {latest&&<div className="callout"><b>{t('Վերջին արդյունք','Last result')} · {latest.score}/{latest.total}</b><p>{type==='diagnostic'?(latest.score>=8?t('Փակ առաջադրանքներում A2 հիմքը կայուն է։ Շարունակիր գրավոր գնահատմամբ։','The objective items suggest a solid A2 foundation. Check your writing separately.'):t('Սկսիր 1-ին մոդուլից և վերանայիր սխալների մատյանը։','Start with module 1 and work through the mistake journal.')):type==='b1'?t('Այս միավորը վերաբերում է ստուգվող պատասխաններին։ Գրավոր և բանավոր աշխատանքները գնահատիր առանձին չափանիշներով։','This score covers the graded items. Assess your independent writing and speaking separately.'):t('80%-ը հաջորդ մոդուլին անցնելու ուղենիշ է։','An 80% score is a guide for moving to the next module.')}</p></div>}
 <Quiz ctx={ctx} questions={questions} source={title} assessment finish={(score,total)=>{const at=Date.now(),item=uid();ctx.change(s=>({...s,results:{...s.results,[item]:{id:item,at,score,total,name:title,category:id}}}));}}/>
 </section>
 {type!=='module'&&<section className="panel content-panel"><Writing ctx={ctx} id={id} task={type==='b1'?b1Writing:type==='checkpoint'?checkpointWriting:diagnosticWriting}/></section>}
 {type==='checkpoint'&&<section className="panel content-panel"><Speaking ctx={ctx} task={checkpointSpeaking}/><p className="muted">{t('Արդյունքը վերաբերում է այս ստուգման նյութին։ Գրելն ու խոսելը գնահատիր առաջադրանքների ինքնաստուգման կետերով։','The score describes this checkpoint. Use the task checklists to assess writing and speaking.')}</p></section>}
 {type==='b1'&&<><section className="panel content-panel"><Speaking ctx={ctx} task={b1Speaking}/></section><section className="panel content-panel"><h2>{t('B1 ինքնագնահատման չափանիշներ','B1 self-assessment criteria')}</h2><ul>
 <li>{t('Գրել եմ կապակցված տեքստ. ներկայացրել եմ խնդիրը, պատճառները և լուծումը։','I wrote a connected text that presented the issue, gave reasons and proposed a solution.')}</li>
 <li>{t('Կարողացել եմ խոսել երկու րոպե, համեմատել տարբերակները և հիմնավորել իմ ընտրությունը։','I spoke for about two minutes, compared options and justified my choice.')}</li>
 <li>{t('Սխալներս չեն խանգարել հիմնական միտքը հասկանալուն։ Կարողացել եմ այլ բառերով բացատրել դժվար միտքը։','Errors did not obscure the main point. I could rephrase a difficult idea.')}</li>
 </ul><p className="muted">{t('Գրանցված թեստային միավորը և այս ինքնագնահատումը առանձին են։','The recorded test score and this self-assessment are separate.')}</p></section></>}
 </>;
}
