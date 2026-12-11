import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, FileText, Headphones, Mic, Plus, RotateCcw, Search, Star, Type, Volume2 } from 'lucide-react';
import { grammar } from './grammar';
import { lessons } from './lessons';
import { program } from './program';
import { pair, question, type Lesson, type ProductionTask, type Word } from './model';
import { accepts, dueWords, gradeWord, newStudyWord, recordEntry, uid } from './state';
import { allWords, Audio, ClickText, Empty, formatDate, GrammarBlock, PageTitle, Pill, Progress, Quiz, Speaking, type Context, useActivityTimer, WordCard, Writing } from './ui';

function SearchBox({ctx,value,setValue,placeholder}:{ctx:Context;value:string;setValue:(v:string)=>void;placeholder?:string}){
 return <label className="search-box"><Search size={18}/><input type="search" value={value} aria-label={placeholder??ctx.t('Որոնում','Search')} placeholder={placeholder??ctx.t('Որոնել…','Search…')} onChange={e=>setValue(e.target.value)}/></label>;
}
export function Dictionary({ctx}:{ctx:Context}){
 const {t,state}=ctx;
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[level,setLevel]=useState('all'),[module,setModule]=useState('all'),[show,setShow]=useState(false),[limit,setLimit]=useState(24);
 const lex=allWords(state);
 const words=lex.filter(w=>{
   const study=state.words[w.id],saved=study&&!study.deleted;
   return [w.word,w.hy,w.collocation].some(x=>x.toLowerCase().includes(search.toLowerCase().trim()))&&
    (filter==='all'||(filter==='saved'&&saved)||(filter==='favorites'&&saved&&study.favorite)||(filter==='established'&&saved&&study.step>=4))&&
    (level==='all'||w.level===level)&&(module==='all'||String(w.module)===module);
 });
 function add(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const data=new FormData(event.currentTarget);
  const text=(name:string)=>String(data.get(name)??'').trim();
  const word=text('word'), hy=text('hy');
  if(!word||!hy)return;
  const id='custom:'+word.toLowerCase(),at=Date.now();
  const custom:Word={id,word,hy,ipa:text('ipa'),collocation:text('collocation'),example:text('example'),definition:text('definition'),module:0,level:text('level') as Word['level']};
  ctx.change(s=>({...s,words:{...s.words,[id]:{...(s.words[id]??newStudyWord(at)),at,deleted:false,custom}}}));
  setSearch('');setFilter('saved');setModule('all');setLevel('all');setShow(false);
 }
 return <><PageTitle eyebrow={t('ՈՒՍՈՒՑՈՒՄ','LEARNING')} title={t('Բառարան','Dictionary')} description={t('Անգլերեն–հայերեն բառապաշար, օրինակներ և անձնական քարտեր։','English–Armenian vocabulary, examples and personal flashcards.')} action={<button className="btn primary" onClick={()=>setShow(!show)}><Plus size={17}/>{t('Ավելացնել բառ','Add word')}</button>}/>
 {show&&<form className="panel content-panel form-grid" onSubmit={add}>
 <label>{t('Անգլերեն բառ','English word')}<input name="word" required maxLength={100}/></label><label>{t('Թարգմանություն','Armenian translation')}<input name="hy" required maxLength={150}/></label>
 <label>IPA<input name="ipa" maxLength={75}/></label><label>{t('Մակարդակ','Level')}<select name="level"><option>A2</option><option>A2+</option><option>B1</option></select></label>
 <label>{t('Բառակապակցություն','Collocation')}<input name="collocation" maxLength={160}/></label><label>{t('Օրինակ','Example')}<input name="example" maxLength={400}/></label>
 <label>{t('Անգլերեն սահմանում','English definition')}<input name="definition" maxLength={400}/></label><div className="actions"><button className="btn primary" type="submit">{t('Պահել բառը','Save word')}</button><button className="btn secondary" type="button" onClick={()=>setShow(false)}>{t('Չեղարկել','Cancel')}</button></div></form>}
 <div className="toolbar"><SearchBox ctx={ctx} value={search} setValue={v=>{setSearch(v);setLimit(24);}} placeholder={t('Որոնել անգլերեն կամ հայերեն…','Search English or Armenian…')}/>
 <select value={module} aria-label={t('Թեմա','Topic')} onChange={e=>{setModule(e.target.value);setLimit(24);}}><option value="all">{t('Բոլոր թեմաները','All topics')}</option>{program.filter(m=>m.available).map(m=><option key={m.id} value={m.id}>{m.title.en}</option>)}<option value="17">{t('Համայնք և տեխնոլոգիա','Community and technology')}</option><option value="0">{t('Իմ բառերը','My entries')}</option></select>
 <select aria-label={t('Մակարդակ','Level')} value={level} onChange={e=>setLevel(e.target.value)}><option value="all">{t('Բոլոր մակարդակները','All levels')}</option><option>A2</option><option>A2+</option><option>B1</option></select></div>
 <div className="filters">{[['all',t('Բոլորը','All')],['saved',t('Պահված','Saved')],['favorites',t('Ընտրյալներ','Favorites')],['established',t('Ամրապնդված','Established')]].map(([id,label])=><button key={id} className={filter===id?'active':''} onClick={()=>{setFilter(id);setLimit(24);}}>{id==='favorites'&&<Star size={14}/>} {label}</button>)}<span>{words.length} {t('բառ','words')}</span></div>
 {words.length?<><div className="word-grid">{words.slice(0,limit).map(word=>{
  const study=state.words[word.id];
  return <div className="word-wrapper" key={word.id}><WordCard ctx={ctx} word={word}/>{study&&!study.deleted&&<div className="word-status"><span>{study.step>=4?t('Ամրապնդված','Established'):study.history.length?t('Ընթացքի մեջ','Learning'):t('Նոր քարտ','New card')}</span><span>{t('Կրկնել՝ ','Review: ')}{formatDate(study.due,ctx.lang)}</span>{word.module===0&&<button className="text-link" onClick={()=>ctx.change(s=>({...s,words:{...s.words,[word.id]:{...study,at:Date.now(),deleted:true}}}))}>{t('Հանել','Remove')}</button>}
  {study.history.length>0&&<details className="word-history"><summary>{t('Կրկնության պատմություն','Review history')} · {study.history.length}</summary>{[...study.history].reverse().map(h=><div key={h.id}>{formatDate(h.at,ctx.lang)} · {[t('Չհիշեցի','Again'),t('Դժվար էր','Hard'),t('Հիշեցի','Good'),t('Հեշտ էր','Easy')][h.grade]}</div>)}</details>}</div>}</div>;
 })}</div>{words.length>limit&&<button className="btn secondary load-more" onClick={()=>setLimit(limit+24)}>{t('Ցույց տալ ավելին','Show more')}</button>}</>:<Empty ctx={ctx} title={t('Բառ չի գտնվել','No words found')} subtitle={t('Փոխիր որոնման բառը կամ զտիչները։','Try another search or change the filters.')}/>}</>;
}

