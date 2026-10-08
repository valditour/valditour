export interface Alias {entidad:string;slugAnterior:string;slugNuevo:string|null;motivo:string}
export function resolveSlug<T extends {slug:string}>(rows:T[],aliases:Alias[],entity:string,slug:string):{record:T|null;notice:string|null}|null {
  const direct=rows.find(x=>x.slug===slug);if(direct)return {record:direct,notice:null};
  const original=aliases.find(a=>a.entidad===entity&&a.slugAnterior===slug);if(!original)return null;
  const visited=new Set([slug]);let current=original;
  while(current.slugNuevo){if(visited.has(current.slugNuevo))return {record:null,notice:'El enlace requiere revisión editorial.'};visited.add(current.slugNuevo);const row=rows.find(x=>x.slug===current.slugNuevo);if(row)return {record:row,notice:original.motivo};const next=aliases.find(a=>a.entidad===entity&&a.slugAnterior===current.slugNuevo);if(!next)break;current=next;}
  return {record:null,notice:original.motivo||'Esta ficha fue retirada del catálogo.'};
}
