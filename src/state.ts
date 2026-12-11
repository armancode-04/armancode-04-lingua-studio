import { useEffect, useState } from 'react';
import type { Question, Skill, Word } from './model';
import { mergeStates } from './merge.mjs';

export type MistakeReview = {stage:number; nextAt:number|null; at:number};
export type Mistake = { id:string; q:Question; answer:string; source:string; at:number; resolved?:number; review?:MistakeReview; route?:string };
export type Result = { id:string; name:string; category:string; score:number; total:number; at:number };
export type Activity = { id:string; skill?:Skill; success?:boolean; label:string; seconds?:number; at:number };
type StudyWord = { at:number; due:number; step:number; lapses:number; history:{ id:string; at:number; grade:number }[]; favorite:boolean; custom?:Word; deleted?:boolean };
type Note = { at:number; title:string; body:string; lesson:string; deleted?:boolean };
type Draft = { at:number; text:string };
type Profile = { at:number; name:string; lang:'hy'|'en'; theme:'light'|'dark'; minutes:number };
export type State = {
 version:1; touched:number; profile:Profile; completed:Record<string,number>;
 lastLesson?:{at:number; id:string; tab:string}; sections:Record<string,number>; words:Record<string,StudyWord>;
 mistakes:Record<string,Mistake>; results:Record<string,Result>; activity:Record<string,Activity>;
 notes:Record<string,Note>; drafts:Record<string,Draft>; writing:Record<string,{at:number;text:string;task:string; checks:string[]}>;
};
export const blankState:State = {version:1,touched:0,profile:{at:0,name:'',lang:'hy',theme:'light',minutes:45},completed:{},sections:{},words:{},mistakes:{},results:{},activity:{},notes:{},drafts:{},writing:{}};
const key = 'lingua-studio-v1';
const liveKey = 'lingua-studio-api-v1';
export const uid = () => crypto.randomUUID();
export const day = (time = Date.now()) => new Date(time).toLocaleDateString('en-CA',{timeZone:'Asia/Yerevan'});
export const validTaskRoute = (route:unknown):route is string => typeof route==='string' && /^#\/[a-z][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*){0,2}$/.test(route);
const records = (x:unknown):x is Record<string,unknown> => !!x && typeof x==='object' && !Array.isArray(x) && Object.keys(x).length <= 30000;

export function validState(value:unknown):value is State {
 if (!records(value) || value.version !== 1 || typeof value.touched !== 'number') return false;
 const profile=value.profile;
 if (!records(profile) || typeof profile.name!=='string' || typeof profile.at!=='number' ||
 !['hy','en'].includes(String(profile.lang)) || !['light','dark'].includes(String(profile.theme)) ||
 ![30,45,60].includes(Number(profile.minutes))) return false;
 const mapFields:Record<string,string[]> = {words:['at','due','step','lapses'],mistakes:['at'],results:['at','score','total'],
 activity:['at'],notes:['at'],drafts:['at'],writing:['at']};
 for (const [map, numbers] of Object.entries(mapFields)){
  const entries=value[map];
  if(!records(entries) || !Object.values(entries).every(x=>records(x) && numbers.every(n=>typeof x[n]==='number'))) return false;
 }
 if(!['completed','sections'].every(m=>records(value[m]) && Object.values(value[m] as object).every(x=>typeof x==='number'))) return false;
 const array=(x:unknown)=>Array.isArray(x) && x.every(v=>typeof v==='string');
 if(!Object.values(value.words as object).every(x=>typeof x.favorite==='boolean' && Array.isArray(x.history) &&
  x.history.every((entry:unknown)=>records(entry) && typeof entry.id==='string' && typeof entry.at==='number' && typeof entry.grade==='number') &&
  (!x.custom || ['id','word','hy','ipa','collocation','example','level'].every(k=>typeof x.custom[k]==='string'))))return false;
 if(!Object.values(value.mistakes as object).every(x=>typeof x.id==='string' && typeof x.answer==='string' && typeof x.source==='string' &&
  (x.route===undefined || validTaskRoute(x.route)) &&
  (!x.review || (records(x.review) && typeof x.review.stage==='number' && Number.isInteger(x.review.stage)
   && x.review.stage>=0 && x.review.stage<=5 && Number.isFinite(x.review.at)
   && (x.review.stage===5 ? x.review.nextAt===null : Number.isFinite(x.review.nextAt)))) &&
  records(x.q) && typeof x.q.prompt==='string' && typeof x.q.explain==='string' && array(x.q.answers) && (!x.q.options || array(x.q.options)) && (!x.q.order || array(x.q.order))))return false;
 if(!Object.values(value.results as object).every(x=>typeof x.name==='string' && typeof x.category==='string') ||
 !Object.values(value.activity as object).every(x=>typeof x.label==='string') ||
 !Object.values(value.notes as object).every(x=>['title','body','lesson'].every(k=>typeof x[k]==='string')) ||
 !Object.values(value.drafts as object).every(x=>typeof x.text==='string') ||
 !Object.values(value.writing as object).every(x=>typeof x.text==='string' && typeof x.task==='string' && array(x.checks)))return false;
 return !value.lastLesson || (records(value.lastLesson) && typeof value.lastLesson.id==='string' && typeof value.lastLesson.tab==='string' && typeof value.lastLesson.at==='number');
}

