'use client';
import {useCallback,useMemo,useRef,useState} from 'react';
import type {Place,Category} from '../domain/types';
import {safeExternalURL} from '../domain/storage';
import {usableImage,imageSourceSet,placeImageSizes} from '../domain/images';
import InfoCard from './info-card';
import MorphSlider from './morph-slider/morph-slider';
import PhotoViewer from './photo-viewer';
const art:Record<Category,string>={naturaleza:'bosque',patrimonio:'patrimonio',gastronomia:'sabores',alojamiento:'alojamiento'};

export default function PlaceGallery({place}:{place:Place}){
  const photos=useMemo(()=>place.imagenes.filter(usableImage),[place.imagenes]);
  const [opened,setOpened]=useState<number|null>(null);
  const trigger=useRef<HTMLElement|null>(null);
  const open=useCallback((index:number)=>{trigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setOpened(index);},[]);
  const close=useCallback(()=>{setOpened(null);trigger.current?.focus();},[]);
  const items=useMemo(()=>photos.length?photos.map(p=>({image:p.ruta,alt:p.textoAlternativo,srcSet:imageSourceSet(p),sizes:placeImageSizes})):
    [{image:`/illustrations/${art[place.categoria]}.svg`,alt:`Ilustración de ${place.categoria==='alojamiento'?'alojamiento':place.categoria}; imagen de muestra`,caption:'Ilustración'}],[photos,place.categoria]);
  return <figure className="place-gallery">
    <MorphSlider key={place.id} items={items} label={`Imágenes de ${place.nombre}`} autoplay={false} onImageClick={photos.length?open:undefined}/>
    {photos.length>0&&<PhotoViewer photos={photos} label={`Fotografías de ${place.nombre}`} index={opened} onSelect={setOpened} onClose={close}/>}
    {photos.length>0&&<figcaption className="place-gallery-info"><InfoCard title="Información de las imágenes">
      <p>Imágenes de referencia para la presentación.</p>
      {photos.filter(p=>safeExternalURL(p.origenURL)).map((p,i)=><div key={`${p.ruta}-${i}`}><p><strong>Imagen {i+1}:</strong> {p.credito}</p><p>{p.licencia||p.permiso}</p><a href={safeExternalURL(p.origenURL)!} target="_blank" rel="noopener noreferrer">Ver origen de la imagen<span className="sr-only"> (abre otra pestaña)</span></a></div>)}
    </InfoCard></figcaption>}
  </figure>;
}
