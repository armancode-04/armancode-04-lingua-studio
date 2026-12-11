import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Download, FileUp, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { grammar } from './grammar';
import { lessons } from './lessons';
import { skills, type Skill } from './model';
import { mergeStates } from './merge.mjs';
import { uid, validState } from './state';
import { Empty, formatDate, PageTitle, Pill, Quiz, type Context } from './ui';
import { MistakeReviewBlock } from './mistake-review';

export function Mistakes({ctx}:{ctx:Context}){
 const {t}=ctx;
 const [filter,setFilter]=useState('open'),[selected,setSelected]=useState('');
 const items=Object.values(ctx.state.mistakes).filter(m=>filter==='all'||(filter==='open'?!m.resolved:!!m.resolved)).sort((a,b)=>b.at-a.at);
 const pool=[...lessons.flatMap(l=>[...l.practice,...l.assessment]),...grammar.flatMap(g=>g.practice)];
 return <><PageTitle title={t('Իմ սխալները','My mistakes')} description={t('Բացատրություն, կանոն և կրկնելու հնարավորություն յուրաքանչյուր պատասխանի համար։','Explanations, rules and another attempt for each missed answer.')}/>
 <MistakeReviewBlock ctx={ctx}/>
 <div className="filters">{[['open',t('Կրկնել','To revisit')],['resolved',t('Ուղղված','Resolved')],['all',t('Բոլորը','All')]].map(([id,label])=><button className={filter===id?'active':''} onClick={()=>setFilter(id)} key={id}>{label}</button>)}<span>{items.length}</span></div>
 {items.length?items.map(m=>{
  const rule=grammar.find(g=>g.id===m.q.rule),skill=skills[m.q.skill as Skill];
  const original=(m.q.skill==='reading'||m.q.skill==='listening')?m.route:undefined;
  const similar=m.q.rule?pool.find(q=>q.rule===m.q.rule&&q.id!==m.q.id):undefined;
  return <article className="panel content-panel mistake-card" key={m.id}><div className="section-head"><div className="chips"><Pill tone={m.resolved?'olive':'purple'}>{m.resolved?t('Ուղղված','Resolved'):rule?.title??(skill?.[ctx.lang]??t('Վարժանք','Practice'))}</Pill><span className="muted small">{m.source}</span></div><small>{formatDate(m.at,ctx.lang)}</small></div>
  <h3>{m.q.prompt}</h3><div className="compare-answers"><div className="feedback bad"><small>{t('Քո պատասխանը','Your answer')}</small><b>{m.answer}</b></div><div className="feedback good"><small>{t('Օրինակելի պատասխան','Expected answer')}</small><b>{m.q.answers[0]}</b></div></div>
  <p>{m.q.explain}</p>{rule&&<p className="muted">{rule.examples[0][0]} · {rule.examples[0][1]}</p>}
  <div className="actions">{rule&&<a className="btn secondary" href={'#/grammar/'+rule.id}>{t('Քերականական կանոն','Grammar rule')}<ArrowRight size={15}/></a>}
  {original?<a className="btn secondary" href={original}><RotateCcw size={16}/>{t('Վերադառնալ առաջադրանքին','Return to the passage')}</a>:<button className="btn secondary" onClick={()=>setSelected(selected===m.id?'':m.id)}><RotateCcw size={16}/>{similar?t('Նման վարժություն','Try a similar question'):t('Կրկնել հարցը','Retry question')}</button>}</div>
  {selected===m.id&&<Quiz ctx={ctx} questions={[similar??m.q]} source={m.source} retryMistake={m.id}/>}</article>;
 }):<Empty ctx={ctx} title={t('Այստեղ դեռ սխալներ չկան','No mistakes here yet')} subtitle={t('Վարժությունների պատասխանները կավելացվեն ավտոմատ։','Missed exercise answers are added automatically.')} action={{label:t('Շարունակել ուսուցումը','Continue learning'),path:'/path'}}/>}</>;
}

