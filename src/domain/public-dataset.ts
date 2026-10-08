import type {Dataset,Place} from './types';

// La ruta de trabajo del editor se conserva en el JSON privado, no en HTML/RSC.
export function publicDataset(source:Dataset):Dataset{
  const images=(list:Place['imagenes'])=>list.map(image=>({...image,origenURL:image.origenURL.startsWith('file:///')?'file:///referencia-local':image.origenURL}));
  return {...source,lugares:source.lugares.map(place=>({...place,imagenes:images(place.imagenes)})),eventos:source.eventos.map(event=>({...event,imagenes:images(event.imagenes)}))};
}
