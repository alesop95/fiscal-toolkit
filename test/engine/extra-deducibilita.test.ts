import { describe, expect, it } from 'vitest';
import { euros } from '../../src/domain/money.js';
import {
  deduzioneAnnoConExtra,
  pianoExtraDeducibilita,
} from '../../src/engine/extra-deducibilita.js';

// Caso costruito, non reale: primo anno di partecipazione 2020, tetto 5.000 costante.
const anni = [
  { anno: 2020, tetto: euros(5000), versato: euros(1000) },
  { anno: 2021, tetto: euros(5000), versato: euros(6000) },
  { anno: 2022, tetto: euros(5000), versato: euros(0) },
  { anno: 2023, tetto: euros(5000), versato: euros(2000) },
  { anno: 2024, tetto: euros(5000), versato: euros(5000) },
];

describe('pianoExtraDeducibilita (D.Lgs. 252/2005 art. 8 co. 6)', () => {
  it('non spetta a chi non è di prima occupazione successiva al 2007', () => {
    const p = pianoExtraDeducibilita({ primaOccupazioneDopo2007: false, anni });
    expect(p.idoneo).toBe(false);
    expect(p.plafondPrudente).toBe(euros(0));
  });

  it('finestra: i venti anni successivi al quinto anno di partecipazione', () => {
    const p = pianoExtraDeducibilita({ primaOccupazioneDopo2007: true, anni });
    expect(p.finestra).toEqual({ dal: 2025, al: 2044 });
    expect(p.anniBase).toEqual([2020, 2021, 2022, 2023, 2024]);
  });

  it('plafond per anno ignora l eccedenza, quello prudente la sottrae', () => {
    const p = pianoExtraDeducibilita({ primaOccupazioneDopo2007: true, anni });
    // per anno: 4000 + 0 + 5000 + 3000 + 0
    expect(p.plafondPerAnno).toBe(euros(12000));
    // prudente: 25000 - 14000 versati
    expect(p.plafondPrudente).toBe(euros(11000));
  });

  it('con meno di cinque anni noti il plafond è provvisorio', () => {
    const p = pianoExtraDeducibilita({ primaOccupazioneDopo2007: true, anni: anni.slice(0, 2) });
    expect(p.completo).toBe(false);
    expect(p.anniMancanti).toEqual([2022, 2023, 2024]);
  });
});

describe('deduzioneAnnoConExtra', () => {
  it('nella finestra deduce oltre il tetto fino a metà tetto e consuma il plafond', () => {
    const r = deduzioneAnnoConExtra({
      anno: 2030,
      tetto: euros(5000),
      versato: euros(9000),
      plafondResiduo: euros(11000),
      finestra: { dal: 2025, al: 2044 },
      quotaExtra: 0.5,
    });
    expect(r.extra).toBe(euros(2500));
    expect(r.dedotto).toBe(euros(7500));
    expect(r.nonDedotto).toBe(euros(1500));
    expect(r.plafondResiduoDopo).toBe(euros(8500));
  });

  it('fuori finestra vale il solo tetto', () => {
    const r = deduzioneAnnoConExtra({
      anno: 2024,
      tetto: euros(5000),
      versato: euros(9000),
      plafondResiduo: euros(11000),
      finestra: { dal: 2025, al: 2044 },
      quotaExtra: 0.5,
    });
    expect(r.extra).toBe(euros(0));
    expect(r.dedotto).toBe(euros(5000));
  });

  it('il plafond residuo limita l extra', () => {
    const r = deduzioneAnnoConExtra({
      anno: 2030,
      tetto: euros(5000),
      versato: euros(9000),
      plafondResiduo: euros(700),
      finestra: { dal: 2025, al: 2044 },
      quotaExtra: 0.5,
    });
    expect(r.extra).toBe(euros(700));
    expect(r.plafondResiduoDopo).toBe(euros(0));
  });
});
