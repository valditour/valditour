'use client';
import {useId,useRef,useState} from 'react';
import {usePreferences} from '../../components/preferences';

export default function PreferencesPanel(){
  const {record,temporary,reset}=usePreferences();
  const [done,setDone]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),id=useId();
  function keepFocus(e:React.KeyboardEvent<HTMLDialogElement>){
    if(e.key!=='Tab')return;
    const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
    const first=buttons[0],last=buttons.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }
  return <section className="surface">
    <h2>Lo que guarda este navegador</h2>
    <p>{record.favorites.length} favoritos. Confirmación de términos: {record.terms?'guardada':'pendiente'}.</p>
    <p>{temporary?'Almacenamiento temporal durante esta visita.':'Los datos se guardan localmente, sin sincronización entre dispositivos.'}</p>
    <button className="button secondary" ref={trigger} onClick={()=>{setDone(false);dialog.current?.showModal();}}>Borrar favoritos y confirmación</button>
    <dialog className="info-dialog" ref={dialog} aria-labelledby={id} aria-describedby={`${id}-detail`} onKeyDown={keepFocus} onClose={()=>trigger.current?.focus({preventScroll:true})}>
      <div className="info-card">
        <h2 id={id}>¿Borrar favoritos y confirmación?</h2>
        <p id={`${id}-detail`}>Se eliminarán tus {record.favorites.length} favoritos y la confirmación de términos guardada en este navegador. Esta acción no se puede deshacer.</p>
        <div className="form-actions">
          <button className="button secondary" autoFocus onClick={()=>dialog.current?.close()}>Conservar preferencias</button>
          <button className="button" onClick={()=>{reset();setDone(true);dialog.current?.close();}}>Confirmar borrado</button>
        </div>
      </div>
    </dialog>
    {done&&<p role="status">Preferencias restablecidas. Si el almacenamiento está bloqueado, el restablecimiento se aplica a esta visita.</p>}
  </section>;
}
