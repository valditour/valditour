export const STORAGE_KEY='valditour.preferences.v1';
export const TERMS_VERSION='2026-10-07';
export interface PreferencesRecord {version:1;favorites:string[];terms:{version:string;acceptedAt:string}|null}
export const emptyRecord=():PreferencesRecord=>({version:1,favorites:[],terms:null});
export function parseRecord(value:string|null):PreferencesRecord {
  if(!value)return emptyRecord();
  try {const x:unknown=JSON.parse(value);if(!x||typeof x!=='object')return emptyRecord();const d=x as Record<string,unknown>;
    if(d.version!==1||!Array.isArray(d.favorites)||d.favorites.length>100||!d.favorites.every(v=>typeof v==='string'&&/^(lugar|evento|ruta):[a-z0-9-]+$/.test(v)))return emptyRecord();
    let terms:PreferencesRecord['terms']=null;if(d.terms&&typeof d.terms==='object'){const t=d.terms as Record<string,unknown>;if(t.version===TERMS_VERSION&&typeof t.acceptedAt==='string'&&Number.isFinite(Date.parse(t.acceptedAt)))terms={version:TERMS_VERSION,acceptedAt:t.acceptedAt};}
    return {version:1,favorites:[...new Set(d.favorites as string[])],terms};
  } catch {return emptyRecord();}
}
export function safeExternalURL(value:string):string|null {try {const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
export function safeReturnPath(value:string|null):string {return value&&/^\/explorar\/?(?:\?[^#]*)?$/.test(value)&&!value.includes('\\')?value:'/explorar/';}
export function safeAgendaReturnPath(value:string|null):string {return value&&/^\/eventos\/?(?:\?[^#]*)?$/.test(value)&&!value.includes('\\')&&[...value].every(char=>char.charCodeAt(0)>=32)?value:'/eventos/';}
