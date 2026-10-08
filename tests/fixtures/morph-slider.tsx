// Synthetic gallery for component validation; never included in the static site.
import {createRoot} from 'react-dom/client';
import MorphSlider from '../../src/components/morph-slider/morph-slider';
import '../../src/app/globals.css';
const query=new URLSearchParams(window.location.search);
const items=[{image:'/illustrations/alojamiento.svg',alt:'Muestra de alojamiento'},
  {image:'/illustrations/ribera.svg',alt:'Muestra de ribera'},
  {image:query.has('broken')?'/no-existe.jpg':'/illustrations/bosque.svg',alt:'Muestra de bosque'}];
createRoot(document.getElementById('root')!).render(<div style={{maxWidth:960,margin:'20px auto',padding:14}}>
  <MorphSlider items={query.has('single')?items.slice(0,1):items} label="Galería de prueba" autoplay={query.has('autoplay')} autoplayDelay={2} loop={!query.has('no-loop')}/>
</div>);
