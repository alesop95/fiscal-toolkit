# Modulo PayPal

Modulo opzionale di `fiscal-toolkit`, in Python, che scarica le transazioni di un conto PayPal attraverso la REST API e ne estrae i dati che servono alla contabilità: identificativo di transazione, riferimento e ordine, importo lordo, commissione e netto, valuta, data e stato. Le scrive in un foglio Excel locale oppure in un foglio Google, evita i duplicati confrontando l'identificativo e può girare a intervalli regolari.

Nasce come progetto a sé fra giugno e dicembre 2026 ed è confluito qui il 2026-12-03, quando il proprietario ha deciso di tenerlo come modulo da riprendere se lo sviluppo di `fiscal-toolkit` avrà bisogno dei movimenti PayPal. Il motore di calcolo del progetto è in TypeScript e non dipende da questo modulo.

## Uso

```
cd moduli/paypal
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
copy .env.example .env
.venv/Scripts/python main.py
```

Con `requirements_minimal.txt` si installa la sola uscita su Excel. `setup.py` guida la prima configurazione, `test_excel.py` e `test_sheet.py` provano le due uscite con transazioni di esempio.

## Dati e credenziali

Credenziali PayPal, file di credenziali Google, identificativo del foglio e i fogli prodotti contengono dati personali e non entrano mai nel repository: le variabili stanno in `.env`, che è ignorato, e i fogli prodotti vanno tenuti sotto `_notes/` o fuori dal progetto. `.env.example` elenca le variabili con valori segnaposto.
