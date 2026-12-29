import { describe, expect, it } from 'vitest';
import { euros } from '../../src/domain/money.js';
import { confrontoFringeBenefit } from '../../src/engine/fringe-benefit.js';

const base = {
  limite: euros(1000),
  limiteConFigli: euros(2000),
  aliquotaInpsLavoratore: 0.0919,
  aliquotaMarginale: 0.4,
};

describe('confrontoFringeBenefit (TUIR art. 51 co. 3, L. 207/2024 co. 390-391)', () => {
  it('entro il limite arriva intero, in denaro paga INPS e imposta', () => {
    const r = confrontoFringeBenefit({ ...base, importo: euros(1000), conFigli: false });
    expect(r.esente).toBe(true);
    expect(r.fringe.netto).toBe(euros(1000));
    expect(r.denaro.inps).toBe(euros(91.9));
    expect(r.denaro.imposta).toBe(euros(363.24));
    expect(r.denaro.netto).toBe(euros(544.86));
    expect(r.vantaggioFringe).toBe(euros(455.14));
  });

  it('oltre il limite concorre al reddito l intero valore, non solo l eccedenza', () => {
    const r = confrontoFringeBenefit({ ...base, importo: euros(1000.01), conFigli: false });
    expect(r.esente).toBe(false);
    expect(r.fringe.netto).toBe(r.denaro.netto);
    expect(r.vantaggioFringe).toBe(euros(0));
  });

  it('il limite vale sul totale dell anno: superarlo rende tassabili anche gli altri fringe', () => {
    const r = confrontoFringeBenefit({
      ...base,
      importo: euros(200),
      altriFringeAnno: euros(900),
      conFigli: false,
    });
    expect(r.esente).toBe(false);
    // costo sui 1.100 complessivi: INPS 101,09, imposta 399,56; prima i 900 erano esenti
    expect(r.fringe.netto).toBe(euros(-300.65));
    expect(r.denaro.netto).toBe(euros(108.97));
    expect(r.vantaggioFringe).toBe(euros(-409.62));
  });

  it('se gli altri fringe superavano gia il limite il nuovo costa solo il suo', () => {
    const r = confrontoFringeBenefit({
      ...base,
      importo: euros(200),
      altriFringeAnno: euros(1500),
      conFigli: false,
    });
    expect(r.fringe.netto).toBe(r.denaro.netto);
  });

  it('con figli dichiarati il limite sale a 2.000 euro', () => {
    const r = confrontoFringeBenefit({ ...base, importo: euros(2000), conFigli: true });
    expect(r.limiteApplicato).toBe(euros(2000));
    expect(r.esente).toBe(true);
    expect(r.fringe.netto).toBe(euros(2000));
  });
});
