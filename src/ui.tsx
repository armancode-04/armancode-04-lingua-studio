import { initialMistakeReview } from './remediation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Check, CircleHelp, Clock3, Mic, RotateCcw, Square, Star, Volume2, X } from 'lucide-react';
import { grammar } from './grammar';
import { audioKey } from './audio-key.mjs';
import recordedClips from './audio-index.json';
import { coreWords } from './vocabulary';
import { accepts, newStudyWord, recordEntry, uid, validTaskRoute, type State } from './state';
import type { Localized, ProductionTask, Question, Skill, Word } from './model';

export type Context = { state:State; change:(update:(s:State)=>State)=>void; lang:'hy'|'en'; t:(hy:string,en:string)=>string };
export const tx=(l:Localized,lang:'hy'|'en')=>l[lang];
export const go=(path:string)=>{window.location.hash=path;};
export function Progress({value}:{value:number}){return <div className="progress" role="progressbar" aria-label="Progress" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.min(100,Math.max(0,value))+'%'}}/></div>;}
export function Pill({children,tone='purple'}:{children:ReactNode;tone?:string}){return <span className={'pill '+tone}>{children}</span>;}
export function PageTitle({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:ReactNode}){
 return <div className="page-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</div>;
}
export function Empty({ctx,title,subtitle,action}:{ctx:Context;title:string;subtitle?:string;action?:{label:string;path:string}}){
 return <div className="empty"><div className="icon-badge purple"><BookOpen size={19}/></div><h3>{title}</h3>{subtitle&&<p>{subtitle}</p>}{action&&<a className="btn secondary" href={'#'+action.path}>{action.label}<ArrowRight size={16}/></a>}<span className="sr-only">{ctx.t('Դատարկ բաժին','Empty section')}</span></div>;
}
export function duration(minutes:number,ctx:Context){ return minutes+' '+ctx.t('ր','min'); }
const monthsHy=['հունվար','փետրվար','մարտ','ապրիլ','մայիս','հունիս','հուլիս','օգոստոս','սեպտեմբեր','հոկտեմբեր','նոյեմբեր','դեկտեմբեր'];
const weekdaysHy:Record<string,string>={Monday:'երկուշաբթի',Tuesday:'երեքշաբթի',Wednesday:'չորեքշաբթի',Thursday:'հինգշաբթի',Friday:'ուրբաթ',Saturday:'շաբաթ',Sunday:'կիրակի'};
export function formatDate(at:number,lang:'hy'|'en',full=false){
 const timeZone='Asia/Yerevan';
 if(lang==='en')return new Intl.DateTimeFormat('en-GB',{timeZone,day:'numeric',month:full?'long':'short',...(full?{weekday:'long'}:{})}).format(at);
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone,day:'numeric',month:'numeric',weekday:'long'}).formatToParts(at);
 const part=(key:Intl.DateTimeFormatPartTypes)=>parts.find(p=>p.type===key)?.value??'';
 const date=part('day')+' '+monthsHy[Number(part('month'))-1];
 return full?date+' · '+weekdaysHy[part('weekday')]:date;
}
export const allWords=(state:State)=>[...coreWords,...Object.values(state.words).flatMap(w=>w.custom&&!w.deleted?[w.custom]:[])];

