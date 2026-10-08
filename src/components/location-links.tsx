import {MapPin,ChevronDown} from 'lucide-react';
import {ExternalLinkButton} from './ui';

export default function LocationLinks({name,address}:{name:string;address:string}) {
  const query=encodeURIComponent(`${name} ${address} Chile`);
  return <details className="location-options">
    <summary className="button secondary"><MapPin size={18} aria-hidden="true"/>Abrir ubicación<ChevronDown size={18} aria-hidden="true"/></summary>
    <div className="location-providers" role="group" aria-label="Elige un servicio de mapas">
      <ExternalLinkButton href={`https://maps.apple.com/?q=${query}`} className="button secondary">Apple Maps</ExternalLinkButton>
      <ExternalLinkButton href={`https://www.google.com/maps/search/?api=1&query=${query}`} className="button secondary">Google Maps</ExternalLinkButton>
    </div>
  </details>;
}
