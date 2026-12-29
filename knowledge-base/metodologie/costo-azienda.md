# Costo per il datore di lavoro

La stessa spesa del datore arriva al lavoratore in misura diversa secondo il canale. Il motore calcola il costo annuo di una ripartizione fra RAL, versamenti al fondo pensione, fringe benefit e premio di risultato in `src/engine/costo-azienda.ts` (`calcolaCostoAzienda`); il netto corrispondente resta in `lordo-netto.ts`, `fringe-benefit.ts` e `premio-risultato.ts`. Le aliquote dipendono da settore e dimensione dell'azienda, quindi le passa il chiamante e non stanno nei parametri dell'anno.

## Oneri per canale

Sulla RAL gravano contributi, INAIL e TFR. Il TFR è la retribuzione divisa per 13,5, meno lo 0,50 per cento dell'art. 3 della L. 297/1982: 6,91 per cento. Sui versamenti del datore al fondo, e sul premio di risultato convertito, grava il solo contributo di solidarietà del 10 per cento (DL 103/1991 art. 9-bis, convertito dalla L. 166/1991; la circolare INPS n. 98/2007 lo estende ai fondi aperti e alle forme individuali). Il premio in busta paga contributi e INAIL. Il fringe entro il limite dell'anno non ha oneri.

## Aliquote del terziario, impiegati

| Voce | Datore | Lavoratore | Fonte |
|---|---|---|---|
| Aliquota complessiva fino a 50 dipendenti, senza FIS e CIGS (38,17 per cento) | 28,98 | 9,19 | fonte secondaria (kitech.it), senza anno né dettaglio delle voci: da confermare con il consulente |
| FIS oltre 5 dipendenti (0,80 per cento) | 0,5333 | 0,2667 | fonti secondarie concordi (generazionevincente.it, edotto.com): due terzi e un terzo |
| CIGS oltre 15 dipendenti (0,90 per cento) | 0,60 | 0,30 | fonte secondaria (generazionevincente.it), art. 23 D.Lgs. 148/2015 |
| Misure compensative con TFR conferito al fondo o alla Tesoreria | meno 0,20 e meno 0,28 | | circolare INPS n. 12 del 05-02-2026, par. 5, letta il 2026-12-29 |

Le misure compensative si applicano nella stessa percentuale del TFR conferito: con TFR conferito per intero valgono 0,48 punti. L'aliquota INAIL dipende dalla voce di tariffa e va passata per il caso concreto.
