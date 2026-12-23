/**
 * Caso golden sintetico: conguaglio IRPEF di fine anno 2025 su un imponibile inventato, che
 * esercita il secondo scaglione, la detrazione da lavoro dipendente decrescente e l'ulteriore
 * detrazione del cuneo per intero.
 *
 * Tutti gli importi sono in centesimi. Il riferimento "manuale" rifa' il calcolo come lo si fa a
 * mano, con il rapporto della detrazione arrotondato a quattro cifre, mentre il motore arrotonda
 * solo al centesimo finale: lo scarto di pochi centesimi rientra nella tolleranza di arrotondamento
 * della Definition of Done.
 */

export const goldenConguaglio2025 = {
  descrizione: 'Conguaglio IRPEF 2025 su imponibile sintetico',
  anno: 2025,

  /** Reddito imponibile IRPEF: 31.250,00 EUR (sintetico). */
  imponibileIrpef: 3_125_000,

  /** Valori attesi dal motore (deterministici, arrotondamento al centesimo finale). */
  atteso: {
    irpefLorda: 757_750, //  7.577,50 = 28.000 @ 23% (6.440,00) + 3.250,00 @ 35% (1.137,50)
    detrazioneLavoro: 169_284, // 1.692,84 = 1.910 * (50.000-31.250)/22.000 + 65
    cuneoDetrazione: 100_000, // 1.000,00 (L. 207/2024 co. 6, reddito 20.001-32.000)
    impostaNettaAnnua: 488_466, // 4.884,66 = 7.577,50 - 1.692,84 - 1.000,00
  },

  /** Lo stesso calcolo fatto a mano, con il rapporto 18.750/22.000 arrotondato a 0,8523. */
  riferimentoManuale: {
    detrazioneLavoro: 169_289, // 1.692,89 = 1.910 * 0,8523 + 65
    impostaNettaAnnua: 488_461, // 4.884,61
  },
} as const;
