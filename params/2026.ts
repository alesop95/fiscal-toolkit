/**
 * Parametri normativi per l'anno d'imposta 2026.
 *
 * La Legge di Bilancio 2026 (L. 30 dicembre 2025, n. 199) all'art. 1 co. 3 porta la seconda
 * aliquota IRPEF (28.000-50.000 EUR) dal 35% al 33%: il blocco irpef qui sotto la sovrascrive
 * (correzione del 2026-12-15). Una verifica precedente contro il corpus locale di legal-consultant
 * non l'aveva trovata perche' il corpus non contiene la novella all'art. 11 TUIR: un corpus che
 * non ha una legge non prova che la legge non modifichi nulla. Detrazione da lavoro dipendente
 * (TUIR art. 13) e struttura del cuneo restano quelle del 2025, riusate cambiando l'anno.
 *
 * Una seconda novella e' sulla previdenza complementare: l'art. 1 comma 201 lettera a)
 * numero 1 della stessa L. 199/2025 aggiunge all'art. 8 comma 4 del D.Lgs. 252/2005 il periodo
 * per cui, a decorrere dal periodo d'imposta 2026, il tetto di deducibilita' sale da 5.164,57 a
 * 5.300 EUR. Il blocco previdenzaComplementare viene quindi sovrascritto con il nuovo valore e
 * con la citazione della legge modificatrice, coerentemente con ADR-006 (la fonte di un valore
 * modificato e' la legge che lo modifica, non il solo testo consolidato dell'articolo base).
 *
 * Addizionali: l'addizionale comunale di Civitanova Marche per il 2026 e' confermata dalla delibera
 * C.C. n. 62 del 22-12-2025, pubblicata sul sito del Dipartimento delle Finanze il 05-10-2026:
 * aliquota unica 0,72% ed esenzione fino a 8.173,99 EUR, come nel 2025 (verificato il 2026-12-22).
 * La regionale resta quella del 2025.
 */

import { params2025 } from './2025.js';
import type { ParamsAnno } from './schema.js';

export const params2026: ParamsAnno = {
  ...params2025,
  anno: 2026,
  irpef: {
    scaglioni: {
      valore: [
        { limiteSuperiore: 2_800_000, aliquota: 0.23 },
        { limiteSuperiore: 5_000_000, aliquota: 0.33 },
        { limiteSuperiore: null, aliquota: 0.43 },
      ],
      fonte: {
        urn: 'urn:nir:stato:legge:2025-12-30;199',
        articolo: 'art. 1 co. 3',
        nota: 'Dal 2026 la seconda aliquota dell art. 11 co. 1 TUIR scende dal 35% al 33% (28k-50k); 23% e 43% invariate. La riduzione delle detrazioni per redditi oltre 200.000 EUR, che sterilizza il beneficio, non e modellata. Corpus locale privo della novella: verificata su fonti secondarie (Sole 24 Ore NT+ Fisco, ecnews) il 2026-12-15, testo in GU n. 301 del 30/12/2025',
      },
    },
  },
  inps: {
    valore: { ...params2025.inps.valore, primaFasciaAnnua: 5_622_400 },
    fonte: {
      urn: 'urn:nir:stato:legge:1992-11-14;438',
      articolo: 'art. 3-ter DL 384/1992 (aliquota aggiuntiva 1%)',
      nota: 'Prima fascia 2026 di 56.224 EUR: circolare INPS n. 6 del 30-01-2026, par. 5, letta il 2026-12-29. Aliquota base 9,19% senza le quote FIS e CIGS del lavoratore, che dipendono da settore e dimensione dell azienda (knowledge-base/metodologie/contributi-inps.md)',
    },
  },
  fringeBenefit: {
    valore: { limite: 100_000, limiteConFigli: 200_000 },
    fonte: {
      urn: 'urn:nir:stato:legge:2024-12-30;207',
      articolo: 'art. 1 co. 390-391',
      nota: 'Per il 2025, 2026 e 2027, in deroga al TUIR art. 51 co. 3: 1.000 EUR, 2.000 EUR per chi dichiara figli nelle condizioni dell art. 12 co. 2; comprende utenze domestiche, affitto e interessi del mutuo dell abitazione principale. Oltre il limite concorre al reddito l intero valore (art. 51 co. 3). Testo letto nel corpus locale il 2026-12-23',
    },
  },
  premioRisultato: {
    valore: { aliquota: 0.01, limite: 500_000 },
    fonte: {
      urn: 'urn:nir:stato:legge:2025-12-30;199',
      articolo: 'art. 1 co. 9',
      nota: 'Premi erogati nel 2026 e 2027: aliquota all 1% entro 5.000 EUR',
    },
  },
  incrementiContrattuali: {
    valore: { aliquota: 0.05, sogliaRedditoAnnoPrecedente: 3_300_000, annoVigenza: 2026 },
    fonte: {
      urn: 'urn:nir:stato:legge:2025-12-30;199',
      articolo: 'art. 1 co. 7',
      nota: 'Incrementi retributivi del 2026 da rinnovi sottoscritti dal 1 gennaio 2024 al 31 dicembre 2026: imposta sostitutiva del 5% di IRPEF e addizionali, salva rinuncia scritta, per i dipendenti privati con reddito di lavoro dipendente 2025 non superiore a 33.000 EUR',
    },
  },
  previdenzaComplementare: {
    tettoDeducibilita: {
      valore: 530_000,
      fonte: {
        urn: 'urn:nir:stato:legge:2025-12-30;199',
        articolo: 'art. 1 co. 201 lett. a) n. 1',
        nota: 'Innalza a 5.300 EUR, dal periodo d imposta 2026, il tetto dell art. 8 co. 4 del D.Lgs. 252/2005. Il tetto e unico e cumulativo: lo saturano i contributi del lavoratore, quelli del datore e i versamenti volontari aggiuntivi',
      },
    },
    quotaExtraPrimaOccupazione: {
      valore: 0.5,
      fonte: {
        urn: 'urn:nir:stato:legge:2025-12-30;199',
        articolo:
          'art. 1 co. 201 (riscrive l art. 8 co. 6 del D.Lgs. 252/2005), decorrenza 1 luglio 2026 per il co. 202',
        nota: 'Oltre il tetto, fino ai contributi deducibili nei primi cinque anni ma non versati, e per non piu della meta del tetto annuo: 2.650 EUR con il tetto di 5.300',
      },
    },
  },
  addizionali: {
    ...params2025.addizionali,
    comunale: {
      valore: {
        aliquota: 0.0072,
        sogliaEsenzione: 817_399,
      },
      fonte: {
        urn: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/',
        articolo: 'Delibera C.C. Civitanova Marche n. 62 del 22-12-2025',
        nota: 'Addizionale comunale IRPEF 2026: conferma dell aliquota 0,72% e dell esenzione fino a 8.173,99 EUR (fonte MEF, pubblicata il 05-10-2026)',
      },
    },
  },
};
