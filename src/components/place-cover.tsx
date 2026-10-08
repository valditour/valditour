'use client';
import {useState} from 'react';
import type {Place} from '../domain/types';
import {imageSourceSet} from '../domain/images';

// Match catalogue-grid columns, gaps and the main container's maximum width.
const sizes='(max-width: 359px) calc(100vw - 28px), (max-width: 600px) calc(100vw - 40px), (max-width: 800px) calc(50vw - 38px), (max-width: 1100px) calc(33.3333vw - 32px), (max-width: 1440px) calc(33.3333vw - 44px), (max-width: 1699px) 436px, 456px';

export default function PlaceCover({image,fallback}:{image?:Place['imagenes'][number];fallback:React.ReactNode}){
  const [failed,setFailed]=useState(false);
  if(!image||failed)return fallback;
  return <div className="illustration"><img src={image.ruta} srcSet={imageSourceSet(image)} sizes={sizes}
    alt={image.textoAlternativo} width={800} height={540} loading="lazy" decoding="async" onError={()=>setFailed(true)}/></div>;
}
