'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {Heart} from 'lucide-react';
import {emptyRecord,parseRecord,STORAGE_KEY,TERMS_VERSION,type PreferencesRecord} from '../domain/storage';
interface Context {record:PreferencesRecord;temporary:boolean;toggle:(id:string)=>void;accept:()=>void;reset:()=>void}
const PreferencesContext=createContext<Context|null>(null);
export function PreferencesProvider({children}:{children:ReactNode}){
  const [record,setRecord]=useState(emptyRecord);const [temporary,setTemporary]=useState(false);
  useEffect(()=>{try{setRecord(parseRecord(window.localStorage.getItem(STORAGE_KEY)));}catch{setTemporary(true);}const sync=(e:StorageEvent)=>{if(e.key===STORAGE_KEY||e.key===null)setRecord(parseRecord(e.newValue));};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
  function save(next:PreferencesRecord){setRecord(next);try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setTemporary(false);}catch{setTemporary(true);}}
  const ctx={record,temporary,toggle:(id:string)=>save({...record,favorites:record.favorites.includes(id)?record.favorites.filter(x=>x!==id):[...record.favorites,id].slice(0,100)}),accept:()=>save({...record,terms:{version:TERMS_VERSION,acceptedAt:new Date().toISOString()}}),reset:()=>{setRecord(emptyRecord());try{window.localStorage.removeItem(STORAGE_KEY);setTemporary(false);}catch{setTemporary(true);}}};
  return <PreferencesContext.Provider value={ctx}>{children}{temporary&&<p className="storage-note" role="status">Tus preferencias se conservarán solo durante esta visita: el navegador no permite guardarlas.</p>}</PreferencesContext.Provider>;
}
export function usePreferences(){const value=useContext(PreferencesContext);if(!value)throw new Error('Falta el proveedor de preferencias');return value;}
export function FavoriteButton({id,name}:{id:string;name:string}){const {record,toggle}=usePreferences();const active=record.favorites.includes(id);return <button className={`icon-button favorite ${active?'saved':''}`} onClick={()=>toggle(id)} aria-pressed={active} aria-label={`${active?'Quitar de':'Guardar en'} favoritos: ${name}`}><Heart size={20} fill={active?'currentColor':'none'}/></button>;}
