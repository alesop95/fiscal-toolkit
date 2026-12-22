/**
 * Imposta sostitutiva sugli incrementi retributivi da rinnovi contrattuali (L. 199/2025,
 * art. 1 co. 7): gli incrementi corrisposti nel 2026 in attuazione di rinnovi sottoscritti dal
 * 1° gennaio 2024 al 31 dicembre 2026 sono assoggettati, salva rinuncia scritta, a un'imposta
 * sostitutiva di IRPEF e addizionali del 5%, solo per i dipendenti privati con reddito di lavoro
 * dipendente 2025 non superiore a 33.000 euro.
 *
 * Funzione pura. Semplificazioni dichiarate: si assume che l'importo passato sia già composto dai
 * soli incrementi che rispettano il requisito di rinnovo (data di sottoscrizione) e di settore
 * privato; la soglia è inclusiva («non superiore»); senza parametri per l'anno (2025) la misura
 * non esiste e tutto resta in tassazione ordinaria.
 *
 * Ipotesi interpretativa (il comma non la specifica): l'aliquota si applica agli incrementi al
 * netto della loro quota di contributi INPS a carico del lavoratore, per analogia con la prassi
 * dei premi di risultato (premio-risultato.ts); il chiamante passa quella quota proporzionale in
 * quotaInps. Solo l'importo netto esce dalla base IRPEF ordinaria, la quota INPS resta dedotta
 * con l'importo a cui appartiene e non una seconda volta.
 */

import { type Money, applyRate, max, subtract, zero } from '../domain/money.js';

export interface IncrementiContrattualiParams {
  aliquota: number;
  /** Soglia inclusiva del reddito di lavoro dipendente dell'anno precedente. */
  sogliaRedditoAnnoPrecedente: Money;
}

export interface InputIncrementiContrattuali {
  /** Incrementi retributivi contrattuali dell'anno, già compresi nella RAL. */
  importo: Money;
  /** Reddito di lavoro dipendente dell'anno precedente. */
  redditoLavoroDipendenteAnnoPrecedente: Money;
  /** Rinuncia scritta del lavoratore al regime sostitutivo. */
  rinuncia?: boolean;
  /** Quota dei contributi INPS del lavoratore attribuibile agli incrementi (proporzionale). */
  quotaInps?: Money;
}

export interface RisultatoIncrementiContrattuali {
  /** Importo agevolato, al netto della quota INPS: è la base dell'imposta e ciò che esce dall'IRPEF. */
  agevolato: Money;
  impostaSostitutiva: Money;
  /** Quota che resta in tassazione ordinaria (tutto l'importo se la misura non spetta). */
  ordinario: Money;
}

export function calcolaIncrementiContrattuali(
  input: InputIncrementiContrattuali,
  params: IncrementiContrattualiParams | undefined,
): RisultatoIncrementiContrattuali {
  if (input.importo < 0) {
    throw new RangeError('Gli incrementi contrattuali non possono essere negativi');
  }
  const spetta =
    params !== undefined &&
    input.rinuncia !== true &&
    input.redditoLavoroDipendenteAnnoPrecedente <= params.sogliaRedditoAnnoPrecedente;
  if (!spetta || params === undefined) {
    return { agevolato: zero, impostaSostitutiva: zero, ordinario: input.importo };
  }
  const netto = max(zero, subtract(input.importo, input.quotaInps ?? zero));
  return {
    agevolato: netto,
    impostaSostitutiva: applyRate(netto, params.aliquota),
    ordinario: zero,
  };
}
