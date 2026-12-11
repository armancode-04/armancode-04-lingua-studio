import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, BookOpen, BookOpenText, ChartNoAxesColumnIncreasing, ChevronDown, ClipboardCheck, Headphones, House, Layers3, Menu, Mic, Moon, NotebookPen, PenLine, RotateCcw, Route, Settings2, Sun, Type, X } from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/noto-sans-armenian';
import '@fontsource-variable/newsreader';
import './style.css';
import { useStudy } from './state';
import { pair } from './model';
import { type Context, Empty } from './ui';
import { Analytics, Dashboard } from './dashboard';
import { LessonView, Path, Tests } from './course';
import { Dictionary, GrammarLibrary, LabView, Pronunciation, Review } from './libraries';
import { Mistakes, Notebook, Settings } from './personal';

const groupTitles=[pair('ՈՒՍՈՒՑՈՒՄ','LEARNING'),pair('ՎԱՐԺԱՆՔ','PRACTICE'),pair('ԻՄ ՏԱՐԱԾՔԸ','MY SPACE')];
const groups=[
 [
  ['/',pair('Գլխավոր','Dashboard'),House],
  ['/path',pair('Ուսումնական ուղի','Learning path'),Route],
  ['/dictionary',pair('Բառարան','Dictionary'),Layers3],
  ['/review',pair('Կրկնություն','Review center'),RotateCcw],
  ['/grammar',pair('Քերականություն','Grammar library'),Type],
 ],
 [
  ['/reading',pair('Ընթերցանություն','Reading library'),BookOpenText],
  ['/listening',pair('Լսողություն','Listening lab'),Headphones],
  ['/speaking',pair('Խոսքի վարժանք','Speaking lab'),Mic],
  ['/writing',pair('Գրավոր խոսք','Writing studio'),PenLine],
  ['/pronunciation',pair('Արտասանություն','Pronunciation'),Mic],
 ],
 [
  ['/tests',pair('Գնահատում','Assessments'),ClipboardCheck],
  ['/mistakes',pair('Իմ սխալները','My mistakes'),RotateCcw],
  ['/notebook',pair('Իմ տետրը','Notebook'),NotebookPen],
  ['/progress',pair('Առաջընթաց','Progress'),ChartNoAxesColumnIncreasing],
 ],
] as const;
function pathNow(){
 const hash=location.hash.slice(1);
 if(hash)return hash.startsWith('/')?hash:'/'+hash;
 if(import.meta.env.VITE_LINGUA_STATIC==='true')return '/';
 return location.pathname==='/'?'/':location.pathname;
}
function App(){
 const {state,change,sync}=useStudy(),lang=state.profile.lang;
 const t=(hy:string,en:string)=>lang==='hy'?hy:en;
 const ctx:Context={state,change,lang,t};
 const [route,setRoute]=useState(pathNow),[mobile,setMobile]=useState(false),[profile,setProfile]=useState(false);
 const [,kind,id,tab]=route.split('/');
 const activeKey=kind==='lesson'?'/path':kind?'/'+kind:'/';
 const navigation=groups.flat().find(item=>item[0]===activeKey);
 useEffect(()=>{
  const onHash=()=>{setRoute(pathNow());setMobile(false);setProfile(false);};
  window.addEventListener('hashchange',onHash);window.addEventListener('popstate',onHash);
  return ()=>{window.removeEventListener('hashchange',onHash);window.removeEventListener('popstate',onHash);};
 },[]);
 useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});},[route]);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dataset.theme=state.profile.theme;},[lang,state.profile.theme]);
 useEffect(()=>{
  if(kind!=='lesson'||!id)return;
  if(state.lastLesson?.id===id&&state.lastLesson.tab===(tab??'overview'))return;
  change(s=>({...s,lastLesson:{at:Date.now(),id,tab:tab??'overview'}}));
 },[kind,id,tab]);
 useEffect(()=>{
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMobile(false);setProfile(false);}};
  window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);
 },[]);
 const update=(partial:Partial<typeof state.profile>)=>change(s=>({...s,profile:{...s.profile,...partial,at:Date.now()}}));
 let body;
 switch(kind){
  case '': body=<Dashboard ctx={ctx}/>;break;
  case 'path':body=<Path key={id} ctx={ctx} moduleId={id}/>;break;
  case 'lesson':body=<LessonView ctx={ctx} id={id} section={tab}/>;break;
  case 'dictionary':body=<Dictionary ctx={ctx}/>;break;
  case 'review':body=<Review ctx={ctx}/>;break;
  case 'grammar':body=<GrammarLibrary ctx={ctx} id={id}/>;break;
  case 'reading':case 'listening':case 'speaking':case 'writing':body=<LabView key={kind} ctx={ctx} kind={kind} id={id}/>;break;
  case 'pronunciation':body=<Pronunciation ctx={ctx}/>;break;
  case 'tests':body=<Tests key={id} ctx={ctx} id={id}/>;break;
  case 'mistakes':body=<Mistakes ctx={ctx}/>;break;
  case 'notebook':body=<Notebook ctx={ctx}/>;break;
  case 'progress':body=<Analytics ctx={ctx}/>;break;
  case 'settings':body=<Settings ctx={ctx} sync={sync}/>;break;
  default:body=<Empty ctx={ctx} title={t('Էջը չի գտնվել','Page not found')} action={{label:t('Գլխավոր','Dashboard'),path:'/'}}/>;
 }
 const profileName=state.profile.name||t('Իմ հաշիվը','My profile');
 const initial=Array.from(profileName)[0].toUpperCase();
 return <div className="shell">
 <a className="skip" href="#main" onClick={e=>{e.preventDefault();document.querySelector('main')?.focus();}}>{t('Անցնել բովանդակությանը','Skip to content')}</a>
 {mobile&&<button className="scrim" aria-label={t('Փակել ընտրացանկը','Close menu')} onClick={()=>setMobile(false)}/>}
 <aside className={'sidebar '+(mobile?'visible':'')}>
 <a className="brand" href="#/" onClick={()=>setMobile(false)} aria-label="Lingua Studio"><span className="brand-mark"><BookOpen size={24} strokeWidth={1.65}/></span><span><strong>Lingua Studio</strong><small>{t('ԱՆԳԼԵՐԵՆ · A2–B1','ENGLISH · A2–B1')}</small></span></a>
 <nav aria-label={t('Հիմնական ընտրացանկ','Main navigation')}>
 {groups.map((group,i)=><div className="nav-group" key={i}><div className="nav-group-title">{groupTitles[i][lang]}</div>
 {group.map(([path,title,Icon])=><a key={path} className={'nav-link '+(path===activeKey?'active':'')} href={'#'+path} aria-current={path===activeKey?'page':undefined} onClick={()=>setMobile(false)}><Icon size={18} strokeWidth={1.65}/><span>{title[lang]}</span></a>)}</div>)}
 </nav>
 <div className="sidebar-end"><a href="#/settings" className={'nav-link '+(kind==='settings'?'active':'')} onClick={()=>setMobile(false)}><Settings2 size={17} strokeWidth={1.7}/>{t('Կարգավորումներ','Settings')}</a></div>
 </aside>
 <div className="main-shell">
 <header className="topbar"><div className="top-left"><button className="icon-button mobile-menu" onClick={()=>setMobile(!mobile)} aria-expanded={mobile} aria-label={t('Ընտրացանկ','Menu')}>{mobile?<X size={22}/>:<Menu size={22}/>}</button><span className="top-title">{navigation?.[1][lang]??t('Կարգավորումներ','Settings')}</span></div>
 <div className="top-tools"><div className="language-toggle" aria-label={t('Միջերեսի լեզուն','Interface language')}><button aria-pressed={lang==='hy'} className={lang==='hy'?'on':''} onClick={()=>update({lang:'hy'})}>ՀԱՅ</button><button aria-pressed={lang==='en'} className={lang==='en'?'on':''} onClick={()=>update({lang:'en'})}>EN</button></div>
 <button className="icon-button theme-toggle" aria-label={t('Փոխել թեման','Toggle theme')} title={t('Փոխել թեման','Toggle theme')} onClick={()=>update({theme:state.profile.theme==='dark'?'light':'dark'})}>{state.profile.theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button>
 <span className="bar-divider"/>
 <div className="profile-control"><button className="profile-button" onClick={()=>setProfile(!profile)} aria-expanded={profile} aria-label={profileName}><span className="avatar">{initial}</span><span className="profile-name">{profileName}</span><ChevronDown size={14}/></button>{profile&&<div className="profile-pop panel"><a href="#/settings" onClick={()=>setProfile(false)}><Settings2 size={16}/>{t('Կարգավորումներ','Settings')}<ArrowUpRight size={14}/></a></div>}</div>
 </div></header>
 <main id="main" tabIndex={-1} className="main-content">{body}</main>
 </div>
 </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
