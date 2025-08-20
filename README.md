# Workout Planner - App di Allenamento con AI

Questa app ti permette di creare, gestire e registrare i tuoi allenamenti con l'aiuto dell'intelligenza artificiale di Google Gemini.

## Funzionalità

- **Generazione AI di piani di allenamento** personalizzati in base ai tuoi obiettivi
- **Generazione dinamica di immagini** per ogni esercizio che mostrano la tecnica corretta
- **Gestione completa dei template** di allenamento
- **Registrazione degli allenamenti** effettuati
- **Statistiche e progressi** del tuo fitness

## Configurazione Locale

**Prerequisiti:** Node.js

1. Installa le dipendenze:
   ```bash
   npm install
   ```

2. Crea il file `.env.local` nella root del progetto e aggiungi la tua API key di Gemini:
   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   
   **Come ottenere l'API key di Gemini:**
   - Vai su [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Crea un nuovo progetto o seleziona quello esistente
   - Genera una nuova API key
   - Copia la chiave nel file `.env.local`

3. Avvia l'app in modalità sviluppo:
   ```bash
   npm run dev
   ```

## Architettura

L'app utilizza un'architettura frontend-only che chiama direttamente l'API di Google Gemini. Questo approccio è ideale per:
- **Sviluppo rapido** - Nessun server backend da configurare
- **Deploy semplificato** - Può essere deployato su qualsiasi hosting statico
- **Manutenzione ridotta** - Meno componenti da gestire

**Nota sulla sicurezza:** L'API key è esposta nel frontend. Questo approccio è adatto per app personali o con uso limitato, ma non per applicazioni commerciali su larga scala.

## 🖼️ Immagini Esercizi

L'applicazione supporta l'aggiunta di immagini personalizzate per ogni esercizio tramite link URL.

### Funzionalità

- **Campo Link Immagine/Video**: Ogni esercizio può avere un campo opzionale per inserire un link a un'immagine o video
- **Supporto Video**: Supporta video diretti (MP4, WebM, ecc.) e piattaforme come YouTube, Vimeo, Dailymotion
- **Ridimensionamento Responsive**: Le immagini e i video si adattano automaticamente al contenitore mantenendo le proporzioni
- **Anteprima**: I contenuti vengono mostrati in anteprima durante la creazione/modifica dei template
- **Visualizzazione**: I contenuti sono visibili in tutte le sezioni dell'app (registrazione allenamento, visualizzazione template, ecc.)
- **Fallback**: Se non è specificato un link, non viene mostrato alcun riquadro

### Come Usare

1. **Creazione Template**: Durante la creazione di un template, aggiungi un link immagine nel campo "Link Immagine (Opzionale)"
2. **Registrazione Allenamento**: Puoi aggiungere o modificare i link delle immagini anche durante la registrazione di un allenamento
3. **Link Supportati**: Funzionano tutti i tipi di link immagine (JPG, PNG, GIF, ecc.) e video (MP4, WebM, YouTube, Vimeo, ecc.)

### Vantaggi

- ✅ **Controllo Totale**: Tu scegli esattamente quale immagine mostrare
- ✅ **Nessun Errore AI**: Eliminati i problemi di interpretazione errata da parte dell'IA
- ✅ **Contenuti Accurate**: Puoi usare foto reali, diagrammi o video tutorial specifici per ogni esercizio
- ✅ **Performance**: Nessuna chiamata API per la generazione di immagini

### Dove Vedere i Contenuti
Le immagini e i video degli esercizi vengono mostrati in:
- **Scheda di registrazione allenamento** (`/log-workout`)
- **Dettaglio template** (`/template/:id`)
- **Visualizzazione allenamento registrato** (`/view-log/:id`)
- **Form di creazione template** (`/create-template`)
