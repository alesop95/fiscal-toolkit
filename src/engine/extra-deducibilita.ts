/**
 * Extra-deducibilità dei lavoratori di prima occupazione (D.Lgs. 252/2005 art. 8 co. 6).
 *
 * Chi ha la prima occupazione successiva al 1° gennaio 2007 può dedurre, nei venti anni successivi
 * al quinto anno di partecipazione alla previdenza complementare, contributi eccedenti il tetto
 * annuo del co. 4, fino all'ammontare dei contributi deducibili nei primi cinque anni ma non
 * versati, e per ciascun anno al massimo per metà del tetto annuo. Testo dopo la riscrittura della
 * L. 199/2025 art. 1 co. 201, in vigore dal 1° luglio 2026 (co. 202); la versione precedente
 * fissava 25.822,85 EUR in totale e 2.582,29 EUR all'anno, cioè la stessa metà del tetto di allora.
 *
 * Il calcolo del plafond ha due letture, ed entrambe sono esposte. Quella per anno somma, anno per
 * anno, il tetto non usato e ignora l'eccedenza versata in un anno, che non era deducibile.
 * Quella prudente sottrae dal totale dei tetti tutto il versato, eccedenza compresa, come faceva
 * la formula originaria (25.822,85 meno i contributi effettivamente versati). La differenza è
 * l'eccedenza dei primi cinque anni; per pianificare si usa la prudente finché un'istruzione
 * COVIP o dell'Agenzia non chiarisce il testo nuovo.
 *
 * Codice puro: nessun dato personale, tutti gli importi passati dal chiamante.
 */

import { type Money, add, max, min, subtract, sum, zero } from '../domain/money.js';

/** Un anno di partecipazione: tetto del co. 4 di quell'anno e contributi versati in tutto. */
export interface AnnoVersamenti {
  anno: number;
  tetto: Money;
  /** Contributi del lavoratore, del datore e volontari; il TFR non conta. */
  versato: Money;
}

export interface InputPiano {
  primaOccupazioneDopo2007: boolean;
  /** Anni dal primo di partecipazione in poi, in qualunque ordine; servono i primi cinque. */
  anni: readonly AnnoVersamenti[];
}

export interface PianoExtra {
  idoneo: boolean;
  anniBase: number[];
  /** Anni dei primi cinque di cui manca il dato: finché ce ne sono, il plafond è provvisorio. */
  anniMancanti: number[];
  completo: boolean;
  finestra: { dal: number; al: number };
  plafondPerAnno: Money;
  plafondPrudente: Money;
  dettaglio: { anno: number; tetto: Money; versato: Money; nonUsato: Money }[];
}

export function pianoExtraDeducibilita(input: InputPiano): PianoExtra {
  const ordinati = [...input.anni].sort((a, b) => a.anno - b.anno);
  const primo = ordinati[0]?.anno ?? 0;
  const anniBase = [0, 1, 2, 3, 4].map((i) => primo + i);
  const base = ordinati.filter((a) => a.anno < primo + 5);
  const noti = new Set(base.map((a) => a.anno));
  const anniMancanti = anniBase.filter((a) => !noti.has(a));
  const dettaglio = base.map((a) => ({ ...a, nonUsato: max(zero, subtract(a.tetto, a.versato)) }));
  const finestra = { dal: primo + 5, al: primo + 24 };
  if (!input.primaOccupazioneDopo2007) {
    return {
      idoneo: false,
      anniBase,
      anniMancanti,
      completo: anniMancanti.length === 0,
      finestra,
      plafondPerAnno: zero,
      plafondPrudente: zero,
      dettaglio,
    };
  }
  const plafondPerAnno = sum(dettaglio.map((d) => d.nonUsato));
  const totaleTetti = sum(base.map((a) => a.tetto));
  const totaleVersato = sum(base.map((a) => a.versato));
  return {
    idoneo: true,
    anniBase,
    anniMancanti,
    completo: anniMancanti.length === 0,
    finestra,
    plafondPerAnno,
    plafondPrudente: max(zero, subtract(totaleTetti, totaleVersato)),
    dettaglio,
  };
}

export interface InputAnno {
  anno: number;
  tetto: Money;
  versato: Money;
  plafondResiduo: Money;
  finestra: { dal: number; al: number };
  /** Frazione del tetto annuo deducibile in più: 0,5 per il co. 6 vigente. */
  quotaExtra: number;
}

export interface RisultatoAnno {
  dedotto: Money;
  extra: Money;
  /** Da comunicare al fondo entro il 31 dicembre dell'anno dopo (art. 8 co. 4). */
  nonDedotto: Money;
  plafondResiduoDopo: Money;
}

export function deduzioneAnnoConExtra(i: InputAnno): RisultatoAnno {
  const base = min(i.versato, i.tetto);
  const inFinestra = i.anno >= i.finestra.dal && i.anno <= i.finestra.al;
  const eccedenza = max(zero, subtract(i.versato, i.tetto));
  const massimoExtra = Math.round(i.tetto * i.quotaExtra) as Money;
  const extra = inFinestra ? min(eccedenza, min(massimoExtra, i.plafondResiduo)) : zero;
  const dedotto = add(base, extra);
  return {
    dedotto,
    extra,
    nonDedotto: subtract(i.versato, dedotto),
    plafondResiduoDopo: subtract(i.plafondResiduo, extra),
  };
}
