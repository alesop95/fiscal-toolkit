/**
 * Orchestratore lordo-netto per un lavoratore dipendente.
 *
 * Compone i motori puri della Fase 1 nella catena di calcolo che porta dalla retribuzione annua
 * lorda al netto: contributi INPS a carico del lavoratore, imponibile fiscale come lordo al netto
 * dei contributi deducibili, IRPEF lorda per scaglioni, detrazione da lavoro dipendente e cuneo,
 * fino all'IRPEF netta e al netto annuo. Anche questo e' codice puro e deterministico: nessun IO,
 * nessuna lettura dell'orologio, tutti i numeri normativi passati nei parametri.
 *
 * Modello e semplificazioni dichiarate. Il reddito complessivo del lavoratore dipendente e'
 * approssimato con l'imponibile fiscale (lordo meno contributi), ipotesi corretta per il caso di
 * soli redditi di lavoro dipendente senza altri oneri deducibili. Le addizionali regionale e
 * comunale non sono ancora calcolate perche' le relative aliquote non sono nel corpus nazionale e
 * vanno acquisite da fonte ufficiale: il risultato le espone a zero, esplicitamente, finche' il
 * modulo dedicato non le fornira'. Il calcolo e' su base annua piena.
 */

import type { Scaglione } from '../../params/schema.js';
import { type Money, add, applyRate, max, min, subtract, zero } from '../domain/money.js';
import {
  type AddizionaleComunaleParams,
  calcolaAddizionaleComunale,
  calcolaAddizionaleRegionale,
} from './addizionali.js';
import { type CuneoParams, calcolaCuneo } from './cuneo.js';
import {
  type DetrazioneLavoroDipendenteParams,
  calcolaDetrazioneLavoroDipendente,
} from './detrazioni.js';
import {
  type IncrementiContrattualiParams,
  type InputIncrementiContrattuali,
  type RisultatoIncrementiContrattuali,
  calcolaIncrementiContrattuali,
} from './incrementi-contrattuali.js';
import { type InpsParams, type RisultatoInps, calcolaInpsDipendente } from './inps.js';
import { type ScaglioneApplicato, calcolaIrpefLorda } from './irpef.js';

/** Parametri normativi che l'orchestratore consuma, gia' estratti dai valori citati per anno. */
export interface ParametriMotore {
  scaglioniIrpef: readonly Scaglione[];
  detrazioneLavoroDipendente: DetrazioneLavoroDipendenteParams;
  cuneo: CuneoParams;
  inps: InpsParams;
  /** Tetto annuo di deducibilita' della previdenza complementare (D.Lgs. 252/2005 art. 8 co. 4). */
  tettoDeducibilitaPrevidenza?: Money;
  /** Imposta sostitutiva sugli incrementi contrattuali; assente negli anni senza la misura. */
  incrementiContrattuali?: IncrementiContrattualiParams;
  /**
   * Addizionali locali, opzionali e indipendenti: la regionale e la comunale hanno fonti diverse
   * e possono essere disponibili una senza l'altra.
   */
  addizionali?: {
    regionale?: readonly Scaglione[];
    comunale?: AddizionaleComunaleParams;
  };
}

/**
 * Versamenti annui alla previdenza complementare. Il contributo del datore e' reddito di lavoro
 * dipendente (TUIR art. 51 co. 2 lett. h) e insieme agli altri versamenti si deduce fino al tetto;
 * il TFR conferito non e' deducibile e non entra qui.
 */
export interface VersamentiPrevidenza {
  lavoratore: Money;
  datore: Money;
  volontario: Money;
}

/** Effetto della previdenza complementare sul calcolo. */
export interface RisultatoPrevidenza {
  versatoTotale: Money;
  dedotto: Money;
  nonDedotto: Money;
  /** Versamenti trattenuti dal netto del lavoratore (contributo proprio piu' volontario). */
  aCaricoLavoratore: Money;
  /** IRPEF netta e addizionali risparmiate rispetto allo stesso calcolo senza versamenti. */
  risparmioImposte: Money;
}

/** Esito completo del calcolo lordo-netto, voce per voce per la trasparenza della fotografia. */
export interface RisultatoLordoNetto {
  ral: Money;
  inps: RisultatoInps;
  /** Imponibile IRPEF: RAL al netto dei contributi deducibili. */
  imponibileIrpef: Money;
  irpefLorda: Money;
  detrazioneLavoro: Money;
  /** Parte del cuneo (co. 6) che riduce l'imposta lorda. */
  cuneoDetrazione: Money;
  irpefNetta: Money;
  /** Parte del cuneo (co. 4) che non concorre al reddito e si aggiunge al netto. */
  cuneoSomma: Money;
  /** Addizionale regionale IRPEF. Zero se non disponibile per l'anno. */
  addizionaleRegionale: Money;
  /** Addizionale comunale IRPEF. Zero se non disponibile per l'anno. */
  addizionaleComunale: Money;
  /** Totale addizionali (regionale piu' comunale). */
  addizionali: Money;
  nettoAnnuo: Money;
  dettaglioIrpef: ScaglioneApplicato[];
  /** Presente solo se il calcolo ha ricevuto dei versamenti alla previdenza complementare. */
  previdenza?: RisultatoPrevidenza;
  /** Presente solo se il calcolo ha ricevuto degli incrementi contrattuali agevolabili. */
  incrementiContrattuali?: RisultatoIncrementiContrattuali;
}

/**
 * Calcola il netto annuo a partire dalla retribuzione annua lorda e dai parametri dell'anno
 * d'imposta. Restituisce anche tutte le voci intermedie per spiegare il risultato.
 */
