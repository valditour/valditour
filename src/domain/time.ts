export const TIME_ZONE = 'America/Santiago';
export function isCivilDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === value;
}
export function isTime(value: string): boolean { return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value); }
export function addDays(value: string, days: number): string {
  const d = new Date(`${value}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10);
}
export function dayISO(value: string): number { return new Date(`${value}T12:00:00Z`).getUTCDay() || 7; }
export function minutes(value: string): number { const [h,m] = value.split(':').map(Number); return h*60+m; }
export function localNow(now = new Date()): {date:string;time:string} {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const p = Object.fromEntries(parts.map(x=>[x.type,x.value])); return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
}
export function formatDate(value: string, short=false): string {
  if(!isCivilDate(value)) return 'Fecha por confirmar';
  return new Intl.DateTimeFormat('es-CL',{timeZone:'UTC',day:'numeric',month:short?'short':'long',...(short?{}:{year:'numeric'})}).format(new Date(`${value}T12:00:00Z`));
}
