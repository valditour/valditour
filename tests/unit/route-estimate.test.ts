import {describe,it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {durationText,reviewRouteEstimate} from '../../src/domain/route-estimate';
import {assessRoute} from '../../src/domain/routes';

describe('Estimaciones de ruta con fuentes y alcance explícitos',()=>{
  it('las tres propuestas conservan medios, sumas y retorno dirigido separado',()=>{
    expect(dataset.rutas.map(r=>r.estimacionEditorial?.totalMin)).toEqual([208,274,364]);
    expect(dataset.rutas.map(r=>r.estimacionEditorial?.regreso.minutos)).toEqual([6,15,27]);
    for(const r of dataset.rutas){expect(reviewRouteEstimate(r,dataset)).toEqual([]);expect(r.incluyeRegreso).toBe(false);expect(r.tiempo.totalMin).toBeNull();}
  });
  it('rechaza conexiones invertidas, medio incorrecto y fuentes ausentes',()=>{
    const r=structuredClone(dataset.rutas[0]),c=r.estimacionEditorial!.conexiones[0];
    c.origenLugarId=c.destinoLugarId;c.modo='vehiculo';c.fuenteIds=['fuente-inexistente'];
    expect(reviewRouteEstimate(r,dataset).join(' ')).toContain('orden o medio');
    expect(reviewRouteEstimate(r,dataset).join(' ')).toContain('Fuente ausente');
  });
  it('rechaza una suma que incorpora el regreso excluido o visitas omitidas',()=>{
    const r=structuredClone(dataset.rutas[0]);r.estimacionEditorial!.totalMin+=r.estimacionEditorial!.regreso.minutos;
    r.estimacionEditorial!.visitas.pop();
    expect(reviewRouteEstimate(r,dataset).join(' ')).toContain('suma');
    expect(reviewRouteEstimate(r,dataset).join(' ')).toContain('visitas estimadas');
  });
  it('una referencia cartográfica no habilita automáticamente recomendaciones',()=>{
    for(const r of dataset.rutas)expect(assessRoute(r,dataset,{interest:'todo',maxMinutes:600,mode:r.modoPrincipal,partner:false,date:'2026-10-13',time:'10:00'}).viable).toBe(false);
  });
  it('presenta minutos y horas sin redondear la suma',()=>{
    expect(durationText(208)).toBe('3 h 28 min');expect(durationText(60)).toBe('1 h');expect(durationText(6)).toBe('6 min');
  });
});
