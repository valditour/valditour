import {safeExternalURL} from '../domain/storage';
import type {Dataset} from '../domain/types';
import CorrectionEmail from './correction-email';
export default function CorrectionLink({data,subject}:{data:Dataset;subject:string}){
  const management=data.gestionEditorial,contact=management.contactoCorrecciones;
  if(!management.accionInformarErrorHabilitada||!contact)return <p className="muted">El canal de correcciones se habilitará al designar un contacto editorial operativo.</p>;
  const email=/^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/.test(contact);
  if(email)return <CorrectionEmail email={contact} subject={subject} version={data.versionContenido}/>;
  const href=safeExternalURL(contact);
  return href?<a className="text-link" href={href}>Informar un dato incorrecto</a>:<p className="muted">El contacto editorial requiere revisión.</p>;
}