const audioIndex=new Set(recordedClips);
let lastUtterance:SpeechSynthesisUtterance|undefined;
let activeAudio:HTMLAudioElement|undefined;
function readAloud(text:string,rate:number,done:()=>void) {
 if(!('speechSynthesis' in window)) return false;
 window.speechSynthesis.cancel();
 const speech=new SpeechSynthesisUtterance(text);
 const voices=window.speechSynthesis.getVoices();
 const voice=voices.find(v=>v.lang==='en-GB' && v.localService)??voices.find(v=>/^en[-_]/.test(v.lang)&&v.localService);
 if(voices.length&&!voice)return false;
 if(voice) speech.voice=voice;
 speech.lang=voice?.lang??'en-GB';
 speech.rate=rate;
 speech.onend=()=>{if(lastUtterance===speech)lastUtterance=undefined;done();};
 speech.onerror=()=>{if(lastUtterance===speech)lastUtterance=undefined;done();};
 lastUtterance=speech;
 window.speechSynthesis.speak(speech);
 return true;
}
export function Audio({ctx,text,compact=false}:{ctx:Context;text:string;compact?:boolean}){
 const [rate,setRate]=useState(1),[play,setPlay]=useState(false),[unavailable,setUnavailable]=useState(false);
 const player=useRef<HTMLAudioElement>(null), ownSpeech=useRef<SpeechSynthesisUtterance|undefined>(undefined);
 const key=audioKey(text), clip=audioIndex.has(key);
 const supported=clip||'speechSynthesis' in window;
 useEffect(()=>{
  const audio=player.current;
  return ()=>{
   if(audio){audio.pause();if(activeAudio===audio)activeAudio=undefined;}
   if(ownSpeech.current&&lastUtterance===ownSpeech.current)window.speechSynthesis.cancel();
  };
 },[key]);
 async function toggle(){
  const audio=player.current;
  if(play){
   if(audio){audio.pause();audio.currentTime=0;}
   if(ownSpeech.current&&lastUtterance===ownSpeech.current)window.speechSynthesis.cancel();
   setPlay(false);
   return;
  }
  setUnavailable(false);
  if(activeAudio&&activeAudio!==audio)activeAudio.pause();
  if(audio){
   window.speechSynthesis?.cancel();
   activeAudio=audio;
   audio.playbackRate=rate;
   try{await audio.play();}catch{setUnavailable(true);setPlay(false);}
  }else{
   const started=readAloud(text,rate,()=>setPlay(false));
   ownSpeech.current=started?lastUtterance:undefined;
   setPlay(started);
   setUnavailable(!started);
  }
 }
 return <div className={'audio-controls '+(compact?'compact':'')}>
 {clip&&<audio ref={player} src={import.meta.env.BASE_URL+'audio/'+key+'.mp3'} preload="none" onPlay={()=>setPlay(true)} onPause={()=>setPlay(false)} onEnded={()=>setPlay(false)} onError={()=>setUnavailable(true)}/>}
 <button className={compact?'icon-button':'btn secondary'} disabled={!supported} title={ctx.t('Լսել կամ կանգնեցնել','Listen or stop')} aria-label={ctx.t('Լսել կամ կանգնեցնել','Listen or stop')} onClick={toggle}>
 {play?<Square size={16}/>:<Volume2 size={17}/>} {!compact&&(play?ctx.t('Կանգնեցնել','Stop'):ctx.t('Լսել','Listen'))}</button>
 {!compact&&<label className="speed"><span>{ctx.t('Արագություն','Speed')}</span><select value={rate} onChange={e=>{const speed=Number(e.target.value);setRate(speed);if(player.current)player.current.playbackRate=speed;}}><option value={.7}>0.7×</option><option value={.85}>0.85×</option><option value={1}>1×</option><option value={1.15}>1.15×</option></select></label>}
 {(!supported||unavailable)&&!compact&&<small>{ctx.t('Ձայնը հասանելի չէ այս դիտարկիչում։','Audio is unavailable in this browser.')}</small>}
 </div>;
}
export function WordActions({ctx,word}:{ctx:Context;word:Word}){
 const entry=ctx.state.words[word.id];
 const saved=entry&&!entry.deleted;
 function add(favorite:boolean){
  const at=Date.now();
  ctx.change(s=>({...s,words:{...s.words,[word.id]:{...(s.words[word.id]??newStudyWord(at)),...(word.module===0?{custom:word}:{}),deleted:false,favorite,at}}}));
 }
 return <div className="word-actions"><Audio ctx={ctx} text={word.word} compact/>
 <button className={'icon-button '+(saved&&entry.favorite?'favorite':'')} aria-label={ctx.t('Ընտրյալ','Favorite')} title={ctx.t('Ընտրյալ','Favorite')} onClick={()=>add(!entry?.favorite)}><Star size={17} fill={saved&&entry.favorite?'currentColor':'none'}/></button>
 <button className="btn secondary tiny" disabled={saved} onClick={()=>add(false)}>{saved?<Check size={15}/>:ctx.t('Ավելացնել','Save word')}</button></div>;
}
export function WordCard({ctx,word}:{ctx:Context;word:Word}){
 return <article className="panel word-card"><div className="word-top"><div><h3 lang="en">{word.word}</h3><span className="ipa">{word.ipa && '/'+word.ipa+'/'}</span></div><WordActions ctx={ctx} word={word}/></div>
 <b>{word.hy}</b>{word.definition&&<p className="word-definition" lang="en">{word.definition}</p>}{word.example&&<p className="word-example" lang="en">{word.example}</p>}{word.collocation&&<Pill tone="beige">{word.collocation}</Pill>}
 {(word.synonym||word.antonym)&&<p className="muted small">{word.synonym&&ctx.t('Հոմանիշ՝ ','Synonym: ')+word.synonym}{word.synonym&&word.antonym&&' · '}{word.antonym&&ctx.t('Հականիշ՝ ','Antonym: ')+word.antonym}</p>}
 </article>;
}
const basicGloss:Record<string,string>={a:'մի (անորոշ հոդ)',an:'մի (անորոշ հոդ)',the:'որոշիչ հոդ',to:'դեպի, -ին',of:'-ի',is:'է',are:'են',am:'եմ',i:'ես',you:'դու, դուք',we:'մենք',they:'նրանք',he:'նա',she:'նա',it:'այն',his:'նրա',her:'նրա, նրան',their:'նրանց',in:'մեջ',on:'վրա, օրը',at:'մոտ, ժամին',with:'հետ',and:'և',but:'բայց',because:'որովհետև',so:'ուստի',for:'համար',now:'հիմա',this:'այս',that:'այն, որ',there:'այնտեղ',have:'ունենալ',has:'ունի',can:'կարողանալ',if:'եթե',when:'երբ',what:'ինչ',how:'ինչպես',was:'էր',were:'էին',some:'մի քիչ, մի քանի',about:'մասին',from:'-ից',by:'մոտ, միջոցով',which:'որը',not:'ոչ',first:'առաջին',time:'ժամանակ',class:'դաս',home:'տուն',today:'այսօր',week:'շաբաթ',then:'հետո',after:'հետո',before:'առաջ',very:'շատ',here:'այստեղ',them:'նրանց',be:'լինել',as:'որպես',my:'իմ',your:'քո',one:'մեկ',than:'քան',all:'բոլորը',also:'նաև',will:'ապագայի օժանդակ բայ',did:'անցյալ հարցի օժանդակ բայ'};
Object.assign(basicGloss,{
 monday:'երկուշաբթի',mondays:'երկուշաբթի օրերին',tuesday:'երեքշաբթի',wednesday:'չորեքշաբթի',thursday:'հինգշաբթի',friday:'ուրբաթ',fridays:'ուրբաթ օրերին',saturday:'շաբաթ',sunday:'կիրակի',
 lilit:'Լիլիթ',sam:'Սեմ',aram:'Արամ',anna:'Աննա',mariam:'Մարիամ',ani:'Անի',sona:'Սոնա',nare:'Նարե',manchester:'Մանչեսթեր',yerevan:'Երևան',dilijan:'Դիլիջան',king:'Քինգ (փողոցի անվանում)',
 english:'անգլերեն',new:'նոր',called:'անունով, զանգահարեց',comes:'գալիս է',day:'օր',small:'փոքր',café:'սրճարան',cafe:'սրճարան',university:'համալսարան',studies:'սովորում է, ուսում',like:'հավանել',old:'հին',films:'ֆիլմեր',watch:'դիտել',end:'վերջ',ask:'հարցնել',asks:'հարցնում է',writes:'գրում է',wants:'ուզում է',name:'անուն',
 two:'երկու',three:'երեք',four:'չորս',five:'հինգ',six:'վեց',seven:'յոթ',eight:'ութ',nine:'ինը',ten:'տասը',eleven:'տասնմեկ',long:'երկար',inside:'ներսում',woman:'կին',man:'տղամարդ',coat:'վերարկու',looking:'նայող, փնտրող',sitting:'նստած',next:'հաջորդ',lesson:'դաս',friends:'ընկերներ',table:'սեղան',bag:'պայուսակ',looks:'նայում է',
 near:'մոտ',visit:'այցելել',visits:'այցելում է',street:'փողոց',reads:'կարդում է',main:'գլխավոր',says:'ասում է',shows:'ցույց է տալիս',around:'շուրջը',window:'պատուհան','isn’t':'չէ',much:'շատ',piece:'կտոր, միավոր',again:'նորից',evening:'երեկո',down:'ներքև',decides:'որոշում է',come:'գալ',back:'հետ, դեպի նախկին վայրը',
 took:'վերցրեց, գնաց',bus:'ավտոբուս',buses:'ավտոբուսներ',arrived:'ժամանեց',checked:'ստուգեց',walked:'գնաց ոտքով',got:'ստացավ, եղավ',lost:'կորած, մոլորված',few:'մի քանի, քիչ',minutes:'րոպեներ',spent:'անցկացրեց, ծախսեց',afternoon:'կեսօրից հետո',photos:'լուսանկարներ',wrote:'գրեց',short:'կարճ',note:'նշում',start:'սկիզբ, սկսել',last:'անցած, վերջին',
 wakes:'արթնանում է',up:'վերև, դեպի վեր',breakfast:'նախաճաշ',hour:'ժամ',checks:'ստուգում է',always:'միշտ',break:'ընդմիջում',eats:'ուտում է',out:'դուրս','aren’t':'չեն',listening:'լսում է, լսում',story:'պատմություն',lunch:'ճաշ',
 'dentist’s':'ատամնաբույժի',morning:'առավոտ',teacher:'ուսուցիչ',half:'կես',past:'անց, անցյալ','can’t':'չի կարող',go:'գնալ',calls:'զանգահարում է',town:'քաղաք','o’clock':'ուղիղ ժամը',needs:'կարիք ունի',adds:'ավելացնում է',sends:'ուղարկում է',message:'հաղորդագրություն',
 quieter:'ավելի հանգիստ',smaller:'ավելի փոքր',kitchen:'խոհանոց',take:'վերցնել',turns:'հերթեր',washing:'լվացում, լվանում է',takes:'վերցնում է',does:'անում է',laundry:'լվացք',keep:'պահել',person:'մարդ',do:'անել, հարցի օժանդակ բայ',more:'ավելի շատ',weekends:'շաբաթավերջերին',
 every:'ամեն',plan:'պլան, ծրագիր',came:'եկավ',too:'չափազանց, նույնպես',focus:'կենտրոնանալ',going:'գնում է, պատրաստվում է',try:'փորձել',something:'ինչ-որ բան',plans:'պլանավորում է, ծրագրեր',stories:'պատմություններ',make:'անել, ստեղծել',build:'կառուցել, ձևավորել',weeks:'շաբաթներ',
 opened:'բացվեց, բացեց',behind:'ետևում',radio:'ռադիո',grandfather:'պապիկ',expected:'ակնկալում էր',fix:'նորոգել',while:'մինչ, մինչդեռ',waited:'սպասեց',gave:'տվեց',asked:'խնդրեց, հարցրեց',part:'մաս',found:'գտավ',away:'հեռու',helped:'օգնեց',worked:'աշխատեց',radios:'ռադիոներ',people:'մարդիկ',things:'բաներ, իրեր',version:'տարբերակ',easier:'ավելի հեշտ',buy:'գնել',arrange:'կազմակերպել',solve:'լուծել',problems:'խնդիրներ',cannot:'չի կարող',fixed:'նորոգված',deciding:'որոշելը',learning:'սովորելը',
 could:'կարող էր, կարող էին',group:'խումբ',clean:'մաքրել, մաքուր',brought:'բերեց, բերեցին',own:'սեփական',built:'կառուցեց, կառուցեցին',jobs:'գործեր',others:'մյուսները',look:'նայել','don’t':'չեն, չես',need:'կարիք ունենալ',know:'իմանալ',join:'միանալ',started:'սկսեցի, սկսվեց',only:'միայն',knew:'գիտեի, գիտեր',water:'ջուր, ջրել',met:'հանդիպեցի, հանդիպեց'
});
export function ClickText({ctx,text,glossary={}}:{ctx:Context;text:string;glossary?:Record<string,string>}){
 const [active,setActive]=useState('');
 const [custom,setCustom]=useState('');
 const lexical=allWords(ctx.state);
 const tokens=text.split(/(\p{Script=Latin}+(?:[’'-]\p{Script=Latin}+)*)/gu);
 const entry=lexical.find(w=>w.word.toLowerCase()===active)??lexical.find(w=>[w.word+'s',w.word+'ed',w.word+'ing',w.word+'es',w.word.replace(/e$/,'')+'ing'].includes(active));
 const translation=glossary[active]??entry?.hy??basicGloss[active];
 function add(event:FormEvent){
  event.preventDefault();
  if(!custom.trim()) return;
  const at=Date.now(), id='custom:'+active;
  ctx.change(s=>({...s,words:{...s.words,[id]:{...(s.words[id]??newStudyWord(at)),at,deleted:false,custom:{id,word:active,hy:custom.trim(),ipa:'',collocation:'',example:'',module:0,level:'A2'}}}}));
 }
 return <><div className="reading-text" lang="en">{tokens.map((token,i)=>i%2?<button key={i} type="button" aria-pressed={active===token.toLowerCase()} onClick={()=>{setActive(active===token.toLowerCase()?'':token.toLowerCase());setCustom('');}}>{token}</button>:token)}</div>
 {active&&<div className="translation-box"><div><b lang="en">{active}</b><p>{translation??ctx.t('Բառը դեռ բառարանում չկա։','This word has no dictionary entry yet.')}</p></div>
 {entry?<WordActions ctx={ctx} word={entry}/>:translation?<button className="btn secondary tiny" onClick={()=>{const id='custom:'+active;ctx.change(s=>({...s,words:{...s.words,[id]:{...(s.words[id]??newStudyWord()),deleted:false,at:Date.now(),custom:{id,word:active,hy:translation,ipa:'',collocation:'',example:'',module:0,level:'A2'}}}}));}}>{ctx.t('Պահել','Save')}</button>:<form className="inline-form" onSubmit={add}><input aria-label={ctx.t('Թարգմանություն','Translation')} value={custom} onChange={e=>setCustom(e.target.value)} placeholder={ctx.t('Իմ թարգմանությունը','My translation')}/><button className="btn secondary tiny" type="submit">{ctx.t('Պահել','Save')}</button></form>}
 <button className="icon-button" aria-label={ctx.t('Փակել','Close')} onClick={()=>setActive('')}><X size={16}/></button></div>}</>;
}
export function GrammarBlock({ctx,id}:{ctx:Context;id:string}){
 const r=grammar.find(g=>g.id===id); if(!r)return null;
 return <div className="grammar-block"><h3>{r.title}</h3><p>{r.explain}</p><div className="table-scroll"><table><thead><tr><th>{ctx.t('Կառուցվածք','Structure')}</th><th>{ctx.t('Օրինակ','Example')}</th></tr></thead><tbody>
 {r.forms.map((row,i)=><tr key={i}><td><code>{row[1]}</code></td><td><b lang="en">{r.examples[i][0]}</b><small>{r.examples[i][1]}</small></td></tr>)}</tbody></table></div>
 <div className="callout"><b>{ctx.t('Համեմատիր հայերենի հետ','Compare with Armenian')}</b><p>{r.contrast}</p></div><p className="mistake-tip"><CircleHelp size={17}/><span>{r.mistake}</span></p></div>;
}

export function Quiz({ctx,questions,source,finish,retryMistake,assessment=false,onAnswer,canRetry=true}:{ctx:Context;questions:Question[];source:string;finish?:(score:number,total:number)=>void;retryMistake?:string;assessment?:boolean;onAnswer?:(q:Question,correct:boolean,at:number)=>void;canRetry?:boolean}){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState(''),[order,setOrder]=useState<number[]>([]);
 const [checked,setChecked]=useState<boolean|null>(null),[score,setScore]=useState(0),[done,setDone]=useState(false);
 const q=questions[index];
 function clear(){setAnswer('');setOrder([]);setChecked(null);}
 function submit(event:FormEvent){
  event.preventDefault();
  if(checked!==null||!q) return;
  const given=q.order?order.map(i=>q.order![i]).join(' '):answer.trim();
  if(!given)return;
  const correct=accepts(given,q.answers);
  setChecked(correct);setScore(n=>n+Number(correct));
  const activity=recordEntry(q.skill,source,correct);
  const at=Date.now();
  const route=validTaskRoute(location.hash)?location.hash:undefined;
  const mistake={id:uid(),q,answer:given,source,at,route};
  ctx.change(s=>({...s,activity:{...s.activity,[activity.id]:activity},mistakes:correct
   ? retryMistake&&s.mistakes[retryMistake]?{...s.mistakes,[retryMistake]:{...s.mistakes[retryMistake],resolved:at,review:s.mistakes[retryMistake].review??initialMistakeReview(s.mistakes[retryMistake].at)}}:s.mistakes
   : {...s.mistakes,[mistake.id]:mistake}}));
  onAnswer?.(q,correct,at);
 }
 if(!q)return null;
 if(done)return <div className="quiz-result">
  <div className="icon-badge olive"><Check size={23}/></div><h3>{ctx.t('Արդյունք','Result')} · {score}/{questions.length}</h3>
  <Progress value={100*score/questions.length}/><p>{score/questions.length>=.8?ctx.t('Թեման կարող ես կիրառել հաջորդ առաջադրանքում։','Use this topic in the next task.'):ctx.t('Դիտիր սխալների բացատրությունները և նորից փորձիր։','Review the explanations and try again.')}</p>
  <div className="actions">{canRetry&&<button className="btn secondary" onClick={()=>{clear();setIndex(0);setScore(0);setDone(false);}}><RotateCcw size={16}/>{ctx.t('Կրկնել','Retry')}</button>}{score<questions.length&&<a className="btn secondary" href="#/mistakes">{ctx.t('Իմ սխալները','My mistakes')}<ArrowRight size={16}/></a>}</div></div>;
 return <form className="quiz" onSubmit={submit}><div className="quiz-meta"><Pill>{index+1} / {questions.length}</Pill>{assessment&&<span>{ctx.t('Ստուգում','Assessment')}</span>}</div>
 <h3>{q.prompt}</h3>
 {q.order?<div className="ordering"><div className="word-bank answer-bank">{order.map((i,j)=><button className="word-token" type="button" disabled={checked!==null} key={i} onClick={()=>setOrder(order.filter((_,k)=>j!==k))}>{q.order![i]}</button>)}{!order.length&&<small>{ctx.t('Ընտրիր բառերը ճիշտ հերթականությամբ','Select the words in order')}</small>}</div>
 <div className="word-bank">{q.order.map((word,i)=><button className="word-token" key={i} type="button" disabled={order.includes(i)||checked!==null} onClick={()=>setOrder([...order,i])}>{word}</button>)}</div></div>
 :q.options?<div className="choices" role="radiogroup" aria-label={q.prompt}>{q.options.map(o=><label className={answer===o?'selected':''} key={o}><input type="radio" name={q.id} value={o} checked={answer===o} disabled={checked!==null} onChange={()=>setAnswer(o)}/>{o}</label>)}</div>
 :<input className="answer-input" aria-label={ctx.t('Քո պատասխանը','Your answer')} placeholder={ctx.t('Գրիր պատասխանը…','Type your answer…')} value={answer} onChange={e=>setAnswer(e.target.value)} disabled={checked!==null} autoComplete="off"/>}
 {checked!==null&&<div role="status" className={'feedback '+(checked?'good':'bad')}><b>{checked?ctx.t('Ճիշտ է','Correct'):ctx.t('Օրինակելի պատասխան','Expected answer')+': '+q.answers[0]}</b><p>{q.explain}</p>{q.rule&&<a href={'#/grammar/'+q.rule}>{ctx.t('Կարդալ կանոնը','Open the rule')} ↗</a>}</div>}
 {checked===null?<button className="btn primary" type="submit" disabled={q.order?order.length!==q.order.length:!answer.trim()}>{ctx.t('Ստուգել','Check answer')}</button>
 :<button className="btn primary" type="button" onClick={()=>{if(index===questions.length-1){setDone(true);finish?.(score,questions.length);}else{clear();setIndex(index+1);}}}>{index===questions.length-1?ctx.t('Տեսնել արդյունքը','View result'):ctx.t('Հաջորդ հարցը','Next question')}<ArrowRight size={16}/></button>}</form>;
}

export function Writing({ctx,id,task,onDone}:{ctx:Context;id:string;task:ProductionTask;onDone?:()=>void}){
 const [checks,setChecks]=useState<string[]>([]);
 const text=ctx.state.drafts[id]?.text??'';
 const words=text.trim().match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length??0;
 const list=[ctx.t('Պատասխանել եմ առաջադրանքին','I answered the prompt'),ctx.t('Ստուգել եմ բառակարգը և ժամանակաձևերը','I checked word order and verb tenses'),ctx.t('Մտքերը կապել եմ իրար և վերանայել ուղղագրությունը','I linked my ideas and checked spelling')];
 const saved=Object.values(ctx.state.writing).filter(w=>w.task===id).sort((a,b)=>b.at-a.at);
 return <div className="production"><h3>{task.title}</h3><p>{tx(task.prompt,ctx.lang)}</p><div className="chips">{task.cues.map(c=><Pill key={c}>{c}</Pill>)}</div>
 <label>{ctx.t('Քո սևագիրը','Your draft')}<textarea value={text} lang="en" maxLength={12000} onChange={e=>{const next=e.target.value;ctx.change(s=>({...s,drafts:{...s.drafts,[id]:{at:Date.now(),text:next}}}));}} placeholder={ctx.t('Սկսիր գրել այստեղ…','Start writing here…')}/></label>
 <div className="editor-meta"><span>{words} {ctx.t('բառ','words')} · {task.target}</span><span>{ctx.t('Ինքնապահպանվող սևագիր','Draft autosaves')}</span></div>
 <details><summary>{ctx.t('Օրինակելի պատասխան և կառուցվածք','Model answer and structure')}</summary><p className="reading-text">{task.model}</p><p>{ctx.t('Սկզբում հստակ նշիր նպատակը։ Հետո ավելացրու մանրամասներ ու կապակցող բառեր։ Վերջում կարդա ամբողջ տեքստը և ստուգիր, որ յուրաքանչյուր բայ համապատասխան ժամանակաձևով է։','State your purpose first. Add details and linking words. Read the whole text and check that each verb uses the tense you intend.')}</p></details>
 <fieldset className="self-check"><legend>{ctx.t('Ինքնաստուգում','Self-assessment')}</legend>{list.map(c=><label key={c}><input type="checkbox" checked={checks.includes(c)} onChange={()=>setChecks(checks.includes(c)?checks.filter(x=>x!==c):[...checks,c])}/>{c}</label>)}</fieldset>
 <button className="btn primary" disabled={!words} onClick={()=>{const item=recordEntry('writing',task.title,undefined);ctx.change(s=>({...s,activity:{...s.activity,[item.id]:item},writing:{...s.writing,[item.id]:{at:item.at,text,task:id,checks}}}));onDone?.();}}><Check size={17}/>{ctx.t('Պահել աշխատանքը','Save submission')}</button>
 {saved.length>0&&<details><summary>{ctx.t('Աշխատանքների պատմություն','Submission history')} · {saved.length}</summary>{saved.map((w,i)=><article className="history-item" key={i}><small>{formatDate(w.at,ctx.lang)} · {w.checks.length}/3 {ctx.t('ինքնաստուգման կետ','self-check items')}</small><p className="reading-text">{w.text}</p></article>)}</details>}</div>;
}

export function Speaking({ctx,task,onDone}:{ctx:Context;task:ProductionTask;onDone?:()=>void}){
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),url=useRef<string>(''),mounted=useRef(true),timeout=useRef<number|undefined>(undefined);
 const [recording,setRecording]=useState(false),[file,setFile]=useState(''),[message,setMessage]=useState(''),[marked,setMarked]=useState(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;window.clearTimeout(timeout.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(url.current)URL.revokeObjectURL(url.current);};},[]);
 async function record(){
  if(recorder.current?.state==='recording'){recorder.current.stop();return;}
  setMessage('');
  try {
   if(!navigator.mediaDevices?.getUserMedia||!('MediaRecorder'in window))throw Error();
   const media=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!mounted.current){media.getTracks().forEach(t=>t.stop());return;}
   stream.current=media;
   const next=new MediaRecorder(media); recorder.current=next;
   const chunks:Blob[]=[];
   next.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   next.onstop=()=>{window.clearTimeout(timeout.current);media.getTracks().forEach(t=>t.stop());if(!mounted.current)return;if(url.current)URL.revokeObjectURL(url.current);url.current=URL.createObjectURL(new Blob(chunks,{type:next.mimeType||'audio/webm'}));setFile(url.current);setRecording(false);};
   next.start();setRecording(true);
   timeout.current=window.setTimeout(()=>{if(next.state==='recording')next.stop();},180000);
  } catch {stream.current?.getTracks().forEach(t=>t.stop());setMessage(ctx.t('Միկրոֆոնը հասանելի չէ։ Բարձրաձայն պատասխանիր և օգտագործիր ինքնաստուգումը։','The microphone is unavailable. Answer out loud and use the self-check.'));}
 }
 return <div className="production"><h3>{task.title}</h3><p>{tx(task.prompt,ctx.lang)}</p><Pill tone="beige"><Clock3 size={14}/>{task.target}</Pill>
 <div className="chips">{task.cues.map(c=><Pill key={c}>{c}</Pill>)}</div>
 <div className="record-box"><button className="btn secondary" onClick={record}>{recording?<Square size={17}/>:<Mic size={17}/>} {recording?ctx.t('Ավարտել ձայնագրումը','Stop recording'):ctx.t('Ձայնագրել պատասխանը','Record answer')}</button>
 {file&&<audio controls src={file}/>}<p className="muted small">{message||ctx.t('Ձայնագրությունը մնում է այս էջում։ Լսիր այն և համեմատիր օրինակի հետ։','Recording stays on this page. Play it back and compare it with the model.')}</p></div>
 <details><summary>{ctx.t('Լսել օրինակելի պատասխանը','Hear a model answer')}</summary><p className="reading-text" lang="en">{task.model}</p><Audio ctx={ctx} text={task.model}/></details>
 <fieldset className="self-check"><legend>{ctx.t('Ինքնագնահատում','Self-assessment')}</legend>{[ctx.t('Ավարտեցի միտքս և տվեցի կոնկրետ օրինակ','I completed my thought and gave a specific example'),ctx.t('Նախադասություններն ու շեշտադրումը հասկանալի էին','My sentences and stress were clear')].map(s=><label key={s}><input type="checkbox"/>{s}</label>)}</fieldset>
 <button className="btn primary" disabled={marked} onClick={()=>{const item=recordEntry('speaking',task.title,undefined);ctx.change(s=>({...s,activity:{...s.activity,[item.id]:item}}));setMarked(true);onDone?.();}}><Check size={17}/>{marked?ctx.t('Գրանցված է','Practice logged'):ctx.t('Գրանցել վարժանքը','Log practice')}</button></div>;
}

export function useActivityTimer(ctx:Context,key:string,label:string,skill?:Skill){
 const change=useRef(ctx.change);change.current=ctx.change;
 useEffect(()=>{
  let start=performance.now(), elapsed=0;
  const update=()=>{
   const now=performance.now();
   if(start) elapsed+=now-start;
   start=document.visibilityState==='visible'?now:0;
  };
  function commit(){
   update();
   if(elapsed<5000)return;
   const entry=recordEntry(skill,label,undefined,Math.round(elapsed/1000));
   elapsed=0;change.current(s=>({...s,activity:{...s.activity,[entry.id]:entry}}));
  }
  document.addEventListener('visibilitychange',update);
  const interval=setInterval(commit,30000);
  return ()=>{clearInterval(interval);document.removeEventListener('visibilitychange',update);commit();};
 },[key,label,skill]);
}
