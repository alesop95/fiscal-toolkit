import { describe, expect, it } from 'vitest';
import { euros, toEuros } from '../../src/domain/money.js';
import { calcolaCostoAzienda } from '../../src/engine/costo-azienda.js';

// Aliquote costruite per la prova, tonde: non sono quelle di un'azienda reale.
const a = { contributi: 0.3, inail: 0.005, tfr: 0.07, solidarieta: 0.1 };
const nulla = {
  ral: euros(0),
  fondo: euros(0),
  fringe: euros(0),
  premioBusta: euros(0),
  premioFondo: euros(0),
};

describe('calcolaCostoAzienda', () => {
  it('la RAL porta contributi, INAIL e TFR', () => {
    const r = calcolaCostoAzienda({ ...nulla, ral: euros(10_000) }, a);
    expect(toEuros(r.totale)).toBe(13_750); // 10.000 * (1 + 0,30 + 0,005 + 0,07)
  });

  it('il fondo e il premio convertito portano solo la solidarietà, il fringe nulla', () => {
    const r = calcolaCostoAzienda(
      { ...nulla, fondo: euros(1000), premioFondo: euros(2000), fringe: euros(500) },
      a,
    );
    expect(toEuros(r.solidarieta)).toBe(300);
    expect(toEuros(r.totale)).toBe(3800);
  });

  it('il premio in busta porta contributi e INAIL ma non TFR', () => {
    const r = calcolaCostoAzienda({ ...nulla, premioBusta: euros(1000) }, a);
    expect(toEuros(r.tfr)).toBe(0);
    expect(toEuros(r.totale)).toBe(1305);
  });
});
