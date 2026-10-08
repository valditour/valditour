'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,ImageIcon,Pause,Play} from 'lucide-react';
import type {MorphEngine} from './morph-engine.mjs';
import './morph-slider.css';

export interface MorphItem {
  image:string;
  alt:string;
  caption?:string;
  srcSet?:string;
  sizes?:string;
}
interface MorphSliderProps {
  items:MorphItem[];
  label:string;
  startIndex?:number;
  transition?:'melt'|'ripple'|'shear'|'swirl';
  duration?:number;
  ease?:string;
  intensity?:number;
  scale?:number;
  aberration?:number;
  drift?:number;
  autoplay?:boolean;
  autoplayDelay?:number;
  loop?:boolean;
  radius?:number;
  overlayColor?:string;
  showCaptions?:boolean;
  showControls?:boolean;
  showIndicators?:boolean;
  className?:string;
  onImageClick?:(index:number)=>void;
}

export default function MorphSlider({items,label,startIndex=0,transition='melt',duration=0.85,
  ease='power2.inOut',intensity=0.35,scale=2.4,aberration=0.12,drift=0,
  autoplay=false,autoplayDelay=5,loop=true,radius=16,overlayColor='#153e49',
  showCaptions=true,showControls=true,showIndicators=true,className='',onImageClick}:MorphSliderProps){
  const initial=Math.max(0,Math.min(startIndex,items.length-1));
  const [index,setIndex]=useState(initial);
  const indexRef=useRef(initial);
  indexRef.current=index;
  const [ready,setReady]=useState(false);
  const [gpu,setGpu]=useState(true);
  const [reduced,setReduced]=useState(true);
  const [visible,setVisible]=useState(false);
  const [paused,setPaused]=useState(false);
  const [hovering,setHovering]=useState(false);
  const [focused,setFocused]=useState(false);
  const [failed,setFailed]=useState<string[]>([]);
  const stageRef=useRef<HTMLDivElement>(null);
  const rootRef=useRef<HTMLDivElement>(null);
  const engineRef=useRef<MorphEngine|null>(null);
  const suppressClick=useRef(false);
  const options=useRef({transition,duration,ease,intensity,scale,aberration,drift,overlayColor,loop});
  options.current={transition,duration,ease,intensity,scale,aberration,drift,overlayColor,loop};
  const count=items.length;
  const current=items[index]||items[initial];
  const multiple=count>1;

  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    update();media.addEventListener('change',update);
    return()=>media.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    const el=rootRef.current;if(!el)return;
    let inView=false;
    const update=()=>setVisible(inView&&!document.hidden);
    const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();});
    observer.observe(el);document.addEventListener('visibilitychange',update);
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
  },[]);
  useEffect(()=>{
    if(!multiple||reduced||!gpu)return;
    let disposed=false,engine:MorphEngine|null=null;
    const fail=()=>{if(!disposed){setReady(false);setGpu(false);}};
    // Load the GPU libraries only for an animated gallery with multiple images.
    import('./morph-engine.mjs').then(({MorphEngine:Engine})=>{
      if(disposed||!stageRef.current)return;
      try{
        engine=new Engine(stageRef.current,{items,startIndex:Math.min(indexRef.current,items.length-1),reducedMotion:false,
          getOptions:()=>options.current,onIndexChange:setIndex,onReady:()=>{if(!disposed)setReady(true);},
          onFailure:fail,dprCap:Math.min(window.matchMedia('(pointer: coarse)').matches||window.innerWidth<600?1.5:2,window.devicePixelRatio||1)});
        engineRef.current=engine;
      }catch{fail();}
    }).catch(fail);
    return()=>{disposed=true;engine?.destroy();engineRef.current=null;setReady(false);};
  },[items,initial,multiple,reduced,gpu]);
  useEffect(()=>{engineRef.current?.setVisible(visible);},[visible,ready]);

  const select=useCallback((target:number)=>{
    if(!multiple)return;
    const next=loop?((target%count)+count)%count:Math.max(0,Math.min(target,count-1));
    if(next===index)return;
    const engine=engineRef.current;
    if(engine&&ready){
      if(engine.select(next))return;
      // Keep navigation available while textures load or when GPU rendering fails.
      setReady(false);setGpu(false);
    }
    setIndex(next);
  },[multiple,loop,count,index,ready]);
  const navigation=useRef({select,index});
  navigation.current={select,index};

  useEffect(()=>{
    if(!autoplay||paused||hovering||focused||reduced||!visible||!multiple)return;
    const timer=setTimeout(()=>select(index+1),Math.max(autoplayDelay,2)*1000);
    return()=>clearTimeout(timer);
  },[autoplay,paused,hovering,focused,reduced,visible,multiple,autoplayDelay,index,select]);

  useEffect(()=>{
    const el=stageRef.current;if(!el||(!multiple&&!onImageClick))return;
    let startX=0,startY=0,width=1,active=false,dragging=false;
    const down=(e:PointerEvent)=>{
      if(e.button!==0)return;
      suppressClick.current=false;
      const rect=el.getBoundingClientRect();startX=e.clientX;startY=e.clientY;width=rect.width;
      engineRef.current?.setPointer((e.clientX-rect.left)/width,1-(e.clientY-rect.top)/rect.height);
      active=true;dragging=false;
      el.setPointerCapture(e.pointerId);
    };
    const move=(e:PointerEvent)=>{
      if(!active)return;
      const dx=e.clientX-startX,dy=e.clientY-startY;
      if(Math.abs(dx)>8||Math.abs(dy)>8)suppressClick.current=true;
      if(!dragging&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){active=false;return;}
      if(!dragging&&Math.abs(dx)>8){dragging=engineRef.current?.beginDrag()||false;}
      if(dragging)engineRef.current?.drag(dx/width);
    };
    const up=(e:PointerEvent)=>{
      if(!active)return;active=false;
      if(dragging){engineRef.current?.endDrag();dragging=false;}
      else if(Math.abs(e.clientX-startX)>40&&Math.abs(e.clientX-startX)>Math.abs(e.clientY-startY))navigation.current.select(navigation.current.index+(e.clientX<startX?1:-1));
    };
    const cancel=()=>{suppressClick.current=true;active=false;if(dragging)engineRef.current?.endDrag();dragging=false;};
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',cancel);
    return()=>{el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',cancel);};
  },[multiple,onImageClick]);

  if(!current)return null;
  return <div ref={rootRef} className={`morph-slider ${className}`} style={{borderRadius:radius}}
    role="region" aria-roledescription={multiple?'carrusel':undefined} aria-label={label}
    data-renderer={multiple&&!reduced&&gpu&&ready?'webgl':'imagen'} data-index={index}
    onMouseEnter={()=>setHovering(true)} onMouseLeave={()=>setHovering(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}
    onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();select(index+1);}if(e.key==='ArrowLeft'){e.preventDefault();select(index-1);}}}>
    <div className="morph-slider-image" role="group" aria-roledescription={multiple?'diapositiva':undefined} aria-label={multiple?`${index+1} de ${count}`:undefined}>
      {failed.includes(current.image)?<div className="morph-slider-placeholder" role="img" aria-label="Imagen no disponible"><ImageIcon aria-hidden="true"/><span>Imagen no disponible</span></div>:
        <img src={current.image} srcSet={current.srcSet} sizes={current.sizes} alt={current.alt} width={800} height={540}
          onError={()=>{setFailed(previous=>[...previous,current.image]);setGpu(false);setReady(false);}}/>}
    </div>
    <div ref={stageRef} className={`morph-slider-stage ${ready&&!reduced&&gpu?'is-ready':''} ${onImageClick?'is-expandable':''}`}
      aria-hidden={onImageClick?undefined:true} role={onImageClick?'button':undefined} tabIndex={onImageClick?0:undefined}
      aria-label={onImageClick?`Ampliar imagen ${index+1}`:undefined}
      onClick={e=>{if(onImageClick&&!suppressClick.current&&!failed.includes(current.image)){e.currentTarget.focus();onImageClick(index);}}}
      onKeyDown={e=>{if(onImageClick&&(e.key==='Enter'||e.key===' ')){e.preventDefault();suppressClick.current=false;if(!failed.includes(current.image))onImageClick(index);}}}/>
    {showCaptions&&current.caption&&<span className="morph-slider-caption">{current.caption}</span>}
    {multiple&&showControls&&<div className="morph-slider-controls">
      <button type="button" aria-label="Imagen anterior" disabled={!loop&&index===0} onClick={()=>select(index-1)}><ChevronLeft aria-hidden="true" size={20}/></button>
      <button type="button" aria-label="Imagen siguiente" disabled={!loop&&index===count-1} onClick={()=>select(index+1)}><ChevronRight aria-hidden="true" size={20}/></button>
    </div>}
    {multiple&&showIndicators&&<div className="morph-slider-indicators" role="group" aria-label="Elegir imagen">
      {items.map((item,i)=><button key={`${item.image}-${i}`} type="button" aria-label={`Ver imagen ${i+1}`} aria-current={i===index?'true':undefined} onClick={()=>select(i)}><span/></button>)}
    </div>}
    {multiple&&autoplay&&!reduced&&<button className="morph-slider-play" type="button" aria-label={paused?'Reanudar imágenes':'Pausar imágenes'} onClick={()=>setPaused(!paused)}>{paused?<Play size={18} aria-hidden="true"/>:<Pause size={18} aria-hidden="true"/>}</button>}
    {multiple&&<p className="sr-only" aria-live={autoplay&&!paused?'off':'polite'} aria-atomic="true">Imagen {index+1} de {count}. {current.alt}</p>}
  </div>;
}
