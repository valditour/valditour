import {it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {upcomingEvents} from '../../src/domain/events';

it('excluye eventos cancelados y finalizados y ordena los restantes sin mutar el catálogo',()=>{
  const events=structuredClone(dataset.eventos).reverse();
  events[0].estadoEvento='cancelado';
  const original=events.map(event=>event.id);
  const selected=upcomingEvents(events,'2026-10-08','09:00');
  expect(selected.some(event=>event.id===events[0].id)).toBe(false);
  expect(selected.map(event=>event.fecha.inicioFecha)).toEqual(selected.map(event=>event.fecha.inicioFecha).sort());
  expect(events.map(event=>event.id)).toEqual(original);
  expect(upcomingEvents(events,'2027-01-01','09:00')).toEqual([]);
});
