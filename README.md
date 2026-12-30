# fiscal-toolkit

Strumento personale, non commerciale, per capire la fiscalità di un lavoratore dipendente in Italia. Parte dalla retribuzione annua lorda e arriva al netto, mostrando per ogni voce il parametro usato e la norma da cui viene. Non è consulenza fiscale: un risultato va verificato con un professionista prima di usarlo per una decisione reale.

## Che cosa fa oggi

Il motore copre gli anni d'imposta 2025 e 2026: scaglioni IRPEF, detrazione da lavoro dipendente, cuneo fiscale, contributi INPS, addizionali regionale e comunale (Marche e Civitanova Marche). Calcola anche la previdenza complementare con il tetto annuo di deducibilità, i fringe benefit, il premio di risultato, gli incrementi contrattuali e il costo annuo per il datore di lavoro. Si usa da riga di comando o da una pagina locale, che ascolta solo sulla macchina e non esce in rete.

Non ci sono ancora il 2024, la lettura dei documenti fiscali reali (Certificazione Unica, cedolini) e il confronto con la partita IVA.

## Uso

Serve Node.js 22 o successivo.

```
npm ci
npm run dev -- netto 30000 --anno 2026
npm run dev -- confronta 30000
npm run ui
```

Il primo comando di calcolo stampa il netto spiegato voce per voce, il secondo confronta gli anni disponibili, il terzo apre la pagina locale su `http://127.0.0.1:4173`. Le prove si lanciano con `npm test`, i controlli completi con `npm run check`.

## Come è fatto

La logica di calcolo sta in `src/engine/`, in TypeScript e senza effetti collaterali; `src/report/` costruisce la spiegazione che riga di comando e pagina mostrano allo stesso modo. I parametri normativi stanno in `params/`, un file per anno, ciascuno con la propria citazione, e si aggiornano a mano a ogni Legge di Bilancio. Le metodologie, con le fonti, sono in `knowledge-base/`.

Il testo delle norme si verifica con [legal-consultant](https://github.com/alesop95/legal-consultant), che indicizza la legislazione italiana: `npm run verify-params` confronta i parametri con quell'indice, in sola lettura. Dove l'indice non contiene ancora una norma recente, la fonte usata è scritta accanto al parametro.

`moduli/paypal/` è un modulo opzionale e indipendente, in Python, che scarica le transazioni PayPal e ne estrae i dati contabili.
