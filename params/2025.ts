/**
 * Parametri normativi per l'anno d'imposta 2025.
 *
 * Valori verificati contro E:\legal-consultant (legge.sqlite). Importi in centesimi. Ogni blocco
 * cita l'atto che ne fissa il valore vigente per il 2025 (vedi ADR-006: la fonte del valore e' la
 * legge modificatrice, non il solo testo consolidato dell'articolo base).
 */

import type { ParamsAnno } from './schema.js';

export const params2025: ParamsAnno = {
  anno: 2025,
  irpef: {
    scaglioni: {
      valore: [
        { limiteSuperiore: 2_800_000, aliquota: 0.23 },
        { limiteSuperiore: 5_000_000, aliquota: 0.35 },
        { limiteSuperiore: null, aliquota: 0.43 },
      ],
      fonte: {
        urn: 'urn:nir:stato:legge:2024-12-30;207',
        articolo: 'art. 1 co. 2 lett. a',
        nota: 'Sostituisce il comma 1 dell art. 11 TUIR (DPR 917/1986) dal 2025: 23/35/43 su soglie 28k/50k',
      },
    },
  },
  detrazioni: {
    lavoroDipendente: {
      valore: {
        soglia1: 1_500_000,
        importoFascia1: 195_500,
        soglia2: 2_800_000,
        importoBaseFascia2: 191_000,
        incrementoFascia2: 119_000,
        denominatoreFascia2: 1_300_000,
        soglia3: 5_000_000,
        importoBaseFascia3: 191_000,
        denominatoreFascia3: 2_200_000,
        maggiorazione: { importo: 6_500, da: 2_500_000, a: 3_500_000 },
      },
      fonte: {
        urn: 'urn:nir:stato:decreto.presidente.repubblica:1986-12-22;917',
        articolo: 'art. 13 co. 1 (a/b/c) e co. 1.1',
        nota: 'Fascia piena a 1.955 EUR per L. 207/2024 art. 1 co. 2 lett. b',
      },
    },
  },
  cuneo: {
    valore: {
      somma: {
        sogliaRedditoComplessivo: 2_000_000,
        fasce: [
          { limiteRedditoLavoro: 850_000, percentuale: 0.071 },
          { limiteRedditoLavoro: 1_500_000, percentuale: 0.053 },
          { limiteRedditoLavoro: null, percentuale: 0.048 },
        ],
      },
      detrazione: {
        importoPieno: 100_000,
        sogliaImportoPieno: 3_200_000,
        sogliaAzzeramento: 4_000_000,
        denominatore: 800_000,
      },
    },
    fonte: {
      urn: 'urn:nir:stato:legge:2024-12-30;207',
      articolo: 'art. 1 co. 4 (somma) e co. 6 (ulteriore detrazione)',
    },
  },
  inps: {
    valore: {
      aliquotaBase: 0.0919,
      aliquotaAggiuntiva: 0.01,
      primaFasciaAnnua: 5_500_800,
    },
    fonte: {
      urn: 'urn:nir:stato:legge:1992-11-14;438',
      articolo: 'art. 3-ter DL 384/1992 (aliquota aggiuntiva 1%)',
      nota: 'Aliquota base 9,19% e prima fascia annua sono valori amministrativi INPS: da verificare con la circolare annuale',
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
    valore: { aliquota: 0.05, limite: 300_000 },
    fonte: {
      urn: 'urn:nir:stato:legge:2024-12-30;207',
      articolo: 'art. 1 co. 385',
      nota: 'Aliquota ridotta al 5% per il 2025-2027; limite di 3.000 EUR della L. 208/2015 art. 1 co. 182. Il versamento al fondo pensione in sostituzione e regolato dal co. 184-bis della L. 208/2015',
    },
  },
  previdenzaComplementare: {
    tettoDeducibilita: {
      valore: 516_457,
      fonte: {
        urn: 'urn:nir:stato:decreto.legislativo:2005-12-05;252',
        articolo: 'art. 8 co. 4',
        nota: 'Deduzione dal reddito complessivo fino a 5.164,57 EUR',
      },
    },
    quotaExtraPrimaOccupazione: {
      valore: 0.5,
      fonte: {
        urn: 'urn:nir:stato:decreto.legislativo:2005-12-05;252',
        articolo: 'art. 8 co. 6',
        nota: 'Testo originario: nei venti anni successivi al quinto anno di partecipazione, deduzione oltre il tetto fino a 25.822,85 EUR meno i contributi versati nei primi cinque anni, al massimo 2.582,29 EUR all anno, cioe meta del tetto di 5.164,57',
      },
    },
  },
  addizionali: {
    regionale: {
      valore: {
        scaglioni: [
          { limiteSuperiore: 1_500_000, aliquota: 0.0123 },
          { limiteSuperiore: 2_800_000, aliquota: 0.0153 },
          { limiteSuperiore: 5_000_000, aliquota: 0.017 },
          { limiteSuperiore: null, aliquota: 0.0173 },
        ],
      },
      fonte: {
        urn: 'urn:nir:regione.marche:legge:2022-03-23;5',
        articolo: 'art. 1 co. 1',
        nota: 'Addizionale regionale Marche dall anno 2022 (1,23/1,53/1,70/1,73% su 15k/28k/50k). Aliquota agevolata 1,23% per redditi <=50k con figli disabili L.104: non modellata.',
      },
    },
    comunale: {
      valore: {
        aliquota: 0.0072,
        sogliaEsenzione: 817_399,
      },
      fonte: {
        urn: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/',
        articolo: 'Delibera C.C. Civitanova Marche n. 67 del 20-12-2024',
        nota: 'Addizionale comunale IRPEF 2025: aliquota 0,72%, esenzione fino a 8.173,99 EUR (fonte MEF)',
      },
    },
  },
};
