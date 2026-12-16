/**
 * Premio di risultato: in contanti o versato alla previdenza complementare.
 *
 * In contanti il premio paga i contributi INPS del lavoratore e, sul netto contributivo, l'imposta
 * sostitutiva della L. 208/2015 art. 1 co. 182 entro il limite annuo; l'eccedenza va a tassazione
 * ordinaria all'aliquota marginale. Versato al fondo per scelta del lavoratore (co. 184-bis) non
 * forma reddito, non paga l'imposta sostitutiva, non conta nel tetto dell'art. 8 co. 4 e 6 del
 * D.Lgs. 252/2005 e non è tassato alla prestazione; sui contributi al fondo non si pagano i
 * contributi INPS ordinari ma il contributo di solidarietà del 10%, a carico del datore, che qui
 * non si sottrae al lavoratore. Aliquote e limiti per anno nei parametri (premioRisultato).
 *
 * Semplificazioni dichiarate: si assume che il premio rispetti i requisiti (accordo aziendale o
 * territoriale, incrementi misurabili, reddito di lavoro dipendente dell'anno prima entro 80.000
 * euro) e che la contribuzione INPS ordinaria si applichi per intero al premio in contanti.
 */

import { type Money, add, applyRate, max, min, subtract } from '../domain/money.js';

export interface InputPremio {
  importo: Money;
  aliquotaSostitutiva: number;
  limite: Money;
  aliquotaInpsLavoratore: number;
  aliquotaMarginale: number;
}

export interface ConfrontoPremio {
  contanti: { inps: Money; imposta: Money; netto: Money };
  fondo: { versato: Money };
  /** Quanto in più arriva al lavoratore, come posizione nel fondo, rispetto al netto in contanti. */
  vantaggioFondo: Money;
}

export function confrontoPremioRisultato(i: InputPremio): ConfrontoPremio {
  const inps = applyRate(i.importo, i.aliquotaInpsLavoratore);
  const base = subtract(i.importo, inps);
  const agevolata = min(base, i.limite);
  const eccedente = max(subtract(base, i.limite), 0 as Money);
  const imposta = add(
    applyRate(agevolata, i.aliquotaSostitutiva),
    applyRate(eccedente, i.aliquotaMarginale),
  );
  const netto = subtract(base, imposta);
  return {
    contanti: { inps, imposta, netto },
    fondo: { versato: i.importo },
    vantaggioFondo: subtract(i.importo, netto),
  };
}
