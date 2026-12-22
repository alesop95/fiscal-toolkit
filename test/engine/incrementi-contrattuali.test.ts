import { describe, expect, it } from 'vitest';
import { params2025 } from '../../params/2025.js';
import { params2026 } from '../../params/2026.js';
import { parseParams } from '../../params/schema.js';
import { euros, zero } from '../../src/domain/money.js';
import { calcolaIncrementiContrattuali } from '../../src/engine/incrementi-contrattuali.js';
import { calcolaLordoNetto } from '../../src/engine/lordo-netto.js';
import { calcolaLordoNettoAnno, toParametriMotore } from '../../src/engine/params-motore.js';

const P = { aliquota: 0.05, sogliaRedditoAnnoPrecedente: euros(33_000) };
const incr = (reddito: number, extra: { rinuncia?: boolean } = {}) => ({
  importo: euros(1_000),
  redditoLavoroDipendenteAnnoPrecedente: euros(reddito),
  ...extra,
});

describe('calcolaIncrementiContrattuali (L. 199/2025 art. 1 co. 7)', () => {
  it('spetta sotto soglia: 5% sull importo, nulla in ordinario', () => {
    const r = calcolaIncrementiContrattuali(incr(25_000), P);
    expect(r).toEqual({ agevolato: euros(1_000), impostaSostitutiva: euros(50), ordinario: 0 });
  });

  it('applica il 5% al netto della quota INPS', () => {
    const r = calcolaIncrementiContrattuali({ ...incr(25_000), quotaInps: euros(100) }, P);
    expect(r).toEqual({ agevolato: euros(900), impostaSostitutiva: euros(45), ordinario: 0 });
  });

  it('spetta alla soglia esatta di 33.000', () => {
    expect(calcolaIncrementiContrattuali(incr(33_000), P).impostaSostitutiva).toBe(euros(50));
  });

  it('non spetta oltre la soglia: tutto ordinario', () => {
    const r = calcolaIncrementiContrattuali(incr(33_000.01), P);
    expect(r).toEqual({ agevolato: 0, impostaSostitutiva: 0, ordinario: euros(1_000) });
  });

  it('la rinuncia scritta esclude il regime', () => {
    const r = calcolaIncrementiContrattuali(incr(20_000, { rinuncia: true }), P);
    expect(r.agevolato).toBe(0);
    expect(r.ordinario).toBe(euros(1_000));
  });

  it('senza parametri (anno senza misura) tutto resta ordinario', () => {
    const r = calcolaIncrementiContrattuali(incr(20_000), undefined);
    expect(r).toEqual({ agevolato: 0, impostaSostitutiva: 0, ordinario: euros(1_000) });
  });

  it('rifiuta importi negativi', () => {
    expect(() => calcolaIncrementiContrattuali({ ...incr(20_000), importo: euros(-1) }, P)).toThrow(
      RangeError,
    );
  });
});

describe('parametri incrementiContrattuali', () => {
  it('esistono solo nel 2026, con fonte', () => {
    const p26 = parseParams(params2026);
    expect(p26.incrementiContrattuali?.valore).toEqual({
      aliquota: 0.05,
      sogliaRedditoAnnoPrecedente: 3_300_000,
      annoVigenza: 2026,
    });
    expect(p26.incrementiContrattuali?.fonte.articolo).toBe('art. 1 co. 7');
    expect(p26.incrementiContrattuali?.fonte.urn).toContain('2025-12-30;199');
    expect(parseParams(params2025).incrementiContrattuali).toBeUndefined();
  });
});

