/**
 * Costo annuo per il datore di una retribuzione ripartita fra più canali: RAL, versamenti al fondo
 * pensione, fringe benefit, premio di risultato in busta o versato al fondo.
 *
 * Ogni canale porta oneri diversi. Sulla RAL gravano contributi, INAIL e TFR; sui versamenti al
 * fondo, premio convertito compreso, il solo contributo di solidarietà (DL 103/1991 art. 9-bis,
 * conv. L. 166/1991); sul premio in busta contributi e INAIL; sul fringe entro il limite dell'anno
 * nessun onere. Le aliquote dipendono da settore e dimensione dell'azienda e le passa il chiamante:
 * i valori del terziario e la loro fonte sono in knowledge-base/metodologie/costo-azienda.md.
 *
 * shortcut: il premio in busta non matura TFR e il fringe si assume entro il limite; se il contratto
 * include il premio nella base del TFR, sommarlo alla RAL.
 */

import { type Money, applyRate, sum } from '../domain/money.js';

export interface AliquoteDatore {
  /** Contributi previdenziali e assistenziali a carico del datore, frazione dell'imponibile. */
  contributi: number;
  inail: number;
  /** Quota annua di TFR sulla retribuzione, al netto dello 0,50% (L. 297/1982 art. 3). */
  tfr: number;
  /** Contributo di solidarietà sui versamenti del datore alla previdenza complementare. */
  solidarieta: number;
}

export interface CanaliRetribuzione {
  ral: Money;
  /** Versamenti del datore al fondo pensione, TFR escluso. */
  fondo: Money;
  fringe: Money;
  premioBusta: Money;
  premioFondo: Money;
}

export interface CostoAzienda {
  contributi: Money;
  inail: Money;
  tfr: Money;
  solidarieta: Money;
  /** Somma dei canali e dei loro oneri. */
  totale: Money;
}

export function calcolaCostoAzienda(c: CanaliRetribuzione, a: AliquoteDatore): CostoAzienda {
  const imponibile = sum([c.ral, c.premioBusta]);
  const oneri = {
    contributi: applyRate(imponibile, a.contributi),
    inail: applyRate(imponibile, a.inail),
    tfr: applyRate(c.ral, a.tfr),
    solidarieta: applyRate(sum([c.fondo, c.premioFondo]), a.solidarieta),
  };
  return { ...oneri, totale: sum([...Object.values(c), ...Object.values(oneri)]) };
}
