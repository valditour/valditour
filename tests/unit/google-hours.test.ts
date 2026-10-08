import {describe,it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {availability,availabilityOnDate} from '../../src/domain/availability';
const place=(id:string)=>dataset.lugares.find(p=>p.id===id)!;

describe('procedencia y límites de horarios de Google',()=>{
  it('la diferencia entre Instagram y Google no acredita apertura de Feria',()=>{
    expect(availability(place('feria-fluvial'),'2026-10-13','07:30',dataset.feriados).state).toBe('unknown');
    expect(availabilityOnDate(place('feria-fluvial'),'2026-10-13',dataset.feriados).state).toBe('unknown');
  });
  it('Saval usa la temporada municipal también en lunes ordinario, conservando feriados inciertos',()=>{
    expect(availability(place('parque-saval'),'2026-10-19','08:00',dataset.feriados).state).toBe('open');
    expect(availability(place('parque-saval'),'2026-10-19','18:00',dataset.feriados).state).toBe('closed');
    expect(availabilityOnDate(place('parque-saval'),'2026-10-12',dataset.feriados).state).toBe('unknown');
  });
  it('24 horas sin alcance y fichas Google vacías conservan apertura desconocida',()=>{
    for(const id of ['torreon-canelos','castillo-corral','reserva-costera-valdiviana','playa-curinanco']){
      expect(availability(place(id),'2026-10-13','13:00',dataset.feriados).state).toBe('unknown');
    }
  });
});
