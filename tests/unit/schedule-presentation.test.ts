import {describe,it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {scheduleRows,scheduleDays,scheduleHours,exceptionDate} from '../../src/domain/schedule-presentation';
const schedule=(id:string)=>dataset.lugares.find(p=>p.id===id)!.horarios;
describe('presentación de horarios sin interpretar texto libre',()=>{
  it('elige temporadas con la fecha editorial, incluido el período que cruza el año',()=>{
    expect(scheduleRows(schedule('parque-saval'),'2026-10-07')[0].texto).toBe('8:00 a 18:00 hrs.');
    expect(scheduleRows(schedule('parque-saval'),'2026-12-07')[0].texto).toBe('8:00 a 21:00 hrs.');
    expect(scheduleRows(schedule('parque-saval'),'2027-01-07')[0].texto).toBe('8:00 a 21:00 hrs.');
    expect(scheduleRows(schedule('punta-curinanco'),'2026-10-07')[0].etiqueta).toBe('Martes a domingo');
  });
  it('conserva el cierre al día siguiente y los grupos que cruzan el domingo',()=>{
    expect(scheduleDays([6,7,1,2])).toBe('Sábado a martes');
    expect(scheduleHours([{inicio:'12:30',fin:'01:00',finDiaSiguiente:true}])).toBe('12:30 a 1:00 hrs. (día siguiente)');
  });
  it('no inventa días desde un texto ni una apertura de 24 horas',()=>{
    expect(scheduleRows({...schedule('castillo-corral'),filasPublicadas:undefined,textoPublicado:'Todos los días 24 horas'},'2026-10-07')).toEqual([{etiqueta:'Horario',texto:'Por confirmar'}]);
  });
  it('actualiza las horas al cargar temporadas nuevas aunque existan filas antiguas',()=>{
    const value=structuredClone(schedule('entrelagos'));
    value.filasPublicadas=[{etiqueta:'Lunes a viernes',texto:'Dato anterior'}];
    value.temporadas[0].tramos[0].fin='20:00';
    expect(scheduleRows(value,'2026-10-07')[0].texto).toBe('8:15 a 20:00 hrs.');
    expect(scheduleRows(value,'2026-10-07')[1].etiqueta).toBe('Sábados y festivos');
  });
  it('distingue las fechas anuales de un cierre fechado con año',()=>{
    const e={...schedule('museo-telecomunicaciones').excepciones[0]};
    expect(exceptionDate(e)).toBe('24 dic · cada año');
    expect(exceptionDate({...e,mesDiaAnual:null,fechaDesde:'2026-10-13',fechaHasta:'2026-10-14'})).toBe('13 oct 2026 al 14 oct 2026');
  });
});