export function calcolaLordoNetto(
  ral: Money,
  params: ParametriMotore,
  versamenti?: VersamentiPrevidenza,
  incrementi?: InputIncrementiContrattuali,
): RisultatoLordoNetto {
  if (incrementi && incrementi.importo > ral) {
    throw new RangeError('Gli incrementi contrattuali non possono superare la RAL');
  }
  // Quota INPS degli incrementi: proporzionale al loro peso sulla RAL (ipotesi interpretativa).
  const inc = incrementi
    ? calcolaIncrementiContrattuali(
        {
          ...incrementi,
          quotaInps: applyRate(
            calcolaInpsDipendente(ral, params.inps).totale,
            ral === 0 ? 0 : incrementi.importo / ral,
          ),
        },
        params.incrementiContrattuali,
      )
    : undefined;
  const base = calcolaConPrevidenza(ral, params, versamenti, inc);
  return inc ? { ...base, incrementiContrattuali: inc } : base;
}

function calcolaConPrevidenza(
  ral: Money,
  params: ParametriMotore,
  versamenti: VersamentiPrevidenza | undefined,
  inc: RisultatoIncrementiContrattuali | undefined,
): RisultatoLordoNetto {
  if (!versamenti) {
    return calcolaSenzaPrevidenza(ral, params, zero, zero, zero, inc);
  }
  const versatoTotale = add(add(versamenti.lavoratore, versamenti.datore), versamenti.volontario);
  const tetto = params.tettoDeducibilitaPrevidenza;
  if (!tetto) {
    throw new Error("Tetto di deducibilita' della previdenza non disponibile per l'anno");
  }
  const dedotto = min(versatoTotale, tetto);
  const aCaricoLavoratore = add(versamenti.lavoratore, versamenti.volontario);
  const senza = calcolaSenzaPrevidenza(ral, params, zero, zero, zero, inc);
  const con = calcolaSenzaPrevidenza(
    ral,
    params,
    versamenti.datore,
    dedotto,
    aCaricoLavoratore,
    inc,
  );
  const risparmioImposte = subtract(
    add(senza.irpefNetta, senza.addizionali),
    add(con.irpefNetta, con.addizionali),
  );
  return {
    ...con,
    previdenza: {
      versatoTotale,
      dedotto,
      nonDedotto: subtract(versatoTotale, dedotto),
      aCaricoLavoratore,
      risparmioImposte,
    },
  };
}

function calcolaSenzaPrevidenza(
  ral: Money,
  params: ParametriMotore,
  contributoDatore: Money,
  dedotto: Money,
  trattenuto: Money,
  inc?: RisultatoIncrementiContrattuali,
): RisultatoLordoNetto {
  const inps = calcolaInpsDipendente(ral, params.inps);
  const agevolato = inc?.agevolato ?? zero;
  const impostaSostitutiva = inc?.impostaSostitutiva ?? zero;
  // Gli incrementi agevolati, al netto della loro quota INPS, escono da imponibile IRPEF e base
  // delle addizionali. La base ordinaria non scende sotto zero.
  const imponibileIrpef = max(
    zero,
    subtract(subtract(add(subtract(ral, inps.totale), contributoDatore), dedotto), agevolato),
  );

  const irpef = calcolaIrpefLorda(imponibileIrpef, params.scaglioniIrpef);
  const detrazione = calcolaDetrazioneLavoroDipendente(
    imponibileIrpef,
    params.detrazioneLavoroDipendente,
  );

  // Per il lavoratore dipendente puro reddito complessivo e reddito di lavoro coincidono con
  // l'imponibile fiscale ordinario. Questione aperta: se il reddito sotto imposta sostitutiva
  // concorra alle soglie del cuneo (L. 207/2024) e dell'art. 13 TUIR non è stabilito nel corpus;
  // il motore oggi lo esclude, usando la sola base ordinaria.
  const cuneo = calcolaCuneo(imponibileIrpef, imponibileIrpef, params.cuneo);
  const cuneoDetrazione = cuneo.tipo === 'detrazione' ? cuneo.importo : zero;
  const cuneoSomma = cuneo.tipo === 'somma' ? cuneo.importo : zero;

  // Le detrazioni operano fino a concorrenza dell'imposta lorda (TUIR art. 11 co. 3).
  const irpefNetta = max(zero, subtract(subtract(irpef.lorda, detrazione.totale), cuneoDetrazione));

  // Le addizionali si calcolano sull'imponibile IRPEF, ciascuna se disponibile per l'anno.
  const addizionaleRegionale = params.addizionali?.regionale
    ? calcolaAddizionaleRegionale(imponibileIrpef, params.addizionali.regionale)
    : zero;
  const addizionaleComunale = params.addizionali?.comunale
    ? calcolaAddizionaleComunale(imponibileIrpef, params.addizionali.comunale)
    : zero;
  const addizionali = add(addizionaleRegionale, addizionaleComunale);

  const nettoAnnuo = add(
    subtract(
      subtract(subtract(subtract(subtract(ral, inps.totale), trattenuto), irpefNetta), addizionali),
      impostaSostitutiva,
    ),
    cuneoSomma,
  );

  return {
    ral,
    inps,
    imponibileIrpef,
    irpefLorda: irpef.lorda,
    detrazioneLavoro: detrazione.totale,
    cuneoDetrazione,
    irpefNetta,
    cuneoSomma,
    addizionaleRegionale,
    addizionaleComunale,
    addizionali,
    nettoAnnuo,
    dettaglioIrpef: irpef.dettaglio,
  };
}