function initial():State {
 try {const x:unknown=JSON.parse(localStorage.getItem(key)??'null'); if(validState(x)) return x;} catch {}
 return blankState;
}

export function useStudy() {
 const [state,setState]=useState(initial);
 const [sync,setSync]=useState<'local'|'server'>('local');
 const [pending,setPending]=useState(0);
 useEffect(()=>{
   try {localStorage.setItem(key,JSON.stringify(state));} catch {}
 },[state]);
 useEffect(()=>{
   if(import.meta.env.VITE_LINGUA_STATIC==='true')return;
   const controller=new AbortController();
   const timer=setTimeout(async ()=>{
     try {
       const response=await fetch('/api/study',{method:'POST',headers:{'Content-Type':'application/json','X-Lingua-Client':liveKey},body:JSON.stringify(state),signal:controller.signal});
       if(!response.ok) throw Error();
       const next:unknown=await response.json();
       if(controller.signal.aborted || !validState(next)) return;
       setSync('server');
       setState(current=>{
         const merged=mergeStates(current,next) as State;
         return JSON.stringify(current)===JSON.stringify(merged)?current:merged;
       });
     } catch { if(!controller.signal.aborted) setSync('local'); }
   },state.touched?500:30);
   return ()=>{clearTimeout(timer);controller.abort();};
 },[state,pending]);
 useEffect(()=>{
   const refresh=()=>setPending(n=>n+1);
   const interval=setInterval(refresh,20000);
   window.addEventListener('focus',refresh);
   window.addEventListener('online',refresh);
   return ()=>{clearInterval(interval);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);};
 },[]);
 function change(update:(state:State)=>State) {
   setState(old=>({ ...update(old), touched:Date.now() }));
 }
 return {state,change,sync};
}

const intervals = [1,3,7,14,30,60,120];
export const dueWords = (state:State, now=Date.now()) => Object.entries(state.words)
 .filter(([,w])=>!w.deleted && w.due<=now).sort(([,a],[,b])=>a.due-b.due);
export const newStudyWord = (at=Date.now()):StudyWord => ({at,due:at,step:0,lapses:0,history:[],favorite:false});
export function gradeWord(study:StudyWord, grade:number, at=Date.now()):StudyWord {
 const step = grade===0 ? 0 : grade===1 ? Math.max(0,study.step-1) : Math.min(intervals.length,study.step+(grade===3?2:1));
 const delay = grade===0 ? 10*60_000 : grade===1 ? 8*3600_000 : intervals[step-1]*86400_000;
 return {...study,at,due:at+delay,step,lapses:study.lapses+Number(grade===0),history:[...study.history,{id:uid(),at,grade}]};
}
const contractions: [RegExp,string][]=[
 [/\bcan't\b/g,'cannot'],[/\bcan not\b/g,'cannot'],[/\bwon't\b/g,'will not'],[/n't\b/g,' not'],
 [/\b(i)'m\b/g,'$1 am'],[/\b(you|we|they)'re\b/g,'$1 are'],[/\b(i|you|we|they)'ve\b/g,'$1 have'],
 [/\b(i|you|he|she|it|we|they)'ll\b/g,'$1 will'],[/\b(he|she|it)'s\b/g,'$1 is'],
 [/^'m\b/g,'am'],[/^'re\b/g,'are'],
];
export function normalize(text:string) {
 let result=text.toLowerCase().normalize('NFKC').replace(/[’‘]/g,"'").trim().replace(/\s+/g,' ');
 for(const [pattern,full] of contractions) result=result.replace(pattern,full);
 return result.replace(/[^\p{L}\p{N}:]+/gu,' ').trim().replace(/\s+/g,' ');
}
export const accepts=(given:string,answers:string[]) => answers.some(a=>normalize(a)===normalize(given));
export const recordEntry=(skill:Skill|undefined,label:string,success?:boolean,seconds?:number):Activity=>({id:uid(),at:Date.now(),skill,label,success,seconds});
