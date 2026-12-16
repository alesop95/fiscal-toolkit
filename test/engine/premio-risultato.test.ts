import { describe, expect, it } from 'vitest';
import { euros } from '../../src/domain/money.js';
import { confrontoPremioRisultato } from '../../src/engine/premio-risultato.js';

describe('confrontoPremioRisultato (L. 208/2015 co. 182 e 184-bis)', () => {
  it('in contanti: INPS del lavoratore, poi imposta sostitutiva sul netto contributivo', () => {
    const r = confrontoPremioRisultato({
      importo: euros(2000),
      aliquotaSostitutiva: 0.01,
      limite: euros(5000),
      aliquotaInpsLavoratore: 0.0919,
      aliquotaMarginale: 0.43,
    });
    expect(r.contanti.inps).toBe(euros(183.8));
    expect(r.contanti.imposta).toBe(euros(18.16));
    expect(r.contanti.netto).toBe(euros(1798.04));
    expect(r.fondo.versato).toBe(euros(2000));
    expect(r.vantaggioFondo).toBe(euros(201.96));
  });

  it('oltre il limite la parte eccedente va a tassazione ordinaria', () => {
    const r = confrontoPremioRisultato({
      importo: euros(6000),
      aliquotaSostitutiva: 0.01,
      limite: euros(5000),
      aliquotaInpsLavoratore: 0,
      aliquotaMarginale: 0.4,
    });
    // 5000 al 1% = 50, 1000 al 40% = 400
    expect(r.contanti.imposta).toBe(euros(450));
  });
});
