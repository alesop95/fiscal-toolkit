import { describe, expect, it } from 'vitest';
import { add, euros, subtract, toEuros } from '../../src/domain/money.js';
import { calcolaLordoNettoAnno } from '../../src/engine/params-motore.js';

describe('previdenza complementare nel lordo-netto', () => {
  it('senza versamenti il risultato coincide con il calcolo di base', () => {
    const base = calcolaLordoNettoAnno(2026, euros(40_000));
    const zero = calcolaLordoNettoAnno(2026, euros(40_000), {
      lavoratore: euros(0),
      datore: euros(0),
      volontario: euros(0),
    });
    expect(zero.nettoAnnuo).toBe(base.nettoAnnuo);
    expect(zero.imponibileIrpef).toBe(base.imponibileIrpef);
  });

  it('sotto il tetto: imponibile ridotto dei soli versamenti del lavoratore', () => {
    const base = calcolaLordoNettoAnno(2026, euros(40_000));
    const r = calcolaLordoNettoAnno(2026, euros(40_000), {
      lavoratore: euros(400),
      datore: euros(400),
      volontario: euros(1_000),
    });
    // Il contributo del datore e' reddito (TUIR art. 51) ma e' dedotto insieme agli altri.
    expect(toEuros(subtract(base.imponibileIrpef, r.imponibileIrpef))).toBeCloseTo(1_400, 2);
    expect(r.previdenza?.dedotto).toBe(euros(1_800));
    expect(r.previdenza?.nonDedotto).toBe(euros(0));
    expect(r.previdenza?.aCaricoLavoratore).toBe(euros(1_400));
    // Identita' del netto in busta.
    const atteso = add(
      subtract(
        subtract(subtract(subtract(r.ral, r.inps.totale), euros(1_400)), r.irpefNetta),
        r.addizionali,
      ),
      r.cuneoSomma,
    );
    expect(r.nettoAnnuo).toBe(atteso);
    // Il risparmio sta fra l'aliquota legale (33%) e il 65%: fra 32.000 e 40.000 EUR di imponibile
    // la deduzione recupera anche il cuneo-detrazione (-12,5% per euro) e la detrazione da lavoro
    // dipendente (-8,7% per euro), quindi l'aliquota marginale effettiva supera il 55%.
    const risparmio = toEuros(r.previdenza?.risparmioImposte ?? euros(0));
    expect(risparmio).toBeGreaterThan(1_400 * 0.33);
    expect(risparmio).toBeLessThan(1_400 * 0.65);
    expect(toEuros(subtract(base.nettoAnnuo, r.nettoAnnuo))).toBeCloseTo(1_400 - risparmio, 2);
  });

  it('oltre il tetto 2026 di 5.300 EUR la parte eccedente non si deduce', () => {
    const base = calcolaLordoNettoAnno(2026, euros(40_000));
    const r = calcolaLordoNettoAnno(2026, euros(40_000), {
      lavoratore: euros(3_000),
      datore: euros(2_000),
      volontario: euros(1_000),
    });
    expect(r.previdenza?.dedotto).toBe(euros(5_300));
    expect(r.previdenza?.nonDedotto).toBe(euros(700));
    // imponibile = base + datore - dedotto
    expect(toEuros(subtract(base.imponibileIrpef, r.imponibileIrpef))).toBeCloseTo(3_300, 2);
  });

  it('il tetto 2025 resta 5.164,57 EUR', () => {
    const r = calcolaLordoNettoAnno(2025, euros(40_000), {
      lavoratore: euros(6_000),
      datore: euros(0),
      volontario: euros(0),
    });
    expect(toEuros(r.previdenza?.dedotto ?? euros(0))).toBeCloseTo(5_164.57, 2);
  });
});
