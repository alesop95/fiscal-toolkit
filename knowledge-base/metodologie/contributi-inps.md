# Contributi INPS a carico del lavoratore dipendente

## Metodologia

Sulla retribuzione imponibile ai fini previdenziali si applica l'aliquota contributiva a carico del lavoratore. Questa quota è deducibile ai fini IRPEF: l'imponibile fiscale è la retribuzione lorda al netto dei contributi a carico del lavoratore. Sulla parte di retribuzione che eccede la prima fascia di retribuzione pensionabile si applica in più un'aliquota aggiuntiva dell'1 per cento.

## Valori

```
aliquota base lavoratore dipendente   9,19 per cento (Fondo Pensioni Lavoratori Dipendenti)
aliquota aggiuntiva sull'eccedenza    1 per cento
prima fascia di retribuzione          rivalutata ogni anno (valore amministrativo INPS); 56.224 euro nel 2026
```

Il 9,19 per cento non comprende le quote del lavoratore per gli ammortizzatori sociali, che dipendono da settore e dimensione dell'azienda: nel terziario un terzo del FIS (0,27 per cento oltre 5 dipendenti) e, oltre 15 dipendenti, 0,30 per cento di CIGS. Chi vuole il netto esatto somma queste quote ad `aliquotaBase` prima di chiamare il motore; con il solo 9,19 il netto risulta un po' più alto del vero.

## Fonte e cautela

L'aliquota aggiuntiva dell'1 per cento sull'eccedenza della prima fascia ha base nell'art. 3-ter del decreto-legge 19 settembre 1992, n. 384, convertito dalla legge 14 novembre 1992, n. 438 (urn:nir:stato:legge:1992-11-14;438). L'aliquota base del 9,19 per cento e il valore annuo della prima fascia sono invece valori amministrativi, fissati e rivalutati dall'INPS con circolare annuale, e non compaiono come cifra in un singolo articolo del corpus normativo statale. Per questo nel codice e nei parametri sono marcati come amministrativi e da verificare contro la circolare INPS dell'anno: è un caso in cui la fonte non è `legge.sqlite` ma la prassi dell'ente.

## Implementazione

Il calcolo è in `src/engine/inps.ts` (`calcolaInpsDipendente`). Valori e citazione in `params/2025.ts` e `params/2026.ts`, blocco `inps`. Test in `test/engine/inps.test.ts`. La prima fascia annua si conferma anno per anno: quella del 2026 viene dalla circolare INPS n. 6 del 30-01-2026, par. 5, letta il 2026-12-29; quella del 2025 è ancora da riscontrare sulla circolare.