export function Review({ctx}:{ctx:Context}){
 const {t,state}=ctx;
 useActivityTimer(ctx,'review','Vocabulary review','vocabulary');
 const lex=allWords(state), pending=dueWords(state).filter(([id])=>lex.some(w=>w.id===id));
 const [started,setStarted]=useState(false),[count,setCount]=useState(0);
 const entry=pending[0], word=lex.find(w=>w.id===entry?.[0]);
 return <><PageTitle title={t('Կրկնության կենտրոն','Review center')} description={t('Հիշիր պատասխանը, ստուգիր քեզ և վերադարձիր բառին ճիշտ ժամանակին։','Recall the answer, check yourself and revisit the word at the right time.')}/>
 {!word?<Empty ctx={ctx} title={t('Կրկնության քարտեր չկան','No reviews due')} subtitle={count?count+' '+t('քարտ կրկնվեց։','cards reviewed.'):t('Պահիր բառեր բառարանից կամ ավարտիր դասը՝ քարտեր ստանալու համար։','Save vocabulary or finish a lesson to add review cards.')} action={{label:t('Բացել բառարանը','Open dictionary'),path:'/dictionary'}}/>:
 !started?<div className="panel content-panel review-start"><div className="icon-badge olive"><RotateCcw size={22}/></div><h2>{pending.length} {t('քարտ սպասում է','cards due')}</h2><p>{t('Բառերը կհայտնվեն տարբեր տեսակի առաջադրանքներում։ Դժվար բառերը վերադառնում են ավելի շուտ։','Cards vary the type of recall. Difficult words return sooner.')}</p><button className="btn primary" onClick={()=>setStarted(true)}>{t('Սկսել կրկնությունը','Start review')}<ArrowRight size={17}/></button></div>:
 <ReviewCard key={word.id+entry[1].history.length} ctx={ctx} word={word} count={count} pending={pending.length} advance={()=>setCount(count+1)}/>}
 </>;
}
function ReviewCard({ctx,word,count,pending,advance}:{ctx:Context;word:Word;count:number;pending:number;advance:()=>void}){
 const {t}=ctx,study=ctx.state.words[word.id];
 const [value,setValue]=useState(''),[shown,setShown]=useState(false);
 const re=new RegExp('\\b'+word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
 const cloze=re.test(word.example)?word.example.replace(re,'_____'):'';
 const modes=['hy-en','en-hy',...('speechSynthesis'in window?['audio']:[]),...(cloze?['cloze']:[]),...(word.definition?['definition']:[])];
 const mode=modes[study.history.length%modes.length];
 const prompt=mode==='en-hy'?word.word:mode==='cloze'?cloze:mode==='definition'?word.definition!:word.hy;
 const expects=mode==='en-hy'?word.hy:word.word;
 const options=mode==='en-hy'?[expects,...expects.split(/[,;]/).map(s=>s.trim()).filter(Boolean)]:[expects];
 const correct=!!value.trim()&&accepts(value,options);
 const labels=[t('Չհիշեցի','Again'),t('Դժվար էր','Hard'),t('Հիշեցի','Good'),t('Հեշտ էր','Easy')];
 function grade(n:number){
  const now=Date.now(), activity=recordEntry('vocabulary','Spaced review',n>0);
  const issue={id:uid(),at:now,source:'Spaced review',q:question('review-'+word.id,'vocabulary',mode==='audio'?t('Գրիր լսած բառը','Write the word you heard'):prompt,options,word.word+' — '+word.hy+(word.example?' · '+word.example:'')),answer:value||t('Պատասխան չկա','No answer')};
  ctx.change(s=>({...s,words:{...s.words,[word.id]:gradeWord(s.words[word.id],n,now)},activity:{...s.activity,[activity.id]:activity},
    mistakes:n?s.mistakes:{...s.mistakes,[issue.id]:issue}}));
  advance();
 }
 return <section className="panel content-panel review-card"><div className="section-head"><Pill>{count} {t('կրկնված','reviewed')}</Pill><Pill tone="olive">{pending} {t('մնացած','remaining')}</Pill></div><Progress value={100*count/(count+pending)}/>
 <p className="eyebrow">{mode==='en-hy'?t('ԱՆԳԼԵՐԵՆ → ՀԱՅԵՐԵՆ','ENGLISH → ARMENIAN'):mode==='audio'?t('ԳՐԻՐ ԼՍԱԾ ԲԱՌԸ','WRITE WHAT YOU HEAR'):mode==='cloze'?t('ԼՐԱՑՐՈՒ ԲԱՑ ԹՈՂՆՎԱԾ ԲԱՌԸ','FILL THE GAP'):mode==='definition'?t('ԳՏԻՐ ԲԱՌԸ ԸՍՏ ՍԱՀՄԱՆՄԱՆ','RECALL FROM DEFINITION'):t('ՀԱՅԵՐԵՆ → ԱՆԳԼԵՐԵՆ','ARMENIAN → ENGLISH')}</p>
 {mode==='audio'?<Audio ctx={ctx} text={word.word}/>:<h2>{prompt}</h2>}
 <form className="review-input" onSubmit={e=>{e.preventDefault();setShown(true);}}><input value={value} aria-label={t('Պատասխան','Answer')} placeholder={t('Մուտքագրիր պատասխանը','Type the answer')} onChange={e=>setValue(e.target.value)} disabled={shown}/>{!shown&&<button className="btn primary">{t('Ցույց տալ պատասխանը','Reveal answer')}</button>}</form>
 {shown&&<div className={'feedback '+(correct?'good':'')}><b>{expects}</b><p>{word.example}</p>{value&&<p>{correct?t('Պատասխանը համընկնում է։','Your answer matches.'):t('Համեմատիր իմաստը և ուղղագրությունը օրինակելի պատասխանի հետ։','Compare the meaning and spelling with the model answer.')}</p>}</div>}
 {shown&&<div className="grade-buttons">{labels.map((label,i)=><button key={label} className={'btn '+(i===2?'primary':'secondary')} onClick={()=>grade(i)}>{label}</button>)}</div>}
 </section>;
}

export function GrammarLibrary({ctx,id}:{ctx:Context;id?:string}){
 const [search,setSearch]=useState('');
 const {t,lang}=ctx;
 const rule=grammar.find(g=>g.id===id);
 useActivityTimer(ctx,'grammar/'+(id??''),rule?.title??'Grammar library','grammar');
 if(rule)return <><a className="back-link" href="#/grammar"><ArrowLeft size={16}/>{t('Քերականություն','Grammar')}</a><PageTitle eyebrow={rule.category[lang]} title={rule.title}/><section className="panel content-panel"><GrammarBlock ctx={ctx} id={rule.id}/><Quiz key={rule.id} ctx={ctx} questions={rule.practice} source={rule.title}/></section></>;
 const results=grammar.filter(g=>[g.title,g.explain,g.category[lang]].some(x=>x.toLowerCase().includes(search.toLowerCase().trim())));
 return <><PageTitle title={t('Քերականություն','Grammar library')} description={t('Կանոններ, հայկական համեմատություններ և կիրառման վարժություններ։','Rules, comparisons with Armenian and application exercises.')}/><div className="toolbar"><SearchBox ctx={ctx} value={search} setValue={setSearch}/><Pill>{results.length} {t('թեմա','topics')}</Pill></div>
 {results.length?<div className="library-grid">{results.map(g=><a className="panel library-card" key={g.id} href={'#/grammar/'+g.id}><span className="icon-badge purple"><Type size={19}/></span><div><h3>{g.title}</h3><small>{g.category[lang]}</small></div><ChevronRight size={17}/></a>)}</div>:<Empty ctx={ctx} title={t('Թեմա չի գտնվել','No topics found')}/>}</>;
}

const extra: {id:string;level:string;title:string;hy:string;topic:string;reading:string;listening:string;glossary:Record<string,string>;rq:ReturnType<typeof question>[];lq:ReturnType<typeof question>[]}[] = [
 {id:'repair-cafe', level:'B1', title:'The repair café',hy:'Վերանորոգման ակումբը',topic:'Technology & society',
 reading:`When the first repair café opened in our neighbourhood, I took in a broken radio that had belonged to my grandfather. I expected a volunteer to fix it while I waited. Instead, a woman called Julia gave me a screwdriver and asked me to look for a loose part. We found a wire that had come away from the battery. Julia helped me reconnect it, and the radio worked again.

The café is about more than old radios. People often throw things away because a new version is easier to buy than a repair is to arrange. At the café, students, retired engineers and curious neighbours solve problems together. Some objects cannot be fixed safely, but deciding that together is part of learning. I now try to repair small things before replacing them.`,
 listening:`Welcome to the repair café. Please write your name and describe the problem on a card. We have volunteers who can help with clothes, bikes and small electrical items. If something seems unsafe, we may suggest taking it to a professional. We usually have a waiting list by eleven, so you might have time for a drink before your turn. Please stay with your item while we work. We would like you to see the repair, ask questions and learn how to avoid the same problem in future.`,
 glossary:{'neighbourhood':'թաղամաս','belonged':'պատկանում էր','volunteer':'կամավոր','instead':'փոխարենը','screwdriver':'պտուտակահան','loose':'թուլացած','wire':'լար','battery':'մարտկոց','reconnect':'նորից միացնել','replacing':'փոխարինել','retired':'թոշակի անցած','engineers':'ճարտարագետներ','curious':'հետաքրքրասեր','safely':'անվտանգ կերպով','repair':'վերանորոգում'},
 rq:[question('x1-r1','reading','What surprised the writer on the first visit?','The volunteer asked the writer to help repair the radio.','Ջուլիան ուղղակի չվերանորոգեց սարքը։ Նա ներգրավեց հեղինակին աշխատանքում։',['The radio had disappeared.','The volunteer asked the writer to help repair the radio.','The café would not look at the radio.']),question('x1-r2','reading','Why does the writer mention safety?','Some items cannot be repaired safely.','Վերանորոգման սահմանափակումները հասկանալն ուսուցման մաս է։',['Some items cannot be repaired safely.','Every object must be repaired.','The café only repairs radios.'])],
 lq:[question('x1-l1','listening','Why should you stay with your item?','To learn and ask questions during the repair.','Խոսողը խնդրում է մնալ, որ դիտեք և հարցեր տաք։',['To pay before it is fixed.','To stop others touching it.','To learn and ask questions during the repair.']),question('x1-l2','listening','Dictation: We usually have a waiting ___ by eleven.','list','Waiting list նշանակում է սպասման ցուցակ։')]},
 {id:'community-garden',level:'A2+',title:'A garden for everyone',hy:'Այգի բոլորի համար',topic:'Community & lifestyle',
 reading:`There was an empty piece of land behind our library. Two neighbours asked the town if they could make a garden there. The town agreed, and a group of students helped them clean the land. At first, everybody brought their own tools. Later, the group built a small cupboard for shared tools and wrote a list of jobs. Some people grow vegetables, and others look after the flowers. You don’t need to know much about plants to join. When I started, I only knew how to water them. Now I can grow tomatoes, and I have met several people who live on my street.`,
 listening:`Hi, this is a message from the community garden. Our next meeting is on Sunday at ten. We’re going to plant tomatoes and tidy the paths. Please wear old shoes and bring a bottle of water. If it rains heavily, we’ll meet inside the library and plan the summer work instead. New members are welcome. You can borrow tools, so you don’t need to bring your own.`,
 glossary:{'empty':'դատարկ','land':'հողատարածք','agreed':'համաձայնեց','tools':'գործիքներ','cupboard':'պահարան','shared':'ընդհանուր օգտագործման','grow':'աճեցնել','vegetables':'բանջարեղեն','flowers':'ծաղիկներ','plants':'բույսեր','tomatoes':'լոլիկ','several':'մի քանի','street':'փողոց','garden':'այգի'},
 rq:[question('x2-r1','reading','How did the garden begin?','Two neighbours asked to use some empty land.','Երկու հարևան դիմեցին քաղաքին՝ տարածքն օգտագործելու խնդրանքով։',['The library was moved.','Two neighbours asked to use some empty land.','A farmer bought the street.']),question('x2-r2','reading','What has the writer gained besides gardening skills?','The writer has met people from the neighbourhood.','Վերջին նախադասությունն ասում է, որ հեղինակը նոր մարդկանց է հանդիպել։',['A job in the library.','The writer has met people from the neighbourhood.','A new house.'])],
 lq:[question('x2-l1','listening','Where will they meet if it rains heavily?',['the library','in the library','inside the library','at the library'],'Հորդառատ անձրևի դեպքում կհանդիպեն գրադարանի ներսում։'),question('x2-l2','listening','Dictation: You can borrow ___.','tools','Tools նշանակում է «գործիքներ»։')]},
];

type Lab = 'reading'|'listening'|'speaking'|'writing';
const labNames={reading:pair('Ընթերցանություն','Reading library'),listening:pair('Լսողություն','Listening lab'),speaking:pair('Խոսքի վարժանք','Speaking lab'),writing:pair('Գրելու արվեստանոց','Writing studio')};
const labDesc={reading:pair('Հարմարեցված տեքստեր՝ թարգմանությամբ և ընկալման հարցերով։','Graded texts with Armenian word help and comprehension questions.'),listening:pair('Երկխոսություններ, հայտարարություններ և թելադրություններ։','Dialogues, announcements and dictation.'),speaking:pair('Դերախաղեր, կարճ մենախոսություններ և ձայնագրման գործիք։','Role-plays, short monologues and voice recording.'),writing:pair('Առաջադրանքներ, պահպանվող սևագրեր և ինքնաստուգում։','Writing prompts, saved drafts and self-assessment.')};
const labIcons={reading:BookOpen,listening:Headphones,speaking:Mic,writing:FileText};
const labCardTitles:Record<Lesson['id'],[string,string]>={'family-possessives':['A scarf after Sunday lunch','Anna’s voicemail'],introductions:['Lilit’s first English class','At the language centre'],'right-now':['A busy morning at the café','A message outside the cinema'],'around-town':['A flat near the university','A room at the sports centre'],yesterday:['A day trip to Dilijan','A change of platform'],'daily-routine':['Mariam’s usual morning','Aram’s weekday routine'],arrangements:['A change of appointment','A call about your lesson'],'home-routines':['Two people, one flat','Choosing between two flats'],'weekly-plan':['Nare’s new study plan','Notes from a study skills group']};
const extraSpeaking: {id:string;level:string;task:ProductionTask}[]=[
 {id:'food-order',level:'A2',task:{title:'Order lunch',prompt:pair('Պատվիրիր ճաշ։ Հարցրու մեկ բաղադրիչի մասին և քաղաքավարի խնդրիր հաշիվը։','Order lunch. Ask about one ingredient and politely ask for the bill.'),target:'60 seconds',model:'Could I have the vegetable soup, please? Does it contain milk? I’ll have some bread with it. Could we have the bill when you have a minute?',cues:['Could I have…?','Does it contain…?','Could we have the bill?']}},
 {id:'interview',level:'A2+',task:{title:'A short job interview',prompt:pair('Ասա՝ ինչու ես ուզում աշխատանքի անցնել, նշիր մեկ հմտություն և անցյալից տուր կոնկրետ օրինակ։','Explain why you want the job, name a skill and give one example from the past.'),target:'90 seconds',model:'I’d like this job because I enjoy helping people. I’m good at explaining things clearly. Last summer I helped new students find their classrooms. I also answered questions about timetables, so I’m comfortable speaking to people I don’t know yet.',cues:['I’d like this job because…','I’m good at…','Last summer I…']}},
 {id:'community-opinion',level:'B1',task:{title:'A change for your neighbourhood',prompt:pair('Ընտրիր համայնքային փոփոխություն։ Նշիր երկու պատճառ, անդրադարձիր հնարավոր առարկությանը և առաջարկիր լուծում։','Choose a change for your neighbourhood. Give two reasons, address one objection and suggest a solution.'),target:'2 minutes',model:'I think our neighbourhood needs a safer crossing near the school. Children walk there every day, and drivers cannot always see them around the corner. Some people may worry that a crossing would slow down traffic. I think a short delay is reasonable if it makes the street safer. We could test the change for a month before making it permanent.',cues:['I think…','Some people may worry…','We could…']}},
];
const extraWriting: {id:string;level:string;task:ProductionTask}[]=[
 {id:'garden-letter',level:'A2+',task:{title:'A message to a volunteer group',prompt:pair('Գրիր 80–100 բառ համայնքային այգուն։ Ներկայացիր, հարցրու թե ինչ օգնություն է պետք և նշիր երբ կարող ես գալ։','Write 80–100 words to a community garden. Introduce yourself, ask what help is needed and say when you can come.'),target:'80–100 words',model:'Dear garden volunteers,\n\nI live near the library and I heard about your community garden from a neighbour. I would like to help, but I don’t have much experience with plants. Do you need somebody to water the flowers or tidy the paths? I’m available on Saturday mornings and after four on Wednesdays. I have gloves but I don’t have any tools. Could you tell me what I should bring on my first visit?\n\nBest wishes,\nNare',cues:['Introduce yourself','Offer help','Ask for details']}},
 {id:'phones-essay',level:'B1',task:{title:'Should phones be allowed in class?',prompt:pair('Գրիր 100–150 բառ։ Ներկայացրու երկու տեսակետ և հիմնավորիր քո առաջարկը։','Write 100–150 words. Present two views and justify your own suggestion.'),target:'100–150 words',model:'Some students use their phones to take notes or check words during class. A phone can be useful when the teacher asks everyone to look up information. However, messages and videos can easily distract students, especially during discussions.\n\nI think teachers should allow phones for specific tasks. For example, students could use a dictionary app during a reading activity, then put their phones away. Students who need a phone for health or accessibility should be able to discuss this with the teacher.\n\nIn my view, a clear rule is better than a complete ban because it helps students use technology responsibly.',cues:['Introduce both views','Give a specific example','End with a justified opinion']}},
];

export function LabView({ctx,kind,id}:{ctx:Context;kind:Lab;id?:string}){
 const {t,lang}=ctx, [search,setSearch]=useState(''),[level,setLevel]=useState('all');
 const lesson=lessons.find(l=>l.id===id), ext=extra.find(x=>x.id===id), task=(kind==='writing'?extraWriting:extraSpeaking).find(x=>x.id===id)?.task;
 useActivityTimer(ctx,kind+'/'+(id??''),labNames[kind].en,kind);
 if(lesson||ext||task){
  const production=task??(kind==='writing'?lesson?.writing:lesson?.speaking);
  const text=kind==='reading'?lesson?.reading.text??ext?.reading:lesson?.listening.text??ext?.listening;
  const questions=kind==='reading'?lesson?.reading.questions??ext?.rq:lesson?.listening.questions??ext?.lq;
  const title=(kind==='speaking'||kind==='writing')?production?.title:lesson?labCardTitles[lesson.id][kind==='reading'?0:1]:ext?.title;
  return <><a className="back-link" href={'#/'+kind}><ArrowLeft size={16}/>{labNames[kind][lang]}</a>
   <PageTitle eyebrow={ext?.level??(lesson?'A2':'')} title={title??labNames[kind][lang]}/>
   <section className="panel content-panel">
   {(kind==='reading'||kind==='listening')&&text&&<><Audio ctx={ctx} text={text}/>
   {kind==='reading'?<ClickText ctx={ctx} text={text} glossary={lesson?.glossary??ext?.glossary}/>:<details><summary>{t('Բացել սղագրությունը','Reveal transcript')}</summary><p className="reading-text" lang="en">{text}</p></details>}
   {questions&&<Quiz key={id} ctx={ctx} questions={questions} source={title??labNames[kind].en}/>}</>}
   {kind==='speaking'&&production&&<Speaking key={id} ctx={ctx} task={production}/>}
   {kind==='writing'&&production&&<Writing key={id} ctx={ctx} id={id!} task={production}/>}
   {!title&&<Empty ctx={ctx} title={t('Նյութ չի գտնվել','Material not found')}/>}</section></>;
 }
 const material=[...lessons.map(l=>({id:l.id,level:'A2',title:kind==='speaking'?l.speaking.title:kind==='writing'?l.writing.title:labCardTitles[l.id][kind==='reading'?0:1],topic:program[l.module-1].title[lang]})),
 ...((kind==='reading'||kind==='listening')?extra.map(x=>({...x,topic:lang==='hy'?x.hy:x.topic})):(kind==='speaking'?extraSpeaking:extraWriting).map(x=>({...x,title:x.task.title,topic:x.task.target})))];
 const results=material.filter(x=>(level==='all'||x.level===level)&&[x.title,x.topic].some(v=>v.toLowerCase().includes(search.toLowerCase().trim())));
 const Icon=labIcons[kind];
 return <><PageTitle title={labNames[kind][lang]} description={labDesc[kind][lang]}/><div className="toolbar"><SearchBox ctx={ctx} value={search} setValue={setSearch}/>
 <select aria-label={t('Մակարդակ','Level')} value={level} onChange={e=>setLevel(e.target.value)}><option value="all">{t('Բոլոր մակարդակները','All levels')}</option><option>A2</option><option>A2+</option><option>B1</option></select></div>
 {results.length?<div className="test-grid">{results.map(m=><a key={m.id} className="panel test-card" href={'#/'+kind+'/'+m.id}><span className="icon-badge purple"><Icon size={20}/></span><Pill tone={m.level==='B1'?'olive':'beige'}>{m.level}</Pill><h3>{m.title}</h3><p>{m.topic}</p><span className="text-link">{t('Բացել','Open')}<ArrowRight size={16}/></span></a>)}</div>:<Empty ctx={ctx} title={t('Նյութ չի գտնվել','No materials found')}/>}</>;
}

const phonetics=[
 ['θ–s','think · sink','think, sink, thin, sin','Թեթևակի դիր լեզվիդ ծայրը ատամների միջև և օդ թող անցնի։ /s/-ի դեպքում լեզուն մնում է ատամների ետևում։','Put the tip of your tongue lightly between your teeth for /θ/. For /s/, keep your tongue behind your teeth.'],
 ['ð–d','then · den','then, den, they, day','/ð/ հնչյունի ժամանակ լեզուն մոտեցրու ատամներին և ձայնալարերը թրթռացրու։ /d/-ն կարճ փակմամբ է։','For /ð/, let the air pass around your tongue near your teeth and use your voice. /d/ briefly stops the air.'],
 ['w–v','wine · vine','wine, vine, wet, vet, west, vest','/w/-ի համար կլորացրու շուրթերդ։ /v/-ի համար վերին ատամները թեթև հպիր ստորին շրթունքին։','Round your lips for /w/. For /v/, touch your upper teeth lightly to your lower lip.'],
 ['æ–e','bad · bed','bad, bed, man, men, bat, bet','/æ/-ի դեպքում ծնոտն ավելի բաց է, քան /e/-ի դեպքում։ Լսիր և կրկնիր զույգերով։','Your jaw is more open for /æ/ than for /e/. Listen and repeat in pairs.'],
 ['ə','about · teacher','about, teacher, a cup of tea, at the door','Շվան թույլ, անշեշտ ձայնավոր է։ Արտասանիր about բառի առաջին վանկը կարճ ու թեթև։','Schwa is a weak, unstressed vowel. Keep the first syllable of about short and light.'],
 ['IPA','Vowels & consonants','see, sit, bed, bat, father, cut, book, food, shop, chair, vision, jump','Նշանները հնչյուններ են։ /iː/ see, /ɪ/ sit, /e/ bed, /æ/ bat, /ɑː/ father, /ʌ/ cut, /ʊ/ book, /uː/ food, /ʃ/ shop, /tʃ/ chair, /ʒ/ vision, /dʒ/ jump։','The symbols represent sounds. Compare /iː/ see and /ɪ/ sit, /ʊ/ book and /uː/ food, /ʃ/ shop and /tʃ/ chair.'],
 ['ABC','Spelling names','A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z. My name is Nare. N, A, R, E.','Լսիր տառերի անունները և տառ առ տառ ասա անունդ։ Տառի անվանումը և բառի հնչյունը կարող են տարբերվել։','Listen to letter names and spell your name. The name of a letter and its sound in a word may differ.'],
 ['ˈ','Word stress','PHOtograph. phoTOGraphy. FRI day. a VAI la ble.','Բառարանում /ˈ/ նշանը դրվում է շեշտված վանկից առաջ։ Համեմատիր photograph /ˈfəʊtəɡrɑːf/ և photography /fəˈtɒɡrəfi/։','The IPA mark /ˈ/ precedes the stressed syllable. Compare photograph with photography.'],
 ['↗↘','Intonation & connected speech','Are you ready? Where are you going? I’m going to the library. I’ll meet you at the door.','Լսիր՝ ինչպե՞ս է ձայնը փոխվում հարցի վերջում։ Շեշտիր կարևոր բառերը և մեղմացրու at, to և the բառերը։','Listen for pitch at the end of each question. Stress the key words and weaken at, to and the.'],
];
export function Pronunciation({ctx}:{ctx:Context}){
 const {t,lang}=ctx, [index,setIndex]=useState(0),[ipa,title,text,hy,en]=phonetics[index];
 useActivityTimer(ctx,'pronunciation','Pronunciation','speaking');
 const task:ProductionTask={title,prompt:pair(hy,en),target:'30–60 seconds',model:index===7?'Photograph. Photography. Friday. Available.':text,cues:[t('Լսել','Listen'),t('Կրկնել','Repeat'),t('Համեմատել','Compare')]};
 return <><PageTitle title={t('Արտասանություն','Pronunciation')} description={t('Հնչյուններ, նվազագույն զույգեր, շեշտ և խոսքի հոսք։','Sounds, minimal pairs, stress and connected speech.')}/>
 <div className="two-col phonetics-layout"><section className="panel content-panel"><h2>{t('Թեմաներ','Topics')}</h2><div className="library-grid single">{phonetics.map(([s,name],i)=><button className={'library-card '+(index===i?'active':'')} onClick={()=>setIndex(i)} key={s}><span className="icon-badge purple">{s}</span><div><h3>{name}</h3></div><ChevronRight size={16}/></button>)}</div></section>
 <section className="panel content-panel"><Pill><Volume2 size={15}/> {ipa}</Pill><p>{t('Սկզբում լսիր օրինակը։ Այնուհետև կրկնիր նույն արագությամբ և համեմատիր ձայնագրությունն օրինակի հետ։','Listen to the model first. Shadow it at the same pace, then compare your recording with the model.')}</p><Speaking ctx={ctx} task={task} key={ipa}/></section></div></>;
}
