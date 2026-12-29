import { describe, expect, it } from 'vitest';
import { params2025 } from '../../params/2025.js';
import { params2026 } from '../../params/2026.js';
import { anniDisponibili, parametriAnno } from '../../params/index.js';
import { parseParams } from '../../params/schema.js';

describe('params schema', () => {
  it('convalida i parametri 2025 e 2026', () => {
    const p2025 = parseParams(params2025);
    expect(p2025.anno).toBe(2025);
    expect(p2025.irpef.scaglioni.valore.at(-1)?.limiteSuperiore).toBeNull();
    expect(p2025.irpef.scaglioni.valore[1]?.aliquota).toBe(0.35);
    expect(p2025.previdenzaComplementare.tettoDeducibilita.valore).toBe(516_457);

    const p2026 = parseParams(params2026);
    expect(p2026.anno).toBe(2026);
    // Bilancio 2026 (L. 199/2025 art. 1 co. 3): seconda aliquota dal 35% al 33%, soglie invariate
    expect(p2026.irpef.scaglioni.valore.map((s) => s.limiteSuperiore)).toEqual(
      p2025.irpef.scaglioni.valore.map((s) => s.limiteSuperiore),
    );
    expect(p2026.irpef.scaglioni.valore.map((s) => s.aliquota)).toEqual([0.23, 0.33, 0.43]);
    expect(p2026.irpef.scaglioni.fonte.urn).toContain('2025-12-30;199');
    // Prima fascia pensionabile: circolare INPS n. 6/2026
    expect(p2026.inps.valore.primaFasciaAnnua).toBe(5_622_400);
    // Eccezione: il tetto di deducibilita' della previdenza sale a 5.300 EUR dal 2026
    // (L. 199/2025 art. 1 co. 201 lett. a) n. 1, che novella il D.Lgs. 252/2005 art. 8 co. 4)
    expect(p2026.previdenzaComplementare.tettoDeducibilita.valore).toBe(530_000);
    expect(p2026.previdenzaComplementare.tettoDeducibilita.fonte.urn).toContain('2025-12-30;199');
  });

  it('ogni blocco normativo porta una fonte con urn e articolo', () => {
    const p = parseParams(params2025);
    expect(p.irpef.scaglioni.fonte.urn).toContain('urn:nir');
    expect(p.detrazioni.lavoroDipendente.fonte.articolo).toContain('art. 13');
    expect(p.cuneo.fonte.urn).toContain('2024-12-30;207');
  });

  it('il registro espone gli anni disponibili e ne recupera i parametri', () => {
    expect(anniDisponibili).toEqual([2025, 2026]);
    expect(parametriAnno(2026)?.anno).toBe(2026);
    expect(parametriAnno(2024)).toBeUndefined();
  });

  it('rifiuta un aliquota fuori dall intervallo [0, 1]', () => {
    const bad = structuredClone(params2025);
    const primo = bad.irpef.scaglioni.valore[0];
    if (primo) {
      primo.aliquota = 1.5;
    }
    expect(() => parseParams(bad)).toThrow();
  });

  it('rifiuta un blocco privo di fonte', () => {
    const bad = structuredClone(params2025) as { cuneo: { fonte?: unknown } };
    bad.cuneo.fonte = undefined;
    expect(() => parseParams(bad)).toThrow();
  });
});

describe('extra-deducibilita prima occupazione', () => {
  it('vale meta del tetto in entrambi gli anni, con fonte', () => {
    expect(params2025.previdenzaComplementare.quotaExtraPrimaOccupazione?.valore).toBe(0.5);
    expect(params2026.previdenzaComplementare.quotaExtraPrimaOccupazione?.fonte.urn).toContain(
      '2025-12-30;199',
    );
  });
});

describe('premio di risultato', () => {
  it('5% entro 3.000 nel 2025, 1% entro 5.000 nel 2026', () => {
    expect(params2025.premioRisultato?.valore).toEqual({ aliquota: 0.05, limite: 300_000 });
    expect(params2026.premioRisultato?.valore).toEqual({ aliquota: 0.01, limite: 500_000 });
  });
});