describe('collegamento a calcolaLordoNetto', () => {
  const ral = euros(30_000);

  it('senza input i risultati sono identici e il campo non compare', () => {
    const base = calcolaLordoNettoAnno(2026, ral);
    const conUndefined = calcolaLordoNettoAnno(2026, ral, undefined, undefined);
    expect(conUndefined).toEqual(base);
    expect('incrementiContrattuali' in base).toBe(false);
  });

  it('input a zero incrementi non cambia imponibile e netto', () => {
    const base = calcolaLordoNettoAnno(2026, ral);
    const r = calcolaLordoNettoAnno(2026, ral, undefined, incr(20_000));
    const zeroInc = calcolaLordoNettoAnno(2026, ral, undefined, { ...incr(20_000), importo: zero });
    expect(zeroInc.nettoAnnuo).toBe(base.nettoAnnuo);
    expect(zeroInc.imponibileIrpef).toBe(base.imponibileIrpef);
    expect(r.incrementiContrattuali?.agevolato).toBeGreaterThan(0);
  });

  it('incremento fra RAL meno INPS e RAL: la base ordinaria non va sotto zero', () => {
    const small = euros(2_000);
    const base = calcolaLordoNettoAnno(2026, small);
    const inps = base.inps.totale;
    expect(inps).toBeGreaterThan(0);
    const importo = small - inps / 2;
    const r = calcolaLordoNettoAnno(2026, small, undefined, {
      ...incr(10_000),
      importo: importo as typeof small,
    });
    expect(r.imponibileIrpef).toBeGreaterThanOrEqual(0);
    expect(r.nettoAnnuo).toBeGreaterThan(0);
  });

  it('toglie gli incrementi da imponibile IRPEF e addizionali e paga il 5%', () => {
    const base = calcolaLordoNettoAnno(2026, ral);
    const r = calcolaLordoNettoAnno(2026, ral, undefined, incr(20_000));
    // Esce dalla base ordinaria il solo importo netto della quota INPS degli incrementi.
    const netto = r.incrementiContrattuali?.agevolato ?? 0;
    expect(netto).toBeLessThan(euros(1_000));
    expect(netto).toBeGreaterThan(euros(900));
    expect(r.imponibileIrpef).toBe(base.imponibileIrpef - netto);
    expect(r.addizionali).toBeLessThan(base.addizionali);
    expect(r.irpefLorda).toBeLessThan(base.irpefLorda);
    expect(r.incrementiContrattuali?.impostaSostitutiva).toBe(Math.round(netto * 0.05));
    expect(r.nettoAnnuo).toBeGreaterThan(base.nettoAnnuo);
  });

  it('sopra soglia o con rinuncia il risultato coincide con il calcolo senza misura', () => {
    const base = calcolaLordoNettoAnno(2026, ral);
    for (const i of [incr(40_000), incr(20_000, { rinuncia: true })]) {
      const r = calcolaLordoNettoAnno(2026, ral, undefined, i);
      expect(r.nettoAnnuo).toBe(base.nettoAnnuo);
      expect(r.imponibileIrpef).toBe(base.imponibileIrpef);
      expect(r.incrementiContrattuali?.ordinario).toBe(euros(1_000));
    }
  });

  it('anno 2025 senza misura: input accettato ma nessun effetto', () => {
    const base = calcolaLordoNettoAnno(2025, ral);
    const r = calcolaLordoNettoAnno(2025, ral, undefined, incr(20_000));
    expect(r.nettoAnnuo).toBe(base.nettoAnnuo);
    expect(r.incrementiContrattuali?.agevolato).toBe(0);
  });

  it('un anno che copia il blocco 2026 senza esserne l anno di vigenza non applica la misura', () => {
    const p27 = parseParams({ ...params2026, anno: 2027 });
    expect(p27.incrementiContrattuali).toBeDefined();
    expect(toParametriMotore(p27).incrementiContrattuali).toBeUndefined();
    expect(toParametriMotore(parseParams(params2026)).incrementiContrattuali).toBeDefined();
  });

  it('gli incrementi non possono superare la RAL', () => {
    const pm = toParametriMotore(parseParams(params2026));
    expect(() => calcolaLordoNetto(euros(500), pm, undefined, incr(20_000))).toThrow(RangeError);
  });
});
