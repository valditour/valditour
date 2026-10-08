'use client';
import {useId,useRef} from 'react';
import {Info,X} from 'lucide-react';

export default function InfoCard({title,children}:{title:string;children:React.ReactNode}) {
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),id=useId();
  const name=title.toLocaleLowerCase('es'),label=name.startsWith('sobre ')?`Información ${name}`:`Información sobre ${name}`;
  function keepFocus(e:React.KeyboardEvent<HTMLDialogElement>) {
    if(e.key!=='Tab')return;
    const controls=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length>0);
    const first=controls[0],last=controls.at(-1);
    if(!first)return;
    const outside=!e.currentTarget.contains(document.activeElement);
    if(e.shiftKey&&(document.activeElement===first||outside)){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&(document.activeElement===last||outside)){e.preventDefault();first.focus();}
  }
  return <>
    <button className="info-button" ref={trigger} type="button" aria-label={label} aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><Info size={20} aria-hidden="true"/></button>
    <dialog className="info-dialog" ref={dialog} aria-labelledby={id} onKeyDown={keepFocus} onClose={()=>trigger.current?.focus({preventScroll:true})} onClick={e=>{if(e.target===e.currentTarget||(e.target instanceof Element&&e.target.closest('a[href]')))dialog.current?.close();}}>
      <div className="info-card">
        <header><h2 id={id}>{title}</h2><button className="info-button" type="button" aria-label="Cerrar información" autoFocus onClick={()=>dialog.current?.close()}><X size={20} aria-hidden="true"/></button></header>
        <div className="info-content">{children}</div>
      </div>
    </dialog>
  </>;
}