export function Notebook({ctx}:{ctx:Context}){
 const {t}=ctx;
 const [selected,setSelected]=useState(''),[editing,setEditing]=useState(false),[search,setSearch]=useState('');
 const notes=Object.entries(ctx.state.notes).filter(([,n])=>!n.deleted&&[n.title,n.body].some(x=>x.toLowerCase().includes(search.toLowerCase()))).sort(([,a],[,b])=>b.at-a.at);
 const note=ctx.state.notes[selected];
 function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const fields=new FormData(event.currentTarget),title=String(fields.get('title')??'').trim(),body=String(fields.get('body')??'').trim(),lesson=String(fields.get('lesson')??'');
  if(!title||!body)return;
  const id=selected||uid(),at=Date.now();
  ctx.change(s=>({...s,notes:{...s.notes,[id]:{at,title,body,lesson}}}));setEditing(false);setSelected('');
 }
 return <><PageTitle title={t('Իմ տետրը','Notebook')} description={t('Գրի առ կանոններ, օրինակներ և հարցեր ու կապիր դրանք դասերի հետ։','Keep rules, examples and questions attached to your lessons.')} action={<button className="btn primary" onClick={()=>{setSelected('');setEditing(true);}}><Plus size={17}/>{t('Նոր նշում','New note')}</button>}/>
 {editing&&<form key={selected||'new'} className="panel content-panel notebook-form" onSubmit={save}><label>{t('Վերնագիր','Title')}<input name="title" defaultValue={note?.title} maxLength={140} required/></label><label>{t('Դաս','Lesson')}<select name="lesson" defaultValue={note?.lesson??''}><option value="">{t('Ընդհանուր նշում','General note')}</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.title[ctx.lang]}</option>)}</select></label><label>{t('Նշում','Note')}<textarea name="body" defaultValue={note?.body} required maxLength={20000}/></label><div className="actions"><button className="btn primary"><Check size={17}/>{t('Պահել','Save')}</button><button className="btn secondary" type="button" onClick={()=>{setEditing(false);setSelected('');}}>{t('Չեղարկել','Cancel')}</button></div></form>}
 <div className="toolbar"><input type="search" aria-label={t('Որոնել նշում','Search notes')} placeholder={t('Որոնել նշում…','Search notes…')} value={search} onChange={e=>setSearch(e.target.value)}/></div>
 {notes.length?<div className="two-col">{notes.map(([id,n])=><article className="panel content-panel note-card" key={id}><div className="section-head"><Pill tone="beige">{formatDate(n.at,ctx.lang)}</Pill><div className="actions"><button className="icon-button" aria-label={t('Խմբագրել','Edit')} onClick={()=>{setSelected(id);setEditing(true);window.scrollTo({top:0,behavior:'smooth'});}}><Pencil size={17}/></button>
 <button className="icon-button" aria-label={t('Ջնջել','Delete')} onClick={()=>{if(window.confirm(t('Ջնջե՞լ այս նշումը։','Delete this note?'))){ctx.change(s=>({...s,notes:{...s.notes,[id]:{...n,at:Date.now(),deleted:true}}}));if(selected===id){setSelected('');setEditing(false);}}}}><Trash2 size={16}/></button></div></div><h3>{n.title}</h3><p>{n.body}</p>
 {n.lesson&&<a className="text-link" href={'#/lesson/'+n.lesson}>{lessons.find(l=>l.id===n.lesson)?.title[ctx.lang]}<ArrowRight size={15}/></a>}</article>)}</div>:
 <Empty ctx={ctx} title={search?t('Նշում չի գտնվել','No matching notes'):t('Դեռ նշումներ չկան','No notes yet')} subtitle={t('Ավելացրու օրինակ, հարց կամ այն կանոնը, որը ցանկանում ես հիշել։','Save an example, a question, or a rule you want to remember.')}/>}</>;
}

export function Settings({ctx,sync}:{ctx:Context;sync:'local'|'server'}){
 const input=useRef<HTMLInputElement>(null);
 const [notice,setNotice]=useState('');
 const {t,state}=ctx;
 function update(partial:Partial<typeof state.profile>){ctx.change(s=>({...s,profile:{...s.profile,...partial,at:Date.now()}}));}
 function backup(){
  const file=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download='lingua-studio-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <><PageTitle title={t('Կարգավորումներ','Settings')} description={t('Անհատականացրու միջերեսը և կառավարիր ուսումնական տվյալները։','Personalise your workspace and manage your study data.')}/>
 <div className="two-col"><section className="panel content-panel notebook-form"><h2>{t('Իմ հաշիվը','My profile')}</h2><label>{t('Անուն','Name')}<input value={state.profile.name} onChange={e=>update({name:e.target.value})} maxLength={40} placeholder={t('Քո անունը','Your name')}/></label>
 <label>{t('Միջերեսի լեզուն','Interface language')}<select value={state.profile.lang} onChange={e=>update({lang:e.target.value as typeof state.profile.lang})}><option value="hy">Հայերեն</option><option value="en">English</option></select></label>
 <label>{t('Գունային թեմա','Colour theme')}<select value={state.profile.theme} onChange={e=>update({theme:e.target.value as typeof state.profile.theme})}><option value="light">{t('Լուսավոր','Light')}</option><option value="dark">{t('Մուգ','Dark')}</option></select></label>
 <label>{t('Օրական նպատակ','Daily study target')}<select value={state.profile.minutes} onChange={e=>update({minutes:Number(e.target.value)})}>{[30,45,60].map(m=><option key={m} value={m}>{m} {t('րոպե','minutes')}</option>)}</select></label></section>
 <section className="panel content-panel"><h2>{t('Պահպանում և համաժամացում','Storage and sync')}</h2><Pill tone={sync==='server'?'olive':'beige'}>{sync==='server'?t('Համաժամացված պահպանում','Server sync connected'):t('Տեղային պահպանում','Saved in this browser')}</Pill>
 <p>{t('Ներբեռնիր պահուստային պատճենը կամ միավորիր այն այս հաշվի տվյալների հետ։','Download a backup or merge an existing backup into this account.')}</p>
 <div className="actions"><button className="btn primary" onClick={backup}><Download size={17}/>{t('Արտահանել JSON','Export JSON')}</button><button className="btn secondary" onClick={()=>input.current?.click()}><FileUp size={17}/>{t('Ներմուծել JSON','Import JSON')}</button></div>
 <input ref={input} hidden type="file" accept="application/json,.json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>4*1024*1024)throw Error();const data:unknown=JSON.parse(await f.text());if(!validState(data))throw Error();ctx.change(s=>mergeStates(s,data));setNotice(t('Պահուստային տվյալները միավորվեցին։','Backup merged successfully.'));}catch{setNotice(t('Պահուստային ֆայլը անվավեր է։','This backup file is invalid.'));}}}/>
 {notice&&<div role="status" className="callout">{notice}</div>}</section></div></>;
}
