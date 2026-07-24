/**
 * Caso golden sintetico: conguaglio IRPEF di fine anno 2025 su un cedolino inventato di
 * dicembre. Contiene solo importi, nessun dato personale (niente nome, codice fiscale, datore).
 * Serve a blindare il motore contro un calcolo verificato a mano.
 *
 * Tutti gli importi sono in centesimi. Il calcolo manuale di riferimento arrotondava il rapporto
 * della detrazione a poche cifre, mentre il motore arrotonda solo al centesimo finale: la piccola
 * differenza (pochi centesimi sulla detrazione) rientra nella tolleranza di arrotondamento della
 * Definition of Done.
 */

export const goldenConguaglio2025 = {
  descrizione: 'Conguaglio IRPEF 2025 su imponibile sintetico',
  anno: 2025,

  /** Reddito imponibile IRPEF: 31.250,00 EUR. */
  imponibileIrpef: 3_125_000,

  /** Valori attesi dal motore (deterministici, arrotondamento al centesimo finale). */
  atteso: {
    irpefLorda: 757_750, //  7.577,50 = 28.000 @ 23% (6.440,00) + 3.250,00 @ 35% (1.137,50)
    detrazioneLavoro: 169_284, // 1.692,84 = 1.910 * (50.000-31.250,00)/22.000 + 65
    cuneoDetrazione: 100_000, // 1.000,00 (L. 207/2024 co. 6, reddito 20.001-32.000)
    impostaNettaAnnua: 488_466, // 4.884,66 = 7.577,50 - 1.692,84 - 1.000,00
  },

  /** Valori del calcolo manuale, per confronto entro tolleranza. */
  riferimentoManuale: {
    detrazioneLavoro: 169_289, // 1.692,89 (rapporto arrotondato a mano)
    impostaNettaAnnua: 488_461, // 4.884,61
    conguaglioDicembre: 30_000, // 300,00 (dipende dalle ritenute mensili, non dal solo calcolo annuale)
  },
} as const;
