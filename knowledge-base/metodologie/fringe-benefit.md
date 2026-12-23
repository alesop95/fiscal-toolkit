# Fringe benefit

Il valore dei beni ceduti e dei servizi prestati ai dipendenti non forma reddito entro un limite annuo, e oltre quel limite concorre al reddito per intero, non solo per l'eccedenza: è la regola dell'art. 51 co. 3 del TUIR. Per i periodi d'imposta 2025, 2026 e 2027 la L. 207/2024, art. 1 co. 390, deroga al limite ordinario: 1.000 euro, che diventano 2.000 euro per il lavoratore che dichiara al datore figli nelle condizioni dell'art. 12 co. 2 del TUIR, indicandone il codice fiscale (co. 391). Nel limite entrano anche le somme date o rimborsate per le utenze domestiche di acqua, luce e gas, per l'affitto dell'abitazione principale e per gli interessi del suo mutuo. Il datore applica la misura dopo un'informativa alle rappresentanze sindacali, dove ci sono.

Il motore confronta la stessa somma data come fringe benefit e come retribuzione in denaro in `src/engine/fringe-benefit.ts`, con i limiti presi dai parametri dell'anno (`fringeBenefit`). Il limite vale sul totale dei fringe dell'anno, quindi il motore riceve anche gli altri fringe già dati o previsti. Superarlo rende tassabile l'intero totale, compresi i fringe che erano esenti, e il fringe nuovo può allora costare più di quanto vale. In denaro la somma paga i contributi INPS del lavoratore e, sul netto contributivo, l'IRPEF e le addizionali all'aliquota marginale.

Il costo usa un'aliquota marginale unica, quella del reddito senza il fringe. È un'approssimazione: se il totale che diventa tassabile fa passare uno scaglione IRPEF o tocca la riduzione di detrazioni e cuneo, il costo vero è più alto. Il calcolo esatto, come differenza del netto annuo con e senza quel totale, è aperto, e vale anche per il premio di risultato.

Resta un'assunzione, dichiarata nel modulo: che il fringe entro il limite sia escluso anche dalla base contributiva, perché il D.Lgs. 314/1997 armonizza la base contributiva con quella fiscale. L'estensione alla deroga del co. 390 va confermata con le istruzioni INPS dell'anno.

Testo della norma letto nel corpus locale il 2026-12-23.
