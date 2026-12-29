/**
 * Fringe benefit: la stessa somma data in beni, servizi o rimborsi di utenze, affitto e interessi
 * del mutuo dell'abitazione principale, oppure aggiunta alla retribuzione in denaro.
 *
 * Il limite dell'anno (TUIR art. 51 co. 3, in deroga per il 2025-2027 con la L. 207/2024 art. 1
 * co. 390-391) vale sul totale dei fringe benefit dell'anno, non sul singolo. Entro il limite il
 * totale non forma reddito; oltre, concorre al reddito l'intero totale e non soltanto l'eccedenza
 * (art. 51 co. 3, ultimo periodo), compresi i fringe che fino a quel momento erano esenti. Il costo
 * del fringe nuovo e' quindi la differenza fra contributi e imposta sul totale con il nuovo e sui
 * soli altri fringe dell'anno, e puo' superare il valore del fringe stesso. In denaro la somma paga i contributi INPS del lavoratore e,
 * sul netto contributivo, l'IRPEF e le addizionali all'aliquota marginale.
 *
 * Approssimazione dichiarata: il costo usa un'aliquota marginale unica, quella del reddito senza il
 * fringe. Se il totale che diventa tassabile fa passare uno scaglione IRPEF o tocca la riduzione di
 * detrazioni e cuneo, il costo vero e' piu' alto; il calcolo esatto, come differenza di
 * calcolaLordoNettoAnno con e senza il totale, e' aperto anche per premio-risultato.ts.
 *
 * Assunzione dichiarata: la base contributiva segue quella fiscale (D.Lgs. 314/1997, che armonizza
 * le due basi), quindi il fringe entro il limite non paga contributi; la sua estensione alla deroga
 * del co. 390 va confermata con le istruzioni INPS dell'anno.
 */

import { type Money, add, applyRate, compare, subtract, zero } from '../domain/money.js';

export interface InputFringe {
  importo: Money;
  /** Gli altri fringe benefit dello stesso anno, gia' dati o previsti: auto, buoni, rimborsi. */
  altriFringeAnno?: Money;
  limite: Money;
  limiteConFigli: Money;
  /** Il lavoratore ha dichiarato al datore figli nelle condizioni dell'art. 12 co. 2 TUIR (co. 391). */
  conFigli: boolean;
  aliquotaInpsLavoratore: number;
  /** Aliquota marginale di IRPEF e addizionali sul reddito del lavoratore. */
  aliquotaMarginale: number;
}

export interface ConfrontoFringe {
  limiteApplicato: Money;
  /** Il totale dei fringe dell'anno, compreso questo, resta entro il limite. */
  esente: boolean;
  /** Quanto arriva in piu' al lavoratore: puo' essere negativo se il fringe fa superare il limite. */
  fringe: { netto: Money };
  denaro: { inps: Money; imposta: Money; netto: Money };
  /** Quanto in più arriva al lavoratore con il fringe rispetto alla stessa somma in denaro. */
  vantaggioFringe: Money;
}

function inDenaro(importo: Money, i: InputFringe) {
  const inps = applyRate(importo, i.aliquotaInpsLavoratore);
  const imposta = applyRate(subtract(importo, inps), i.aliquotaMarginale);
  return { inps, imposta, netto: subtract(subtract(importo, inps), imposta) };
}

/** Contributi e imposta che i fringe dell'anno costano al lavoratore: zero entro il limite. */
function costoFringe(totale: Money, limite: Money, i: InputFringe): Money {
  if (compare(totale, limite) <= 0) return zero;
  const d = inDenaro(totale, i);
  return add(d.inps, d.imposta);
}

export function confrontoFringeBenefit(i: InputFringe): ConfrontoFringe {
  const limiteApplicato = i.conFigli ? i.limiteConFigli : i.limite;
  const altri = i.altriFringeAnno ?? zero;
  const totale = add(altri, i.importo);
  const esente = compare(totale, limiteApplicato) <= 0;
  const denaro = inDenaro(i.importo, i);
  const costo = subtract(
    costoFringe(totale, limiteApplicato, i),
    costoFringe(altri, limiteApplicato, i),
  );
  const fringe = { netto: subtract(i.importo, costo) };
  return {
    limiteApplicato,
    esente,
    fringe,
    denaro,
    vantaggioFringe: subtract(fringe.netto, denaro.netto),
  };
}
